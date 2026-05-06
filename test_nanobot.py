#!/usr/bin/env python3
"""
Script de prueba local para Nanobot Orchestrator
Verifica la conexión con la API de Kimi/Moonshot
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

# Ahora importar los módulos del proyecto
sys.path.insert(0, 'nanobot-orchestrator')

from src.config import settings
from src.issue_analyzer import IssueAnalyzer

async def test_api_connection():
    """Prueba la conexión con la API de Kimi/Moonshot"""
    print("=" * 60)
    print("PRUEBA DE CONEXIÓN CON API DE KIMI/MOONSHOT")
    print("=" * 60)
    
    # Verificar configuración
    print("\n📋 Configuración actual:")
    print(f"  Proveedor: {settings.NANOBOT_LLM_PROVIDER}")
    print(f"  Modelo: {settings.NANOBOT_LLM_MODEL}")
    print(f"  URL Base: {settings.NANOBOT_LLM_BASE_URL}")
    print(f"  API Key: {'✅ Configurada' if settings.LLM_API_KEY else '❌ No configurada'}")
    
    # Obtener la API key correcta según el proveedor
    api_key = os.getenv("MOONSHOT_API_KEY", settings.LLM_API_KEY)
    
    if not api_key or api_key == 'sk-REEMPLAZA_CON_TU_API_KEY_REAL':
        print("\n❌ ERROR: API Key no configurada correctamente")
        print("   Por favor, actualiza el archivo .env con tu API key real")
        return False
    
    print(f"  API Key usada: {api_key[:20]}... (truncada por seguridad)")
    
    # Crear instancia del analizador
    print("\n🔍 Inicializando IssueAnalyzer...")
    analyzer = IssueAnalyzer()
    
    # Probar con un issue de ejemplo
    test_issue = {
        "title": "Test issue - Bug en función de login",
        "body": "Los usuarios no pueden iniciar sesión con email que contiene caracteres especiales como + o .",
        "labels": ["bug", "auth"],
        "user": "testuser"
    }
    
    print("\n📝 Enviando issue de prueba a la API...")
    print(f"  Título: {test_issue['title']}")
    
    try:
        result = await analyzer.analyze_issue(test_issue)
        
        print("\n✅ RESPUESTA RECIBIDA:")
        print("-" * 60)
        print(f"Resumen: {result.get('summary', 'N/A')}")
        print(f"Tipo: {result.get('issue_type', 'N/A')}")
        print(f"Severidad: {result.get('severity', 'N/A')}")
        print(f"Requiere cambios: {result.get('requires_code_changes', 'N/A')}")
        print(f"Confianza: {result.get('confidence', 'N/A')}")
        print(f"Razonamiento: {result.get('reasoning', 'N/A')}")
        print("-" * 60)
        
        return True
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_github_connection():
    """Prueba la conexión con GitHub"""
    print("\n" + "=" * 60)
    print("PRUEBA DE CONEXIÓN CON GITHUB")
    print("=" * 60)
    
    print(f"\n📋 Configuración:")
    print(f"  Token: {'✅ Configurado' if settings.GITHUB_TOKEN else '❌ No configurado'}")
    print(f"  Repo: {settings.GITHUB_REPO}")
    
    if not settings.GITHUB_TOKEN or 'REEMPLAZA' in settings.GITHUB_TOKEN:
        print("\n⚠️  GitHub Token no configurado (opcional para esta prueba)")
        return None
    
    try:
        from src.github_client import GitHubClient
        client = GitHubClient()
        
        print("\n🔍 Verificando acceso al repositorio...")
        repo_info = await client.get_repo_info()
        
        print(f"\n✅ Conexión exitosa:")
        print(f"  Repo: {repo_info.get('full_name')}")
        print(f"  Estrellas: {repo_info.get('stargazers_count')}")
        print(f"  Issues abiertos: {repo_info.get('open_issues_count')}")
        
        return True
        
    except Exception as e:
        print(f"\n❌ Error de conexión: {e}")
        return False

async def main():
    print("🚀 INICIANDO PRUEBAS LOCALES DE NANOBOT")
    print("=" * 60)
    
    # Prueba 1: API de Kimi/Moonshot
    api_ok = await test_api_connection()
    
    # Prueba 2: GitHub (opcional)
    github_ok = await test_github_connection()
    
    # Resumen
    print("\n" + "=" * 60)
    print("RESUMEN DE PRUEBAS")
    print("=" * 60)
    print(f"API Kimi/Moonshot: {'✅ OK' if api_ok else '❌ FALLÓ'}")
    if github_ok is not None:
        print(f"GitHub: {'✅ OK' if github_ok else '❌ FALLÓ'}")
    else:
        print("GitHub: ⚪ No probado (sin token)")
    
    if api_ok:
        print("\n🎉 Nanobot está configurado correctamente!")
        print("   Puedes iniciar los servicios con: docker compose up -d")
    else:
        print("\n⚠️  Hay problemas con la configuración.")
        print("   Revisa el archivo .env y asegúrate de que:")
        print("   1. MOONSHOT_API_KEY tenga tu API key real de kimi.com/code")
        print("   2. NANOBOT_LLM_BASE_URL sea correcto (https://www.kimi.com/code/api/v1)")
        print("   3. No haya espacios extra en los valores")

if __name__ == "__main__":
    asyncio.run(main())
