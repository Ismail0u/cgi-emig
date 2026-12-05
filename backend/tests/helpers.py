"""Shared test helpers (not fixtures: see conftest.py)."""

import json

from wagtail.images.tests.utils import get_test_image_file


def get(client, url, expected=200):
    response = client.get(url)
    assert response.status_code == expected, response.content
    return json.loads(response.content) if expected == 200 else None


def make_image():
    from wagtail.images.models import Image

    return Image.objects.create(title="Photo", file=get_test_image_file(size=(2000, 1000)))
