"""Generate real API payloads for the frontend contract tests.

Run with:  WRITE_API_FIXTURES=1 pytest tests/test_contract_fixtures.py
The fixtures live in frontend/tests/fixtures and are validated by the frontend Zod schemas, so a
backend change that breaks the public contract fails the frontend test suite.
"""

import datetime as dt
import json
import os
from pathlib import Path

import pytest
from django.core.files.base import ContentFile
from django.core.management import call_command
from django.utils import timezone
from wagtail.documents.models import Document
from wagtail.images.models import Image
from wagtail.images.tests.utils import get_test_image_file
from wagtail.models import Page

from apps.core.models import Partner, TeamMember
from apps.pages.models import EventPage, NewsPage, ProjectPage

from .conftest import publish

OUT = Path(__file__).resolve().parents[2] / "frontend" / "tests" / "fixtures"

pytestmark = pytest.mark.skipif(
    not os.environ.get("WRITE_API_FIXTURES"), reason="fixture generation is opt-in"
)


def dump(client, url: str, name: str) -> None:
    response = client.get(url)
    assert response.status_code == 200, (url, response.content)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{name}.json").write_text(
        json.dumps(json.loads(response.content), indent=2, ensure_ascii=False) + "\n"
    )


@pytest.mark.django_db
def test_write_fixtures(site, client):
    call_command("seed_content", verbosity=0)
    image = Image.objects.create(title="Photo", file=get_test_image_file(size=(2000, 1000)))
    doc = Document.objects.create(title="Doc", file=ContentFile(b"%PDF-1.4", name="doc.pdf"))
    partner = Partner.objects.create(
        name="Structure de test",
        relation="HOST",
        public_mention_consent=True,
        agreement_reference="Réponse écrite de test",
    )
    TeamMember.objects.create(
        display_name="Personne de test", role="PRESIDENT", publication_consent=True
    )

    # Structural pages (drafts created by bootstrap) go live for the fixtures.
    for slug in (
        "accueil",
        "le-club",
        "bureau",
        "commissions",
        "cim",
        "cellule-innovation",
        "lerm-azimut-cgi",
        "actualites",
        "evenements",
        "projets",
        "partenaires",
        "ressources",
        "contact",
        "mentions-legales",
    ):
        publish(Page.objects.get(slug=slug).specific)

    resources = Page.objects.get(slug="ressources").specific
    resources.items.create(
        title="Règlement", category="GOVERNANCE", document=doc, validated_by_be=True, version="1"
    )
    publish(resources)

    event = Page.objects.get(slug="evenements").add_child(
        instance=EventPage(
            title="Visite de test",
            slug="visite-test",
            event_type="VISIT",
            status="CONFIRMED",
            date_is_confirmed=True,
            has_time=True,
            location="Niamey",
            host_partner=partner,
            start_datetime=timezone.now() + dt.timedelta(days=10),
        )
    )
    publish(event)
    news = Page.objects.get(slug="actualites").add_child(
        instance=NewsPage(
            title="Actualité de test",
            slug="actualite-test",
            category="CLUB",
            summary="Résumé de test",
            related_event=event,
            cover_image=image,
            cover_alt="Vue de test",
            body=json.dumps(
                [
                    {"type": "paragraph", "value": "<p>Texte <b>gras</b>.</p>"},
                    {
                        "type": "image",
                        "value": {
                            "image": image.pk,
                            "alt_text": "Vue",
                            "decorative": False,
                            "caption": "Légende",
                        },
                    },
                    {"type": "callout", "value": {"title": "Note", "text": "Texte"}},
                ]
            ),
        )
    )
    publish(news)
    project = Page.objects.get(slug="projets").add_child(
        instance=ProjectPage(
            title="Projet de test",
            slug="projet-test",
            summary="Résumé",
            domain="DIGITAL",
            status="SELECTED",
            call_edition="Appel de test",
            team_display="Équipe de test",
            team_consent=True,
        )
    )
    publish(project)

    pages = {
        "home": Page.objects.get(slug="accueil"),
        "about": Page.objects.get(slug="le-club"),
        "bureau": Page.objects.get(slug="bureau"),
        "commission-index": Page.objects.get(slug="commissions"),
        "commission": Page.objects.get(slug="cim"),
        "initiative-ci": Page.objects.get(slug="cellule-innovation"),
        "initiative-lerm": Page.objects.get(slug="lerm-azimut-cgi"),
        "news-index": Page.objects.get(slug="actualites"),
        "event-index": Page.objects.get(slug="evenements"),
        "project-index": Page.objects.get(slug="projets"),
        "partners": Page.objects.get(slug="partenaires"),
        "resources": resources,
        "contact": Page.objects.get(slug="contact"),
        "legal": Page.objects.get(slug="mentions-legales"),
        "event": event,
        "news": news,
        "project": project,
    }
    for name, page in pages.items():
        dump(client, f"/api/v2/pages/{page.pk}/", f"page-{name}")
    dump(client, "/api/v2/pages/?type=pages.EventPage&fields=*&order=start_datetime", "list-events")
    dump(client, "/api/v2/pages/?type=pages.NewsPage&fields=*&order=-date", "list-news")
    dump(client, "/api/v2/pages/?type=pages.ProjectPage&fields=*", "list-projects")
    dump(client, "/api/v2/pages/?type=pages.CommissionPage&fields=*", "list-commissions")
    dump(client, "/api/v2/pages/?show_in_menus=true&limit=50", "list-nav")
    dump(client, "/api/v2/team-members/", "list-team-members")
    dump(client, "/api/v2/partners/", "list-partners")
    dump(client, "/api/v2/site-settings/", "site-settings")
