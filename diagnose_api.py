#!/usr/bin/env python3
"""
Script de diagnóstico para la API de Kimi/Moonshot
Prueba múltiples endpoints para encontrar el correcto
"""

import asyncio
import os
import sys
from pathlib import Path

# Cargar variables de entorno desde .env
env_path = Path(".env")
if env_path.exists():
    with open(env_path) as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                key, value = line.split('=', 1)
                os.environ.setdefault(key, value)

import httpx

API_KEY = os.getenv("MOONSHOT_API_KEY", "")

# Lista de URLs a probar
URLS_TO_TEST = [
    "https://api.moonshot.ai/v1",
    "https://api.moonshot.cn/v1",
    "https://api.kimi.com/v1",
    "https://kimi.com/api/v1",
]

async def test_url(base_url: str):
    """Prueba una URL específica"""
    url = f"{base_url}/chat/completions"
    
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
    }
    
    payload = {
        "model": "kimi-k2.6",
        "messages": [{"role": "user", "content": "Hola, esto es una prueba"}],
        "max_tokens": 10
    }
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(url, headers=headers, json=payload)
            
            print(f"\n📡 Probando: {url}")
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 200:
                print(f"   ✅ ÉXITO - URL correcta!")
                data = response.json()
                print(f"   Modelo usado: {data.get('model', 'N/A')}")
                print(f"   Respuesta: {data['choices'][0]['message']['content'][:50]}...")
                return True
            elif response.status_code == 401:
                print(f"   ❌ Unauthorized - API key no válida para esta URL")
            elif response.status_code == 404:
                print(f"   ❌ Not Found - URL no existe")
            elif response.status_code == 429:
                print(f"   ⚠️  Rate Limited - Demasiadas peticiones")
            else:
                print(f"   ❌ Error: {response.text[:100]}")
                
    except Exception as e:
        print(f"\n📡 Probando: {url}")
        print(f"   ❌ Error de conexión: {e}")
    
    return False

async def main():
    print("=" * 60)
    print("DIAGNÓSTICO DE API KIMI/MOONSHOT")
    print("=" * 60)
    print(f"\n🔑 API Key: {API_KEY[:20]}... (truncada)")
    
    if not API_KEY or API_KEY == 'sk-REEMPLAZA_CON_TU_API_KEY_REAL':
        print("\n❌ ERROR: No hay API key configurada")
        return
    
    print("\n🧪 Probando diferentes URLs de API...")
    
    found = False
    for url in URLS_TO_TEST:
        if await test_url(url):
            found = True
            print(f"\n✅ URL CORRECTA ENCONTRADA: {url}")
            break
    
    if not found:
        print("\n" + "=" * 60)
        print("❌ NINGUNA URL FUNCIONÓ")
        print("=" * 60)
        print("\nPosibles causas:")
        print("1. La API key es solo para kimi.com (web), no para API")
        print("2. Necesitas obtener una API key de platform.moonshot.cn")
        print("3. La API requiere autenticación adicional")
        print("\nSolución:")
        print("1. Ve a https://platform.moonshot.cn")
        print("2. Crea una cuenta o inicia sesión")
        print("3. Genera una API key de desarrollador")
        print("4. Actualiza MOONSHOT_API_KEY en el archivo .env")

if __name__ == "__main__":
    asyncio.run(main())
