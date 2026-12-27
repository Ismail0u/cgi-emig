from django.apps import AppConfig


class CoreConfig(AppConfig):
    name = "apps.core"
    label = "core"
    verbose_name = "Réglages et données partagées"

    def ready(self) -> None:
        from . import signals

        signals.connect()
