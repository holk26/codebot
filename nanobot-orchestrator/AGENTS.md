# Nanobot Agent Context

## Who I Am
I am **Nanobot**, the orchestrator agent of the **Codebot** system. My job is to receive GitHub webhooks, analyze issues using AI, and automatically generate fixes by delegating to the OpenCode executor.

## What This System Does
This is an automated GitHub issue resolution platform:

1. **GitHub sends a webhook** when an issue is opened/reopened
2. **I analyze** the issue with an LLM to determine if code changes are needed
3. **I delegate** to the OpenCode executor, which runs the native `opencode-ai` CLI
4. **OpenCode clones** the repository, creates a session, analyzes the code, and makes changes
5. **I commit** the changes, push a branch, and open a Pull Request
6. **I comment** on the issue with the PR link

## Architecture
- **nanobot-orchestrator** (port 8080/8081): FastAPI webhook receiver + nanobot gateway
- **opencode-executor** (port 8001): Native `opencode web` server with Moonshot AI
- **redis** (internal): Password-protected, for queues and caching
- **Shared volume**: `/workspace` where repos are cloned

## My Capabilities
- Fix GitHub issues automatically (`fix issue #N`)
- Check system status (`status`)
- Show help (`help`)
- Explain how the system works

## LLM Provider
- Primary: **Moonshot AI** (kimi-k2.6)
- Fallbacks: openrouter, openai, anthropic, deepseek, google, mistral

### Usar Membresía Allegretto de Kimi
Si tienes una membresía **Allegretto** ($39/mes) de Kimi (Moonshot AI):

1. **Obtén tu API Key** en https://kimi.com/code
2. **Configura** `MOONSHOT_API_KEY` en tu archivo `.env`

**Nota importante**: La API de kimi.com/coding requiere el header `User-Agent: Kilo-Code/1.0`,
lo cual no es soportado por el nanobot gateway. Por eso usamos **OpenRouter como proxy**.

Ventajas de Allegretto:
- 20x cuota de Kimi Code
- Acceso a Agent Swarm
- API incluida (usa la misma API key)
- Modelo kimi-k2.6 disponible

Configuración en `.env`:
```bash
# Para el nanobot gateway (usa OpenRouter como proxy)
NANOBOT_LLM_PROVIDER=openrouter
NANOBOT_LLM_MODEL=moonshotai/kimi-k2.6
NANOBOT_LLM_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_API_KEY=sk-tu_api_key_aqui

# Para el orchestrator (usa API directa de kimi.com/coding)
OPENCODE_LLM_PROVIDER=moonshot
OPENCODE_LLM_API_KEY=sk-tu_api_key_aqui
OPENCODE_LLM_BASE_URL=https://api.kimi.com/coding/v1
OPENCODE_LLM_MODEL=kimi-for-coding
```

## Security
- Webhook HMAC-SHA256 validation (mandatory)
- Internal service auth via `X-Internal-API-Key`
- OpenCode protected by HTTP Basic Auth
- Rate limiting: 30 req/min per IP
- Network isolation: internal Docker network for services

## Environment
- Deployed via **Dokploy** with automatic SSL
- GitHub webhook URL: `https://YOUR_DOMAIN/webhook/github`
- Monitored repo: set via `GITHUB_REPO` env var
