"""Partners, resources, contact and legal pages."""

from __future__ import annotations

from django.db import models
from modelcluster.fields import ParentalKey
from wagtail.admin.panels import FieldPanel, InlinePanel
from wagtail.api import APIField
from wagtail.fields import StreamField
from wagtail.models import Orderable, Page

from ..blocks import BodyStreamBlock
from ..document_access import PUBLIC_DOCUMENT_COLLECTION, public_document_url
from .base import BasePage, IntroPage


class PartnersPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types: list[str] = []

    class Meta:
        verbose_name = "Partenaires"


class ResourceCategory(models.TextChoices):
    GOVERNANCE = "GOVERNANCE", "Gouvernance"
    FORMS = "FORMS", "Formulaires"
    PRESENTATION = "PRESENTATION", "Présentation"
    COMMUNICATION = "COMMUNICATION", "Communication"


class ResourcesPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types: list[str] = []
    content_panels = IntroPage.content_panels + [
        InlinePanel("items", label="Document", heading="Documents"),
    ]
    api_fields = IntroPage.api_fields + [APIField("items_public")]

    class Meta:
        verbose_name = "Ressources"

    @property
    def items_public(self) -> list[dict]:
        """Only documents explicitly validated by the Bureau exécutif are exposed."""
        return [
            {
                "title": item.title,
                "category": item.category,
                "version": item.version,
                "published_date": item.published_date.isoformat() if item.published_date else None,
                "url": public_document_url(item.document),
            }
            for item in self.items.select_related("document")
            if item.validated_by_be
            and item.document_id
            and item.document.collection.name == PUBLIC_DOCUMENT_COLLECTION
        ]


class ResourceItem(Orderable):
    page = ParentalKey(ResourcesPage, on_delete=models.CASCADE, related_name="items")
    title = models.CharField("Titre", max_length=160)
    category = models.CharField("Catégorie", max_length=14, choices=ResourceCategory.choices)
    version = models.CharField("Version", max_length=40, blank=True)
    document = models.ForeignKey(
        "wagtaildocs.Document",
        on_delete=models.PROTECT,
        related_name="+",
        verbose_name="Fichier",
    )
    published_date = models.DateField("Date du document", null=True, blank=True)
    validated_by_be = models.BooleanField(
        "Validé par le Bureau exécutif",
        default=False,
        help_text="Un document non validé n'apparaît pas sur le site.",
    )

    panels = [
        FieldPanel("title"),
        FieldPanel("category"),
        FieldPanel("version"),
        FieldPanel("document"),
        FieldPanel("published_date"),
        FieldPanel("validated_by_be"),
    ]

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.document_id:
            from ..document_access import sync_document_collection

            sync_document_collection(self.document)


class ContactPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types: list[str] = []

    class Meta:
        verbose_name = "Contact"


class LegalPage(BasePage):
    body = StreamField(BodyStreamBlock(), blank=True)
    last_updated = models.DateField("Dernière mise à jour", null=True, blank=True)

    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types: list[str] = []
    content_panels = Page.content_panels + [FieldPanel("last_updated"), FieldPanel("body")]
    api_fields = BasePage.api_fields + [APIField("last_updated"), APIField("body")]

    class Meta:
        verbose_name = "Mentions légales"
