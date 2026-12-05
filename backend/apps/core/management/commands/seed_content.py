"""Fill the draft pages with text taken from the club's own documents.

Rules: only documented facts; never overwrite what an editor already wrote; everything stays a
draft until the Bureau exécutif validates it; no personal data (people are added in the admin,
with consent).
"""

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.core.seeding import pages
from apps.core.seeding.about import ABOUT
from apps.core.seeding.events import EVENTS, SUMMARY, start_of
from apps.core.seeding.fill import fill
from apps.core.seeding.initiatives import INITIATIVES
from apps.pages import models as page_models
from apps.pages.models import AboutPage, EventIndexPage, EventPage, HomePage, InitiativePage


def seed_singleton(model, **values) -> int:
    page = model.objects.first()
    if page is None or not fill(page, **values):
        return 0
    page.save_revision() if page.live else page.save()
    return 1


def seed_initiatives() -> int:
    changed = 0
    for key, mission, body in INITIATIVES:
        page = InitiativePage.objects.filter(key=key).first()
        if page and fill(page, mission=mission, body=body):
            page.save()
            changed += 1
    return changed


def seed_events() -> int:
    index = EventIndexPage.objects.first()
    if index is None:
        return 0
    changed = 0
    for slug, title, event_type, day in EVENTS:
        if index.get_children().filter(slug=slug).exists():
            continue
        event = EventPage(
            title=title,
            slug=slug,
            live=False,
            event_type=event_type,
            status="PROPOSED",
            start_datetime=start_of(day),
            summary=SUMMARY,
        )
        index.add_child(instance=event)
        changed += 1
    return changed


class Command(BaseCommand):
    help = "Seed draft pages with documented text (never overwrites editor content)."

    @transaction.atomic
    def handle(self, *args, **options):
        changed = seed_singleton(HomePage, **pages.HOME)
        changed += seed_singleton(AboutPage, body=ABOUT)
        for model_name, intro in pages.INTROS.items():
            changed += seed_singleton(getattr(page_models, model_name), intro=intro)
        changed += seed_initiatives() + seed_events()
        self.stdout.write(self.style.SUCCESS(f"Seeded {changed} item(s); all pages remain drafts."))
