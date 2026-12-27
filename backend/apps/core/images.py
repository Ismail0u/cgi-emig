"""Responsive image representation shared by API fields and StreamField blocks."""

from __future__ import annotations

from rest_framework import serializers

WIDTHS = (480, 960, 1440)


def responsive_image(image) -> dict | None:
    """Return absolute WebP renditions at three widths (None when there is no image)."""
    if image is None:
        return None
    renditions = [image.get_rendition(f"width-{w}|format-webp") for w in WIDTHS]
    largest = renditions[-1]
    return {
        "src": largest.full_url,
        "width": largest.width,
        "height": largest.height,
        "srcset": [{"url": r.full_url, "width": r.width} for r in renditions],
    }


class ResponsiveImageField(serializers.Field):
    def get_attribute(self, instance):
        return super().get_attribute(instance)

    def to_representation(self, value):
        return responsive_image(value)
