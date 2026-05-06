#!/usr/bin/env python3
"""
Proxy HTTP para añadir User-Agent: Kilo-Code/1.0 a las peticiones de Kimi API
Este proxy intercepta las peticiones al gateway de nanobot y añade el header necesario
"""

import asyncio
import json
import logging
from urllib.parse import urlparse

import httpx

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuración
KIMI_API_BASE = "https://api.kimi.com/coding/v1"
PROXY_PORT = 8002  # Puerto local donde escuchará el proxy

class KimiProxy:
    """Proxy que añade User-Agent: Kilo-Code/1.0 a todas las peticiones"""
    
    def __init__(self):
        self.client = httpx.AsyncClient(timeout=60.0)
    
    async def handle_request(self, method: str, path: str, headers: dict, body: bytes = None):
        """Maneja una petición entrante y la reenvía a Kimi API con el header correcto"""
        
        # Construir URL destino
        target_url = f"{KIMI_API_BASE}{path}"
        
        # Preparar headers (eliminar headers de host y añadir User-Agent)
        forward_headers = dict(headers)
        forward_headers.pop("host", None)
        forward_headers["User-Agent"] = "Kilo-Code/1.0"
        
        logger.info(f"Proxying {method} {path} -> {target_url}")
        
        try:
            # Reenviar la petición
            response = await self.client.request(
                method=method,
                url=target_url,
                headers=forward_headers,
                content=body
            )
            
            logger.info(f"Response: {response.status_code}")
            return response.status_code, dict(response.headers), response.content
            
        except Exception as e:
            logger.error(f"Error proxying request: {e}")
            return 500, {"Content-Type": "application/json"}, json.dumps({"error": str(e)}).encode()
    
    async def start(self):
        """Inicia el servidor proxy"""
        from http.server import BaseHTTPRequestHandler, HTTPServer
        import threading
        
        proxy = self
        
        class ProxyHandler(BaseHTTPRequestHandler):
            def do_GET(self):
                self._handle_request("GET")
            
            def do_POST(self):
                self._handle_request("POST")
            
            def do_DELETE(self):
                self._handle_request("DELETE")
            
            def _handle_request(self, method):
                content_length = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_length) if content_length > 0 else None
                
                # Ejecutar async en el loop
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                status, headers, content = loop.run_until_complete(
                    proxy.handle_request(method, self.path, dict(self.headers), body)
                )
                loop.close()
                
                self.send_response(status)
                for key, value in headers.items():
                    if key.lower() not in ['transfer-encoding', 'content-encoding']:
                        self.send_header(key, value)
                self.end_headers()
                self.wfile.write(content)
            
            def log_message(self, format, *args):
                logger.info(f"{self.address_string()} - {format % args}")
        
        server = HTTPServer(('0.0.0.0', PROXY_PORT), ProxyHandler)
        logger.info(f"Kimi Proxy started on port {PROXY_PORT}")
        logger.info(f"Forwarding to: {KIMI_API_BASE}")
        
        # Ejecutar en thread separado
        thread = threading.Thread(target=server.serve_forever)
        thread.daemon = True
        thread.start()
        
        return server

if __name__ == "__main__":
    proxy = KimiProxy()
    server = proxy.start()
    
    try:
        while True:
            asyncio.sleep(1)
    except KeyboardInterrupt:
        logger.info("Shutting down proxy...")
        server.shutdown()
