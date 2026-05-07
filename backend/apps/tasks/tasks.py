import os
import subprocess
from celery import shared_task
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Task, LogEntry
from apps.executor.services import KimiExecutor


@shared_task
def analyze_task(task_id: str):
    """Analyze repository and create execution plan."""
    try:
        task = Task.objects.get(id=task_id)
        task.status = 'analyzing'
        task.save()
        
        # Create log entry
        LogEntry.objects.create(
            task=task,
            level='STATUS',
            message='Starting analysis with Kimi CLI'
        )
        
        # Ensure repo is cloned
        repo_dir = f"/tmp/workspace/{task.repository.full_name.replace('/', '_')}"
        os.makedirs(repo_dir, exist_ok=True)
        
        if not os.path.exists(os.path.join(repo_dir, '.git')):
            # Clone repo
            LogEntry.objects.create(
                task=task,
                level='INFO',
                message=f'Cloning repository {task.repository.clone_url}'
            )
            subprocess.run(
                ['git', 'clone', task.repository.clone_url, repo_dir],
                capture_output=True,
                timeout=60
            )
        else:
            # Pull latest
            subprocess.run(
                ['git', '-C', repo_dir, 'pull'],
                capture_output=True,
                timeout=30
            )
        
        # Run Kimi analysis
        executor = KimiExecutor(str(task.id), repo_dir)
        import asyncio
        result = asyncio.run(executor.analyze(task.prompt))
        
        if result['success']:
            # Try to extract plan from output
            try:
                from apps.executor.services import extract_json_from_text
                plan_data = extract_json_from_text(result['output'])
                if plan_data:
                    task.plan = plan_data
                    task.status = 'plan_ready'
                    LogEntry.objects.create(
                        task=task,
                        level='STATUS',
                        message='Analysis complete. Plan ready for approval.'
                    )
                else:
                    task.status = 'failed'
                    task.error_message = 'Could not parse plan from Kimi output'
            except Exception as e:
                task.status = 'failed'
                task.error_message = f'Failed to parse plan: {str(e)}'
        else:
            task.status = 'failed'
            task.error_message = result.get('stderr', 'Unknown error')[:500]
        
        task.save()
        
    except Task.DoesNotExist:
        print(f"Task {task_id} not found")
    except Exception as e:
        print(f"Error analyzing task: {e}")
        try:
            task = Task.objects.get(id=task_id)
            task.status = 'failed'
            task.error_message = str(e)[:500]
            task.save()
        except:
            pass


@shared_task
def execute_task(task_id: str):
    """Execute approved task with Kimi CLI."""
    try:
        task = Task.objects.get(id=task_id)
        task.status = 'executing'
        task.save()
        
        LogEntry.objects.create(
            task=task,
            level='STATUS',
            message='Starting execution with Kimi CLI'
        )
        
        repo_dir = f"/tmp/workspace/{task.repository.full_name.replace('/', '_')}"
        
        # Create branch
        branch_name = f"codebot-task-{str(task.id)[:8]}"
        subprocess.run(['git', '-C', repo_dir, 'checkout', '-b', branch_name], capture_output=True)
        
        # Run Kimi execution
        executor = KimiExecutor(str(task.id), repo_dir)
        import asyncio
        result = asyncio.run(executor.execute(task.prompt, task.plan))
        
        if result['success']:
            # Commit changes
            subprocess.run(
                ['git', '-C', repo_dir, 'add', '.'],
                capture_output=True
            )
            commit_result = subprocess.run(
                ['git', '-C', repo_dir, 'commit', '-m', f'Codebot: {task.prompt[:50]}'],
                capture_output=True
            )
            
            if commit_result.returncode == 0:
                # Push branch
                subprocess.run(
                    ['git', '-C', repo_dir, 'push', '-u', 'origin', branch_name],
                    capture_output=True
                )
                
                task.branch = branch_name
                task.status = 'completed'
                LogEntry.objects.create(
                    task=task,
                    level='STATUS',
                    message=f'Execution complete. Branch: {branch_name}'
                )
            else:
                task.status = 'completed'
                task.error_message = 'No changes to commit'
        else:
            task.status = 'failed'
            task.error_message = result.get('stderr', 'Execution failed')[:500]
        
        task.save()
        
    except Task.DoesNotExist:
        print(f"Task {task_id} not found")
    except Exception as e:
        print(f"Error executing task: {e}")
        try:
            task = Task.objects.get(id=task_id)
            task.status = 'failed'
            task.error_message = str(e)[:500]
            task.save()
        except:
            pass
