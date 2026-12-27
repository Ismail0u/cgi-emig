"""Signed webhook that tells the frontend which cache tags to invalidate.

Tag contract (mirrored in frontend/src/lib/tags.ts and covered by tests on both sides):
  path:<html path>   one page (empty path = home)
  index:<app.Model>  lists of one page type
  nav                navigation (structural pages)
  settings           site settings;   snippet:team / snippet:partner   snippets
"""

from __future__ import annotations

import hashlib
import hmac
import json
import logging
import time
import urllib.request

from django.conf import settings
from django.db import transaction
from wagtail.models import Page, Site

logger = logging.getLogger(__name__)

TIMEOUT_SECONDS = 3


def page_path(page: Page) -> str:
    """Path of a page relative to the site root, without slashes (home -> '')."""
    site = Site.objects.filter(is_default_site=True).select_related("root_page").first()
    root = site.root_page.url_path if site else "/"
    relative = page.url_path.removeprefix(root) if page.url_path else ""
    return relative.strip("/")


def tags_for_page(page: Page) -> list[str]:
    specific = page.specific
    tags = {f"path:{page_path(specific)}", f"index:{specific._meta.label}", "nav"}
    parent = specific.get_parent()
    if parent is not None and parent.depth > 1:
        tags.add(f"path:{page_path(parent)}")
    return sorted(tags)


def sign(body: bytes, secret: str) -> str:
    return "sha256=" + hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()


def send(tags: list[str]) -> bool:
    """POST the signed tag list. Never raises: the safety-net TTL covers a failed webhook."""
    secret = settings.REVALIDATE_SECRET
    if not secret or not tags:
        return False
    body = json.dumps({"tags": tags, "ts": int(time.time())}).encode()
    request = urllib.request.Request(  # noqa: S310 - URL comes from our own settings
        settings.REVALIDATE_URL,
        data=body,
        method="POST",
        headers={"Content-Type": "application/json", "X-CGI-Signature": sign(body, secret)},
    )
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:  # noqa: S310
            return 200 <= response.status < 300
    except Exception:
        logger.warning("Revalidation webhook failed for %s (TTL fallback applies)", tags)
        return False


def notify(tags: list[str]) -> None:
    transaction.on_commit(lambda: send(tags))
