import json

import pytest
from wagtail.models import Page

from apps.core.models import Partner, TeamMember
from apps.pages.models import EventPage

from .conftest import publish


def get(client, url):
    response = client.get(url)
    assert response.status_code == 200, response.content
    return json.loads(response.content)


@pytest.mark.django_db
def test_draft_pages_are_not_exposed(site, client):
    assert get(client, "/api/v2/pages/")["meta"]["total_count"] == 0


@pytest.mark.django_db
def test_published_commission_is_exposed_with_explicit_fields(site, client):
    page = publish(Page.objects.get(slug="cim").specific)
    data = get(client, f"/api/v2/pages/{page.pk}/")
    assert data["acronym"] == "CIM"
    assert data["attached_to"] == "SCI/RE"
    assert data["full_name"] == "Commission Information et Mobilisation"
    for internal in ("owner", "latest_revision_created_at", "path", "depth", "content_type"):
        assert internal not in data


@pytest.mark.django_db
def test_api_is_read_only(site, client):
    for method in ("post", "put", "patch", "delete"):
        response = getattr(client, method)("/api/v2/pages/", data={})
        assert response.status_code in (403, 405), method


@pytest.mark.django_db
def test_team_endpoint_lists_only_consented_members(site, client):
    TeamMember.objects.create(display_name="Visible", role="PRESIDENT", publication_consent=True)
    TeamMember.objects.create(display_name="Hidden", role="SG", publication_consent=False)
    items = get(client, "/api/v2/team-members/")["items"]
    assert [i["display_name"] for i in items] == ["Visible"]
    assert "publication_consent" not in items[0]


@pytest.mark.django_db
def test_partners_endpoint_lists_only_consented_partners(site, client):
    Partner.objects.create(
        name="Public",
        relation="SUPPORT",
        public_mention_consent=True,
        agreement_reference="Lettre du 02/12/2026",
    )
    Partner.objects.create(name="Private", relation="HOST")
    names = [i["name"] for i in get(client, "/api/v2/partners/")["items"]]
    assert names == ["Public"]


@pytest.mark.django_db
def test_event_host_not_leaked_before_confirmation(site, client):
    import datetime as dt

    from django.utils import timezone

    partner = Partner.objects.create(name="NIGELEC", relation="HOST")
    index = Page.objects.get(slug="evenements")
    event = index.add_child(
        instance=EventPage(
            title="Visite NIGELEC",
            slug="nigelec",
            event_type="VISIT",
            host_partner=partner,
            start_datetime=timezone.now() + dt.timedelta(days=30),
        )
    )
    publish(event)
    data = get(client, f"/api/v2/pages/{event.pk}/")
    assert data["status"] == "PROPOSED"
    assert data["has_time"] is False
    assert data["host_partner_public"] is None
    assert "host_partner" not in data


@pytest.mark.django_db
def test_site_settings_endpoint_exposes_allow_list_only(site, client):
    data = get(client, "/api/v2/site-settings/")
    assert data["email"] == "club.industriel.emig@gmail.com"
    assert set(data) == {
        "club_name",
        "motto",
        "email",
        "phone_primary",
        "phone_secondary",
        "postal_box",
        "street_address",
        "facebook_url",
        "instagram_url",
        "linkedin_url",
        "tiktok_url",
        "youtube_url",
        "current_exercice",
        "default_og_image",
    }


@pytest.mark.django_db
def test_admin_requires_login(site, client):
    assert client.get("/admin/").status_code == 302
