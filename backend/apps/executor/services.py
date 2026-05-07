import os
import json
import re
import subprocess
import asyncio
from typing import Dict, Any, Optional, Callable
from channels.layers import get_channel_layer


def extract_json_from_text(text: str) -> Optional[Dict[str, Any]]:
    """Extract JSON object from text that may contain markdown or extra content.
    
    Handles cases where Kimi returns:
    - JSON wrapped in markdown code blocks
    - Multiple JSON objects (returns the largest valid one)
    - Text before/after JSON
    - Nested JSON objects
    """
    if not text or not text.strip():
        return None
    
    # Try to find JSON in markdown code blocks first
    json_block_pattern = r'```(?:json)?\s*\n(.*?)\n```'
    blocks = re.findall(json_block_pattern, text, re.DOTALL)
    
    candidates = []
    
    # Try each code block
    for block in blocks:
        block = block.strip()
        try:
            parsed = json.loads(block)
            if isinstance(parsed, dict):
                candidates.append(parsed)
        except json.JSONDecodeError:
            pass
    
    # If no valid JSON in code blocks, try to find JSON objects in raw text
    if not candidates:
        # Find all potential JSON object starts
        brace_indices = [m.start() for m in re.finditer(r'\{', text)]
        
        for start_idx in brace_indices:
            # Try progressively larger slices
            for end_idx in range(start_idx + 2, len(text) + 1):
                snippet = text[start_idx:end_idx]
                try:
                    parsed = json.loads(snippet)
                    if isinstance(parsed, dict):
                        candidates.append(parsed)
                        break  # Found valid JSON starting at this position
                except json.JSONDecodeError:
                    continue
    
    if not candidates:
        return None
    
    # Return the largest JSON object (most likely to be the complete plan)
    return max(candidates, key=lambda x: len(json.dumps(x)))


class KimiExecutor:
    """Execute Kimi CLI commands with real-time output streaming."""
    
    def __init__(self, task_id: str, work_dir: str):
        self.task_id = task_id
        self.work_dir = work_dir
        self.channel_layer = get_channel_layer()
        self.room_group_name = f'task_{task_id}'
    
    async def _send_ws_message(self, message_type: str, data: Dict[str, Any]):
        """Send message to WebSocket group asynchronously."""
        try:
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'task_update',
                    'update_type': message_type,
                    'data': data
                }
            )
        except Exception as e:
            print(f"Failed to send WS message: {e}")
    
    async def analyze(self, prompt: str) -> Dict[str, Any]:
        """Run Kimi in plan mode to analyze repo and create plan."""
        await self._send_ws_message('status', {'status': 'analyzing', 'message': 'Kimi está analizando el repositorio...'})
        
        kimi_prompt = f"""Analiza este repositorio y crea un plan detallado para la siguiente tarea:

Tarea: {prompt}

Responde ÚNICAMENTE con un JSON en este formato exacto:
{{
  "summary": "Breve descripción",
  "task_type": "feature|bugfix|refactor",
  "complexity": "low|medium|high",
  "plan": {{
    "overview": "Descripción general",
    "steps": [
      {{
        "step": 1,
        "title": "Título del paso",
        "description": "Descripción detallada",
        "files": ["archivo1.py", "archivo2.py"]
      }}
    ],
    "dependencies": [],
    "tests": [],
    "notes": []
  }},
  "estimated_effort": "small|medium|large",
  "confidence": 0.9,
  "reasoning": "Explicación"
}}"""
        
        cmd = [
            'kimi', '--print', '--yolo',
            '--work-dir', self.work_dir,
            '-p', kimi_prompt
        ]
        
        return await self._run_kimi(cmd, mode='analyze')
    
    async def execute(self, prompt: str, plan: Optional[Dict] = None) -> Dict[str, Any]:
        """Run Kimi in yolo mode to execute changes."""
        await self._send_ws_message('status', {'status': 'executing', 'message': 'Kimi está ejecutando los cambios...'})
        
        execution_prompt = f"""Ejecuta la siguiente tarea en el repositorio:

Tarea: {prompt}

"""
        if plan:
            execution_prompt += f"""Plan a seguir:
{json.dumps(plan, indent=2, ensure_ascii=False)}

"""
        
        execution_prompt += """Instrucciones:
1. Lee los archivos necesarios
2. Realiza los cambios según el plan
3. Asegúrate de que el código sea correcto
4. No crees commits ni pushes (eso lo haremos externamente)
5. Si hay tests, ejecútalos para verificar"""
        
        cmd = [
            'kimi', '--print', '--yolo',
            '--work-dir', self.work_dir,
            '-p', execution_prompt
        ]
        
        return await self._run_kimi(cmd, mode='execute')
    
    async def _run_kimi(self, cmd: list, mode: str = 'execute') -> Dict[str, Any]:
        """Run Kimi CLI and stream output."""
        process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        stdout_lines = []
        stderr_lines = []
        
        async def read_stream(stream, lines, stream_name):
            while True:
                line = await stream.readline()
                if not line:
                    break
                decoded = line.decode('utf-8', errors='replace').strip()
                lines.append(decoded)
                
                # Parse and send to WebSocket
                await self._parse_and_send(decoded, stream_name)
        
        await asyncio.gather(
            read_stream(process.stdout, stdout_lines, 'stdout'),
            read_stream(process.stderr, stderr_lines, 'stderr')
        )
        
        returncode = await process.wait()
        
        output = '\n'.join(stdout_lines + stderr_lines)
        
        return {
            'success': returncode == 0,
            'returncode': returncode,
            'output': output,
            'stdout': '\n'.join(stdout_lines),
            'stderr': '\n'.join(stderr_lines)
        }
    
    async def _parse_and_send(self, line: str, stream_name: str):
        """Parse Kimi output and send relevant events to WebSocket."""
        # Detect tool calls
        if 'ReadFile' in line or 'read_file' in line:
            await self._send_ws_message('tool_call', {'tool': 'ReadFile', 'message': line})
        elif 'StrReplaceFile' in line or 'str_replace' in line:
            await self._send_ws_message('tool_call', {'tool': 'StrReplaceFile', 'message': line})
        elif 'Shell' in line or 'shell' in line:
            await self._send_ws_message('tool_call', {'tool': 'Shell', 'message': line})
        elif 'WriteFile' in line or 'write_file' in line:
            await self._send_ws_message('tool_call', {'tool': 'WriteFile', 'message': line})
        # Detect thinking
        elif line.startswith('>') or line.startswith('🤔') or 'thinking' in line.lower():
            await self._send_ws_message('thinking', {'message': line})
        # Regular output
        elif line.strip():
            await self._send_ws_message('output', {'message': line, 'stream': stream_name})
