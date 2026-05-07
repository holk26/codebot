"""
Task Manager - Generic task creation and lifecycle management.
Allows users to create coding tasks directly from the dashboard/mobile,
without requiring a GitHub issue.

Flow:
1. User creates a task with a prompt
2. NanoCode (IssueAnalyzer) analyzes and creates a plan
3. Plan is stored in Redis, waiting for user approval
4. User approves the plan from mobile
5. KimiCode (OpenCode) executes the plan
6. PR is created on GitHub
"""
import json
import logging
import os
import subprocess
import uuid
from datetime import datetime, timezone
from typing import Dict, Any, Optional

from src.config import settings
from src.task_queue import TaskQueue
from src.issue_analyzer import IssueAnalyzer
from src.opencode_client import OpenCodeClient
from src.git_manager import GitManager
from src.github_client import GitHubClient

logger = logging.getLogger(__name__)

# Redis key prefixes
TASK_KEY_PREFIX = "nanobot:task:"
TASK_LIST_KEY = "nanobot:tasks:list"


class TaskManager:
    """Manages generic coding tasks lifecycle."""
    
    def __init__(self):
        self.queue = TaskQueue()
        self.analyzer = IssueAnalyzer()
        self.redis = self.queue.redis_client
    
    def _task_key(self, task_id: str) -> str:
        return f"{TASK_KEY_PREFIX}{task_id}"
    
    def _safe_parse_json(self, text: str) -> Optional[Dict[str, Any]]:
        """Safely parse JSON from LLM response with multiple fallback strategies."""
        import re
        
        text = text.strip()
        
        # Strategy 1: Try to find JSON in markdown code blocks
        if "```json" in text:
            try:
                start = text.find("```json") + 7
                end = text.find("```", start)
                if end != -1:
                    return json.loads(text[start:end].strip())
            except (json.JSONDecodeError, ValueError):
                pass
        
        # Strategy 2: Try to find JSON in any code block
        if "```" in text:
            try:
                start = text.find("```") + 3
                # Skip language identifier if present
                if "\n" in text[start:start+20]:
                    start = text.find("\n", start) + 1
                end = text.find("```", start)
                if end != -1:
                    return json.loads(text[start:end].strip())
            except (json.JSONDecodeError, ValueError):
                pass
        
        # Strategy 3: Try to find JSON object directly
        try:
            if text.startswith("{") and text.endswith("}"):
                return json.loads(text)
        except json.JSONDecodeError:
            pass
        
        # Strategy 4: Find first { and last }
        try:
            start = text.find("{")
            end = text.rfind("}")
            if start != -1 and end != -1 and end > start:
                return json.loads(text[start:end+1])
        except json.JSONDecodeError:
            pass
        
        # Strategy 5: Try to fix common JSON issues and re-parse
        try:
            # Remove trailing commas before } or ]
            fixed = re.sub(r',(\s*[}\]])', r'\1', text)
            start = fixed.find("{")
            end = fixed.rfind("}")
            if start != -1 and end != -1 and end > start:
                return json.loads(fixed[start:end+1])
        except (json.JSONDecodeError, ValueError):
            pass
        
        return None
    
    def create_task(self, prompt: str, repo: Optional[str] = None, title: Optional[str] = None) -> Dict[str, Any]:
        """Create a new coding task from a user prompt."""
        task_id = str(uuid.uuid4())[:8]
        task = {
            "id": task_id,
            "title": title or prompt[:80] + ("..." if len(prompt) > 80 else ""),
            "prompt": prompt,
            "repo": repo or settings.GITHUB_REPO,
            "status": "pending_analysis",  # pending_analysis → analyzing → pending_approval → approved → executing → completed | failed
            "plan": None,
            "analysis": None,
            "result": None,
            "pr_url": None,
            "branch_name": None,
            "error": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        
        # Store in Redis
        self.redis.set(self._task_key(task_id), json.dumps(task))
        self.redis.lpush(TASK_LIST_KEY, task_id)
        
        # Queue for analysis
        self.queue.enqueue({
            "task_type": "analyze_task",
            "task_id": task_id,
            "prompt": prompt,
            "repo": task["repo"],
        })
        
        logger.info(f"Created task {task_id}: {task['title']}")
        return task
    
    def get_task(self, task_id: str) -> Optional[Dict[str, Any]]:
        """Get a task by ID."""
        data = self.redis.get(self._task_key(task_id))
        if data:
            return json.loads(data)
        return None
    
    def list_tasks(self, limit: int = 50) -> list:
        """List recent tasks."""
        task_ids = self.redis.lrange(TASK_LIST_KEY, 0, limit - 1)
        tasks = []
        for tid in task_ids:
            task = self.get_task(tid)
            if task:
                tasks.append(task)
        return tasks
    
    def update_task(self, task_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update task fields."""
        task = self.get_task(task_id)
        if not task:
            return None
        
        task.update(updates)
        task["updated_at"] = datetime.now(timezone.utc).isoformat()
        self.redis.set(self._task_key(task_id), json.dumps(task))
        return task
    
    def approve_task(self, task_id: str) -> Optional[Dict[str, Any]]:
        """User approves the plan - queue for execution."""
        task = self.get_task(task_id)
        if not task:
            return None
        
        if task["status"] != "pending_approval":
            logger.warning(f"Task {task_id} is not pending approval (status: {task['status']})")
            return task
        
        # Update status
        task = self.update_task(task_id, {"status": "approved"})
        
        # Queue for execution
        self.queue.enqueue({
            "task_type": "execute_task",
            "task_id": task_id,
            "prompt": task["prompt"],
            "repo": task["repo"],
            "plan": task.get("plan"),
        })
        
        logger.info(f"Task {task_id} approved and queued for execution")
        return task
    
    def reject_task(self, task_id: str, feedback: str = "") -> Optional[Dict[str, Any]]:
        """User rejects the plan with feedback."""
        task = self.get_task(task_id)
        if not task:
            return None
        
        return self.update_task(task_id, {
            "status": "rejected",
            "error": feedback or "User rejected the plan",
        })
    
    async def analyze_task(self, task_id: str, prompt: str, repo: str):
        """Analyze a task and generate a plan (NanoCode - Junior)."""
        logger.info(f"Analyzing task {task_id}")
        
        self.update_task(task_id, {"status": "analyzing"})
        
        try:
            # Use the analyzer to create a detailed plan
            system_prompt = """You are NanoCode, an expert software engineering assistant. 
Your job is to analyze coding requests and create detailed implementation plans.

Respond ONLY with a JSON object in this exact format:
{
  "summary": "Brief description of what needs to be built",
  "task_type": "feature|bugfix|refactor|documentation|setup",
  "complexity": "low|medium|high",
  "plan": {
    "overview": "High-level description of the approach",
    "steps": [
      {
        "step": 1,
        "title": "Step title",
        "description": "Detailed description of what to do",
        "files": ["list of files to create or modify"]
      }
    ],
    "dependencies": ["list of packages or dependencies to install"],
    "tests": ["list of tests to write or run"],
    "notes": ["important considerations or warnings"]
  },
  "estimated_effort": "small|medium|large",
  "confidence": 0.0-1.0,
  "reasoning": "Brief explanation of your analysis"
}

Rules:
- Be specific about files and code changes
- Consider the existing codebase structure
- Suggest tests when applicable
- Flag any potential issues or risks"""

            user_prompt = f"""Please analyze this coding task and create a detailed implementation plan:

Repository: {repo}
Task: {prompt}

Create a step-by-step plan that a senior developer could execute."""
            
            # Call LLM for analysis
            response = await self.analyzer._call_llm(system_prompt, user_prompt)
            
            # Try multiple JSON extraction strategies
            analysis = self._safe_parse_json(response)
            if not analysis:
                raise ValueError("Could not parse LLM response as JSON")
            
            # Update task with analysis
            self.update_task(task_id, {
                "status": "pending_approval",
                "analysis": analysis,
                "plan": analysis.get("plan"),
            })
            
            logger.info(f"Task {task_id} analyzed, waiting for approval")
            
        except Exception as e:
            logger.exception(f"Failed to analyze task {task_id}: {e}")
            self.update_task(task_id, {
                "status": "failed",
                "error": f"Analysis failed: {str(e)}",
            })
    
    async def execute_task(self, task_id: str, prompt: str, repo: str, plan: Optional[Dict] = None):
        """Execute an approved task (KimiCode - Executor via OpenCode)."""
        logger.info(f"Executing task {task_id}")
        
        self.update_task(task_id, {"status": "executing"})
        
        opencode = OpenCodeClient()
        git = GitManager()
        github = GitHubClient()
        
        try:
            # 1. Clone repository
            repo_dir = os.path.join(settings.WORKSPACE_DIR, repo.replace("/", "_"))
            if not git.clone_repo(repo, repo_dir):
                raise RuntimeError("Failed to clone repository")
            
            # 2. Create opencode session
            session_id = await opencode.create_session(title=f"Task {task_id}: {prompt[:50]}")
            if not session_id:
                raise RuntimeError("Failed to create OpenCode session")
            
            try:
                # 3. Initialize project
                await opencode.init_project(session_id)
                
                # 4. Create branch
                base_branch = git.get_default_branch(repo)
                branch_name = f"nanobot-task-{task_id}"
                
                await asyncio.to_thread(
                    subprocess.run, ["git", "checkout", base_branch], cwd=repo_dir, check=False, capture_output=True
                )
                await asyncio.to_thread(
                    subprocess.run, ["git", "pull", "origin", base_branch], cwd=repo_dir, check=False, capture_output=True
                )
                
                if not git.create_branch(repo_dir, branch_name):
                    raise RuntimeError("Failed to create branch")
                
                # 5. Build execution prompt with plan context
                execution_prompt = f"""Implement the following task in repository {repo}.

Task: {prompt}

"""
                if plan:
                    execution_prompt += f"""Implementation Plan:
{json.dumps(plan, indent=2)}

"""
                
                execution_prompt += f"""The repository is cloned at {repo_dir}.
Please implement the task following the plan above. 
Make the necessary code changes, ensure tests pass if they exist.
Do NOT create a git commit or push - that will be handled externally."""
                
                # 6. Send to OpenCode (blocking)
                result = await opencode.send_message(session_id, execution_prompt)
                
                if not result.get("success"):
                    raise RuntimeError(f"OpenCode failed: {result.get('error', 'Unknown error')}")
                
                # 7. Commit changes
                commit_message = f"feat: {prompt[:50]}"
                if not git.commit_changes(repo_dir, commit_message):
                    logger.info("No changes to commit")
                    self.update_task(task_id, {
                        "status": "completed",
                        "result": "No code changes were necessary",
                    })
                    return
                
                # 8. Push branch
                if not git.push_branch(repo_dir, branch_name):
                    raise RuntimeError("Failed to push branch")
                
                # 9. Create PR
                pr = git.create_pull_request(
                    repo,
                    title=f"Task: {prompt[:80]}",
                    body=(
                        f"This PR implements the requested task.\n\n"
                        f"**Task:** {prompt}\n\n"
                        f"**Plan:**\n{json.dumps(plan, indent=2) if plan else 'No detailed plan'}\n\n"
                        f"---\n"
                        f"_Automated by NanoCode + KimiCode_"
                    ),
                    head_branch=branch_name,
                    base_branch=base_branch
                )
                
                # Update task with success
                self.update_task(task_id, {
                    "status": "completed",
                    "result": "Task executed successfully",
                    "pr_url": pr.get("html_url"),
                    "branch_name": branch_name,
                })
                
                logger.info(f"Task {task_id} completed. PR: {pr.get('html_url')}")
                
            finally:
                await opencode.delete_session(session_id)
                
        except Exception as e:
            logger.exception(f"Error executing task {task_id}: {e}")
            self.update_task(task_id, {
                "status": "failed",
                "error": str(e),
            })


# Import asyncio here to avoid circular import issues
import asyncio
