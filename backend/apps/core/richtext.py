"""Rich text for the API: resolve Wagtail's internal links so the frontend gets plain HTML."""

from __future__ import annotations

from django.conf import settings
from rest_framework import serializers
from wagtail.rich_text import expand_db_html


def expand_rich_text(source: str) -> str:
    """Page links become relative public paths; document links point to the CMS host."""
    html = expand_db_html(source or "")
    base = settings.WAGTAILADMIN_BASE_URL.rstrip("/")
    return html.replace('href="/documents/', f'href="{base}/documents/')


class RichTextAPIField(serializers.Field):
    def to_representation(self, value):
        return expand_rich_text(value)
