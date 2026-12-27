import pytest
from django.test import override_settings
from wagtail.models import Page

from apps.pages.models import CommissionPage

from .helpers import get


# ------------------------------------------------------------------ preview
def preview_url(page, **overrides):
    token = page.create_page_preview().token
    params = {"content_type": page.get_content_type_str(), "token": token, **overrides}
    return "/api/v2/page-preview/?" + "&".join(f"{k}={v}" for k, v in params.items())


@pytest.mark.django_db
def test_preview_serves_unsaved_draft_changes(site, client):
    page = Page.objects.get(slug="cim").specific
    page.mission = "<p>Texte non enregistré</p>"
    data = get(client, preview_url(page))
    assert data["acronym"] == "CIM"
    assert "non enregistré" in data["mission"]
    assert "non enregistré" not in CommissionPage.objects.get(pk=page.pk).mission


@pytest.mark.django_db
def test_preview_rejects_bad_tokens(site, client):
    page = Page.objects.get(slug="cim").specific
    url = preview_url(page)
    get(client, url.replace("token=", "token=x"), expected=404)
    get(client, "/api/v2/page-preview/", expected=404)
    get(client, preview_url(page, content_type="pages.newspage"), expected=404)
    get(client, preview_url(page, content_type="nope.nothing"), expected=404)
    with override_settings(PREVIEW_MAX_AGE_SECONDS=-1):
        get(client, url, expected=404)


@pytest.mark.django_db
def test_preview_url_points_to_the_frontend(site, rf):
    page = Page.objects.get(slug="cim").specific
    token = page.create_page_preview().token
    url = page.get_preview_url(rf.get("/"), token)
    assert url.startswith("http://localhost:3000/api/preview?content_type=pages.commissionpage")
