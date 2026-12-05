from django.core.management.base import BaseCommand

from apps.core.roles import setup_roles


class Command(BaseCommand):
    help = "Create or refresh the editorial groups (Administrateur, Éditeur, Contributeur)."

    def handle(self, *args, **options):
        groups = setup_roles()
        self.stdout.write(self.style.SUCCESS(f"Roles ready: {', '.join(groups)}"))
