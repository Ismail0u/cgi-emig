import json

import pytest
from django.http import Http404
from django.urls import resolve, reverse
from wagtail.models import Page

from apps.pages.document_access import serve_resource_document
from apps.pages.models import NewsPage

from .conftest import publish
from .helpers import get, make_image


@pytest.mark.django_db
def test_cover_image_is_exposed_as_responsive_webp(site, client):
    news = Page.objects.get(slug="actualites").add_child(
        instance=NewsPage(
            title="N",
            slug="n",
            category="CLUB",
            summary="s",
            cover_image=make_image(),
            cover_alt="Photo de test",
        )
    )
    publish(news)
    cover = get(client, f"/api/v2/pages/{news.pk}/")["cover_image"]
    assert [s["width"] for s in cover["srcset"]] == [480, 960, 1440]
    assert all(s["url"].startswith("http") and s["url"].endswith(".webp") for s in cover["srcset"])
    assert cover["src"] == cover["srcset"][-1]["url"]


@pytest.mark.django_db
def test_image_block_and_rich_text_are_resolved(site, client):
    image = make_image()
    target = Page.objects.get(slug="cim")
    news = Page.objects.get(slug="actualites").add_child(
        instance=NewsPage(
            title="N",
            slug="n2",
            category="CLUB",
            summary="s",
            body=json.dumps(
                [
                    {
                        "type": "paragraph",
                        "value": f'<p><b>Gras</b> <a linktype="page" id="{target.pk}">lien</a></p>',
                    },
                    {
                        "type": "image",
                        "value": {
                            "image": image.pk,
                            "alt_text": "Vue",
                            "decorative": False,
                            "caption": "Légende",
                        },
                    },
                ]
            ),
        )
    )
    publish(news)
    body = get(client, f"/api/v2/pages/{news.pk}/")["body"]
    paragraph = next(b for b in body if b["type"] == "paragraph")["value"]
    assert "<b>Gras</b>" in paragraph
    assert "linktype" not in paragraph
    block = next(b for b in body if b["type"] == "image")["value"]
    assert block["alt_text"] == "Vue" and block["image"]["srcset"][0]["width"] == 480


@pytest.mark.django_db
def test_only_validated_resources_are_exposed_with_absolute_urls(site, client):
    from django.core.files.base import ContentFile
    from wagtail.documents.models import Document

    public_doc = Document.objects.create(
        title="Règlement", file=ContentFile(b"%PDF-1.4", name="reglement.pdf")
    )
    private_doc = Document.objects.create(
        title="Brouillon", file=ContentFile(b"%PDF-1.4", name="brouillon.pdf")
    )
    page = Page.objects.get(slug="ressources").specific
    page.items.create(
        title="Validé",
        category="GOVERNANCE",
        document=public_doc,
        validated_by_be=True,
    )
    page.items.create(
        title="Brouillon",
        category="FORMS",
        document=private_doc,
        validated_by_be=False,
    )
    page = publish(page)
    items = get(client, f"/api/v2/pages/{page.pk}/")["items_public"]
    assert [i["title"] for i in items] == ["Validé"]
    assert items[0]["url"].startswith("http")
    assert "/media/" not in items[0]["url"]

    public_path = reverse(
        "wagtaildocs_serve",
        args=(public_doc.pk, public_doc.filename),
    )
    private_path = reverse(
        "wagtaildocs_serve",
        args=(private_doc.pk, private_doc.filename),
    )
    assert resolve(private_path).func == serve_resource_document
    public_doc.refresh_from_db()
    private_doc.refresh_from_db()
    assert public_doc.collection.name == "Documents publics"
    assert private_doc.collection.name == "Documents en attente de validation"
    assert client.get(public_path).status_code < 400
    with pytest.raises(Http404):
        serve_resource_document(None, private_doc.pk, private_doc.filename)
    assert client.get(private_path).status_code >= 400
