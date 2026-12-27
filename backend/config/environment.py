"""Optional environment-dependent storage, cache and email configuration."""

import os


def env_bool(name: str, default: bool = False) -> bool:
    return os.environ.get(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


def media_storage_settings(static_storage: dict) -> dict:
    storages = {
        "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
        "staticfiles": static_storage,
    }
    if not env_bool("AWS_S3_ENABLED", False):
        return storages
    storages["default"] = {"BACKEND": "storages.backends.s3.S3Storage"}
    return storages


def cache_settings() -> dict:
    redis_url = os.environ.get("REDIS_URL")
    if redis_url:
        return {
            "default": {
                "BACKEND": "django_redis.cache.RedisCache",
                "LOCATION": redis_url,
                "OPTIONS": {"CLIENT_CLASS": "django_redis.client.DefaultClient"},
            }
        }
    return {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}


def email_settings() -> dict:
    return {
        "EMAIL_BACKEND": os.environ.get(
            "DJANGO_EMAIL_BACKEND",
            "django.core.mail.backends.console.EmailBackend",
        ),
        "EMAIL_HOST": os.environ.get("SMTP_HOST", ""),
        "EMAIL_PORT": int(os.environ.get("SMTP_PORT", "587")),
        "EMAIL_HOST_USER": os.environ.get("SMTP_USER", ""),
        "EMAIL_HOST_PASSWORD": os.environ.get("SMTP_PASSWORD", ""),
        "EMAIL_USE_TLS": env_bool("SMTP_USE_TLS", True),
        "EMAIL_USE_SSL": env_bool("SMTP_USE_SSL", False),
        "DEFAULT_FROM_EMAIL": os.environ.get(
            "DEFAULT_FROM_EMAIL",
            "CGI EMIG <noreply@example.org>",
        ),
    }
