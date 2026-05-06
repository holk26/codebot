#!/bin/bash
# ============================================
# Script de configuración segura para Codebot
# ============================================

set -e

echo "🔧 Configurando Codebot..."

# Verificar si openssl está disponible
if ! command -v openssl &> /dev/null; then
    echo "❌ Error: openssl no está instalado"
    exit 1
fi

# Generar secretos seguros
echo "🔐 Generando secretos seguros..."

INTERNAL_API_KEY=$(openssl rand -hex 32)
REDIS_PASSWORD=$(openssl rand -hex 24)
GITHUB_WEBHOOK_SECRET=$(openssl rand -hex 32)
OPENCODE_SERVER_PASSWORD=$(openssl rand -hex 24)
DASHBOARD_PASSWORD=$(openssl rand -hex 16)

# Crear archivo .env si no existe
ENV_FILE=".env"

if [ -f "$ENV_FILE" ]; then
    echo "⚠️  El archivo .env ya existe. ¿Quieres sobrescribirlo? (s/N)"
    read -r response
    if [[ ! "$response" =~ ^[Ss]$ ]]; then
        echo "✅ Manteniendo archivo .env existente"
        exit 0
    fi
fi

cat > "$ENV_FILE" << EOF
# ============================================
# Configuración para Nanobot + Moonshot AI
# Generado automáticamente el $(date)
# ============================================

# --- SEGURIDAD ---
INTERNAL_API_KEY=$INTERNAL_API_KEY
REDIS_PASSWORD=$REDIS_PASSWORD
GITHUB_WEBHOOK_SECRET=$GITHUB_WEBHOOK_SECRET
OPENCODE_SERVER_PASSWORD=$OPENCODE_SERVER_PASSWORD

# --- GITHUB ---
# Reemplaza con tu GitHub Personal Access Token
# Scopes necesarios: repo, write:discussion, read:org
GITHUB_TOKEN=ghp_tu_token_de_github_aqui

# Repositorio a monitorear (formato: owner/repo)
GITHUB_REPO=tu_usuario/tu_repositorio

# --- NANOBOT ORCHESTRATOR LLM ---
# Usar Moonshot AI (incluido con tu membresía Allegretto)
NANOBOT_LLM_PROVIDER=moonshot
NANOBOT_LLM_MODEL=kimi-k2.6

# API Key de Moonshot (obténla en https://platform.moonshot.cn)
MOONSHOT_API_KEY=sk-tu_api_key_de_moonshot_aqui

# --- OPENCODE EXECUTOR LLM ---
# También usa Moonshot para el executor
OPENCODE_LLM_PROVIDER=moonshot
OPENCODE_LLM_API_KEY=sk-tu_api_key_de_moonshot_aqui
OPENCODE_LLM_MODEL=moonshotai/kimi-k2.6

# --- OPENCODE SERVER AUTH ---
OPENCODE_SERVER_USERNAME=opencode
OPENCODE_SERVER_PASSWORD=$OPENCODE_SERVER_PASSWORD

# --- TELEGRAM (Opcional) ---
TELEGRAM_BOT_TOKEN=
TELEGRAM_ALLOWED_USER_IDS=*

# --- SERVICIO ---
WEBHOOK_PORT=8080
WEBHOOK_HOST=0.0.0.0
WORKSPACE_DIR=/workspace
LOG_LEVEL=INFO

# --- DASHBOARD ---
DASHBOARD_CORS_ORIGINS=http://localhost:3000
DASHBOARD_PASSWORD=$DASHBOARD_PASSWORD
EOF

# Establecer permisos seguros
chmod 600 "$ENV_FILE"

echo "✅ Archivo .env creado con permisos seguros (chmod 600)"
echo ""
echo "📝 PASOS SIGUIENTES:"
echo "1. Edita el archivo .env y reemplaza:"
echo "   - GITHUB_TOKEN: Tu token de GitHub"
echo "   - GITHUB_REPO: Tu repositorio (formato: owner/repo)"
echo "   - MOONSHOT_API_KEY: Tu API key de Moonshot (https://platform.moonshot.cn)"
echo ""
echo "2. Inicia los servicios con: ./start.sh"
echo ""
echo "🔑 Contraseñas generadas:"
echo "   - Dashboard: $DASHBOARD_PASSWORD"
echo "   - OpenCode Server: $OPENCODE_SERVER_PASSWORD"
echo ""
echo "⚠️  GUARDA ESTAS CONTRASEÑAS EN UN LUGAR SEGURO"
