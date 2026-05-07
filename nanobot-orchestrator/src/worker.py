"""Background worker for processing issues and generic tasks."""
import asyncio
import logging
from typing import Dict, Any

from src.task_queue import TaskQueue
from src.github_client import GitHubClient
from src.issue_analyzer import IssueAnalyzer
from src.opencode_client import OpenCodeClient
from src.task_manager import TaskManager
from src.config import settings

logger = logging.getLogger(__name__)


class IssueWorker:
    """Background worker that processes queued issues and tasks."""
    
    def __init__(self, task_queue: TaskQueue):
        self.task_queue = task_queue
        self.github = GitHubClient()
        self.analyzer = IssueAnalyzer()
        self.opencode = OpenCodeClient()
        self.task_manager = TaskManager()
        self.running = False
    
    async def run(self):
        """Main worker loop."""
        self.running = True
        logger.info("Issue worker started")
        
        while self.running:
            try:
                task = self.task_queue.dequeue(timeout=5)
                if task:
                    await self.process_task(task)
                else:
                    await asyncio.sleep(1)
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.exception(f"Worker error: {e}")
                await asyncio.sleep(5)
        
        logger.info("Issue worker stopped")
    
    async def process_task(self, task: Dict[str, Any]):
        """Process a single task from the queue."""
        task_type = task.get("task_type", "unknown")
        logger.info(f"Processing task: {task_type}")
        
        if task_type == "fix_issue":
            await self._process_fix_issue(task)
        elif task_type == "analyze_issue":
            await self._process_analyze_issue(task)
        elif task_type == "analyze_task":
            await self._process_analyze_task(task)
        elif task_type == "execute_task":
            await self._process_execute_task(task)
        else:
            logger.warning(f"Unknown task type: {task_type}")
    
    async def _process_fix_issue(self, task: Dict[str, Any]):
        """Process a fix issue task."""
        repo = task.get("repo")
        issue_number = task.get("issue_number")
        
        try:
            # Delegate to the webhook handler logic
            from src.webhook_server import handle_issue_event
            await handle_issue_event({
                "issue": {
                    "number": issue_number,
                    "title": task.get("issue_title", ""),
                    "body": task.get("issue_body", ""),
                },
                "repository": {"full_name": repo},
                "action": "opened"
            })
        except Exception as e:
            logger.exception(f"Error processing fix_issue task: {e}")
    
    async def _process_analyze_issue(self, task: Dict[str, Any]):
        """Process an analyze issue task."""
        repo = task.get("repo")
        issue_number = task.get("issue_number")
        
        try:
            issue = self.github.get_issue(repo, issue_number)
            analysis = await self.analyzer.analyze_issue(issue)
            
            labels = analysis.get("suggested_labels", [])
            if labels:
                self.github.add_label(repo, issue_number, labels)
                
        except Exception as e:
            logger.exception(f"Error processing analyze_issue task: {e}")
    
    async def _process_analyze_task(self, task: Dict[str, Any]):
        """Process a generic task analysis (NanoCode - Junior)."""
        task_id = task.get("task_id")
        prompt = task.get("prompt")
        repo = task.get("repo")
        
        try:
            await self.task_manager.analyze_task(task_id, prompt, repo)
        except Exception as e:
            logger.exception(f"Error analyzing task {task_id}: {e}")
            self.task_manager.update_task(task_id, {
                "status": "failed",
                "error": str(e),
            })
    
    async def _process_execute_task(self, task: Dict[str, Any]):
        """Process a generic task execution (KimiCode - Executor)."""
        task_id = task.get("task_id")
        prompt = task.get("prompt")
        repo = task.get("repo")
        plan = task.get("plan")
        
        try:
            await self.task_manager.execute_task(task_id, prompt, repo, plan)
        except Exception as e:
            logger.exception(f"Error executing task {task_id}: {e}")
            self.task_manager.update_task(task_id, {
                "status": "failed",
                "error": str(e),
            })
    
    def stop(self):
        """Stop the worker."""
        self.running = False
