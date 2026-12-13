import datetime as dt

import pytest
from django.core.exceptions import ValidationError
from django.utils import timezone

from apps.core.models import Partner, TeamMember
from apps.pages.models import (
    CommissionPage,
    EventPage,
    HomePage,
    InitiativePage,
    NewsPage,
    ProjectPage,
)

NOW = timezone.now()


def event(**kwargs):
    base = dict(
        title="Visite", slug="v", event_type="VISIT", start_datetime=NOW + dt.timedelta(days=5)
    )
    return EventPage(**{**base, **kwargs})


def test_event_end_cannot_precede_start():
    with pytest.raises(ValidationError) as exc:
        event(end_datetime=NOW).clean()
    assert "end_datetime" in exc.value.message_dict


def test_confirmed_event_requires_confirmed_date_and_location():
    with pytest.raises(ValidationError) as exc:
        event(status="CONFIRMED").clean()
    assert {"date_is_confirmed", "location"} <= set(exc.value.message_dict)
    event(status="CONFIRMED", date_is_confirmed=True, location="ANMC, Niamey").clean()


def test_future_event_cannot_be_marked_done():
    with pytest.raises(ValidationError) as exc:
        event(status="DONE").clean()
    assert "status" in exc.value.message_dict


def test_proposed_event_is_valid_without_location():
    event().clean()


@pytest.mark.django_db
def test_host_partner_hidden_until_confirmed():
    partner = Partner.objects.create(name="ANMC", relation="HOST")
    proposed = event(host_partner=partner)
    assert proposed.host_partner_public is None
    confirmed = event(host_partner=partner, status="CONFIRMED")
    assert confirmed.host_partner_public == {"id": partner.pk, "name": "ANMC"}


@pytest.mark.django_db
def test_news_cover_requires_alt_text():
    page = NewsPage(title="N", slug="n", category="CLUB", summary="s", cover_image_id=1)
    with pytest.raises(ValidationError):
        page.clean()
    NewsPage(
        title="N",
        slug="n",
        category="CLUB",
        summary="s",
        cover_image_id=1,
        cover_alt="Photo de l'AG",
    ).clean()


def test_homepage_image_requires_publication_consent():
    page = HomePage(title="Accueil", slug="accueil", hero_image_id=1)
    with pytest.raises(ValidationError) as exc:
        page.clean()
    assert "hero_image_consent" in exc.value.message_dict
    page.hero_image_consent = True
    with pytest.raises(ValidationError) as exc:
        page.clean()
    assert "hero_image_alt" in exc.value.message_dict
    page.hero_image_alt = "Un atelier avec un centre d’usinage."
    page.clean()
    NewsPage(
        title="N", slug="n", category="CLUB", summary="s", cover_image_id=1, cover_decorative=True
    ).clean()


@pytest.mark.django_db
def test_selected_project_needs_call_edition():
    with pytest.raises(ValidationError) as exc:
        ProjectPage(title="P", slug="p", summary="s", domain="DIGITAL", status="SELECTED").clean()
    assert "call_edition" in exc.value.message_dict


@pytest.mark.django_db
def test_team_names_need_consent_and_stay_hidden_without_it():
    page = ProjectPage(title="P", slug="p", summary="s", domain="DIGITAL", team_display="A, B")
    with pytest.raises(ValidationError):
        page.clean()
    assert page.team_public == ""
    page.team_consent = True
    page.clean()
    assert page.team_public == "A, B"


@pytest.mark.django_db
def test_partner_consent_requires_agreement_reference_and_https():
    with pytest.raises(ValidationError):
        Partner(name="X", relation="SUPPORT", public_mention_consent=True).full_clean()
    with pytest.raises(ValidationError):
        Partner(name="X", relation="SUPPORT", website="http://x.org").full_clean()
    Partner(
        name="X",
        relation="SUPPORT",
        public_mention_consent=True,
        agreement_reference="Lettre du 02/12/2026",
        website="https://x.org",
    ).full_clean()


@pytest.mark.django_db
def test_team_role_uniqueness_per_exercice_but_two_controllers_allowed():
    TeamMember.objects.create(display_name="A", role="PRESIDENT")
    with pytest.raises(ValidationError):
        TeamMember(display_name="B", role="PRESIDENT").full_clean()
    TeamMember.objects.create(display_name="C1", role="CC")
    TeamMember(display_name="C2", role="CC").full_clean()
    TeamMember.objects.create(display_name="C2", role="CC")
    with pytest.raises(ValidationError):
        TeamMember(display_name="C3", role="CC").full_clean()
    TeamMember(display_name="Next", role="PRESIDENT", exercice="2027-2028").full_clean()


@pytest.mark.django_db
def test_exercice_format_is_validated():
    with pytest.raises(ValidationError):
        TeamMember(display_name="A", role="SG", exercice="2026").full_clean()


@pytest.mark.django_db
def test_commission_and_initiative_unique(site):
    with pytest.raises(ValidationError):
        CommissionPage(title="Doublon", slug="dup", acronym="CIM").clean()
    with pytest.raises(ValidationError):
        InitiativePage(title="Doublon", slug="dup", key="LERM", official_name="x").clean()
