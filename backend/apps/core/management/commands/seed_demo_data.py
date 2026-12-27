"""Load clearly labelled demo content without touching existing real content."""

from __future__ import annotations

import datetime as dt

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.core.models import Partner
from apps.core.seeding.demo import EVENTS, NEWS, PARTNERS, PROJECTS
from apps.pages.models import (
    EventPage,
    NewsPage,
    ProjectPage,
)

DEMO_PREFIX = "[DÉMO]"


def publish(page) -> None:
    page.live = False
    page.save_revision().publish()


class Command(BaseCommand):
    help = "Load or remove clearly labelled CGI presentation demo data."

    def add_arguments(self, parser) -> None:
        parser.add_argument("--publish", action="store_true")
        parser.add_argument("--unseed", action="store_true")

    @transaction.atomic
    def handle(self, *args, **options):
        from wagtail.models import Page

        if options["unseed"]:
            count = 0
            demo_pages = Page.objects.filter(title__startswith=DEMO_PREFIX)
            count += demo_pages.count()
            for page in demo_pages.specific(defer=False):
                page.delete()
            partners = Partner.objects.filter(name__startswith=DEMO_PREFIX)
            count += partners.count()
            partners.delete()
            self.stdout.write(self.style.SUCCESS(f"Removed {count} demo item(s)."))
            return

        changed = 0
        event_index = Page.objects.filter(slug="evenements").first()
        news_index = Page.objects.filter(slug="actualites").first()
        project_index = Page.objects.filter(slug="projets").first()
        now = timezone.now()
        if event_index:
            for offset, (slug, title, kind, summary) in enumerate(EVENTS, start=1):
                if event_index.get_children().filter(slug=slug).exists():
                    continue
                event = EventPage(
                    title=title,
                    slug=slug,
                    live=False,
                    noindex=True,
                    show_in_menus=False,
                    event_type=kind,
                    status="PROPOSED",
                    date_is_confirmed=False,
                    has_time=False,
                    start_datetime=now + dt.timedelta(days=30 * offset),
                    location="Lieu à confirmer — données de démonstration",
                    summary=f"DÉMONSTRATION — {summary}",
                )
                event_index.add_child(instance=event)
                if options["publish"]:
                    publish(event)
                changed += 1
        if news_index:
            for offset, (slug, title, category, summary) in enumerate(NEWS, start=1):
                if news_index.get_children().filter(slug=slug).exists():
                    continue
                news = NewsPage(
                    title=title,
                    slug=slug,
                    live=False,
                    noindex=True,
                    show_in_menus=False,
                    date=timezone.localdate() - dt.timedelta(days=offset),
                    category=category,
                    summary=f"DÉMONSTRATION — {summary}",
                    body=[],
                )
                news_index.add_child(instance=news)
                if options["publish"]:
                    publish(news)
                changed += 1
        if project_index:
            for slug_title, title, domain, problem, technologies in PROJECTS:
                if project_index.get_children().filter(slug=slug_title).exists():
                    continue
                project = ProjectPage(
                    title=title,
                    slug=slug_title,
                    live=False,
                    noindex=True,
                    show_in_menus=False,
                    summary=f"DÉMONSTRATION — {technologies}",
                    problem=problem,
                    objectives="Illustrer les objectifs éditoriaux d'un projet CGI fictif.",
                    technologies=technologies,
                    results="Résultats simulés à titre de démonstration uniquement.",
                    status="IDEA",
                    domain=domain,
                )
                project_index.add_child(instance=project)
                if options["publish"]:
                    publish(project)
                changed += 1
        for name, relation, description in PARTNERS:
            if Partner.objects.filter(name=name).exists():
                continue
            Partner.objects.create(
                name=name,
                relation=relation,
                agreement_reference="DÉMONSTRATION — aucune collaboration réelle",
                public_mention_consent=True,
                description=f"DÉMONSTRATION — {description}",
                active=False,
            )
            changed += 1
        state = "published demo pages" if options["publish"] else "demo drafts"
        self.stdout.write(self.style.SUCCESS(f"Created {changed} {state}; real content preserved."))
