"""Validation and delivery of contact form messages."""

from __future__ import annotations

import hashlib
import hmac
from dataclasses import dataclass

from django.conf import settings
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.db import transaction

from .models import ContactCategory, ContactMessage, SiteSettings


@dataclass(frozen=True)
class ContactInput:
    name: str
    email: str
    category: str
    message: str
    website: str = ""


class ContactRejected(Exception):
    def __init__(self, reason: str, status: int = 400) -> None:
        super().__init__(reason)
        self.reason = reason
        self.status = status


def validate_contact(data: ContactInput) -> None:
    name = data.name.strip()
    message = data.message.strip()
    if data.website:
        raise ContactRejected("spam")
    if not 2 <= len(name) <= 120:
        raise ContactRejected("invalid")
    if not 1 <= len(data.email) <= 254:
        raise ContactRejected("invalid")
    try:
        validate_email(data.email)
    except ValidationError as error:
        raise ContactRejected("invalid") from error
    if len(message) < 10 or len(message) > 4000:
        raise ContactRejected("invalid")
    if data.category not in ContactCategory.values:
        raise ContactRejected("invalid")


def hashed_ip(ip: str) -> str:
    secret = settings.SECRET_KEY.encode()
    return hashlib.sha256(secret + b":" + ip.encode()).hexdigest()


def check_rate_limits(ip_address: str) -> None:
    ip_key = f"contact:ip:{hashed_ip(ip_address)}"
    global_key = "contact:global"
    ip_limit = settings.CONTACT_IP_LIMIT
    global_limit = settings.CONTACT_GLOBAL_LIMIT

    ip_count = cache.get(ip_key, 0)
    global_count = cache.get(global_key, 0)
    if ip_count >= ip_limit or global_count >= global_limit:
        raise ContactRejected("rate_limited", 429)
    cache.set(ip_key, ip_count + 1, 60)
    cache.set(global_key, global_count + 1, 60)


def submit_contact(data: ContactInput, ip_address: str) -> ContactMessage:
    validate_contact(data)
    check_rate_limits(ip_address)
    with transaction.atomic():
        message = ContactMessage.objects.create(
            name=data.name.strip(),
            email=data.email.strip(),
            category=data.category,
            message=data.message.strip(),
        )
        transaction.on_commit(lambda: notify_contact(message))
    return message


def notify_contact(message: ContactMessage) -> None:
    recipient = getattr(SiteSettings.objects.first(), "email", "") or ""
    if not recipient:
        return
    send_mail(
        subject=f"Nouveau message de contact : {message.name}",
        message=message.message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[recipient],
        fail_silently=False,
    )


def valid_internal_secret(request) -> bool:
    supplied = request.headers.get("X-Contact-Secret", "")
    configured = getattr(settings, "CONTACT_INTERNAL_SECRET", "")
    return bool(configured) and hmac.compare_digest(supplied, configured)
