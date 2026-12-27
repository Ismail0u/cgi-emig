import pytest
from django.core.management import call_command
from wagtail.models import Page


@pytest.fixture
def site(db):
    call_command("bootstrap_site", verbosity=0)
    return Page.objects.get(slug="accueil").specific


def publish(page):
    revision = page.save_revision()
    revision.publish()
    return page.specific.__class__.objects.get(pk=page.pk)
