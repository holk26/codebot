import os
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, CallbackQueryHandler, ContextTypes

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Send welcome message."""
    await update.message.reply_text(
        "🤖 *Codebot Bot*\n\n"
        "Comandos disponibles:\n"
        "/repos - Listar tus repositorios\n"
        "/task <repo> <prompt> - Crear tarea\n"
        "/status <task_id> - Ver estado\n"
        "/help - Ayuda",
        parse_mode='Markdown'
    )


async def repos(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """List user's GitHub repos."""
    from github import Github
    
    token = os.getenv('GITHUB_TOKEN')
    if not token:
        await update.message.reply_text("❌ GITHUB_TOKEN no configurado")
        return
    
    g = Github(token)
    user = g.get_user()
    repos = user.get_repos(sort='updated')[:10]
    
    text = "📁 *Tus Repositorios:*\n\n"
    for repo in repos:
        text += f"• {repo.full_name}\n"
    
    await update.message.reply_text(text, parse_mode='Markdown')


async def task(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Create a new task."""
    if len(context.args) < 2:
        await update.message.reply_text(
            "Uso: /task <repo> <prompt>\n"
            "Ejemplo: /task codebot Agrega endpoint /health"
        )
        return
    
    repo_name = context.args[0]
    prompt = ' '.join(context.args[1:])
    
    await update.message.reply_text(
        f"🧠 Creando tarea para *{repo_name}*...\n"
        f"Prompt: {prompt}",
        parse_mode='Markdown'
    )
    
    # TODO: Create task via API


async def status(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Check task status."""
    if not context.args:
        await update.message.reply_text("Uso: /status <task_id>")
        return
    
    task_id = context.args[0]
    await update.message.reply_text(f"📊 Estado de tarea {task_id}: En desarrollo")


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Show help."""
    await update.message.reply_text(
        "🤖 *Codebot - Ayuda*\n\n"
        "Este bot te permite gestionar tus proyectos de código desde Telegram.\n\n"
        "*Comandos:*\n"
        "/start - Iniciar\n"
        "/repos - Ver repos\n"
        "/task - Crear tarea\n"
        "/status - Ver estado\n"
        "/help - Esta ayuda\n\n"
        "También puedes usar la app web para más funciones."
    )


async def run_bot():
    """Start the bot."""
    if not TELEGRAM_BOT_TOKEN:
        logger.error("TELEGRAM_BOT_TOKEN not set")
        return
    
    application = Application.builder().token(TELEGRAM_BOT_TOKEN).build()
    
    application.add_handler(CommandHandler("start", start))
    application.add_handler(CommandHandler("repos", repos))
    application.add_handler(CommandHandler("task", task))
    application.add_handler(CommandHandler("status", status))
    application.add_handler(CommandHandler("help", help_command))
    
    logger.info("Bot started")
    await application.initialize()
    await application.start()
    await application.updater.start_polling()
    
    # Keep running
    while True:
        await asyncio.sleep(1)
