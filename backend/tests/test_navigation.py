import pytest
from wagtail.models import Page

from .conftest import publish
from .helpers import get


@pytest.mark.django_db
def test_structural_pages_appear_in_the_navigation_listing(site, client):
    publish(Page.objects.get(slug="le-club").specific)
    items = get(client, "/api/v2/pages/?show_in_menus=true&limit=50")["items"]
    assert [i["title"] for i in items] == ["Le Club"]
    assert items[0]["meta"]["html_url"].endswith("/le-club/")


@pytest.mark.django_db
def test_cms_page_urls_redirect_to_the_frontend(site, client):
    publish(Page.objects.get(slug="le-club").specific)
    response = client.get("/le-club/")
    assert response.status_code == 302
    assert response["Location"] == "http://localhost:3000/le-club/"
