from django.core.management.base import BaseCommand
import asyncio
from apps.telegram.bot import run_bot


class Command(BaseCommand):
    help = 'Run the Telegram bot'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting Telegram bot...'))
        asyncio.run(run_bot())
