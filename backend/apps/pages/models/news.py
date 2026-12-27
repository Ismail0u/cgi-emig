"""News: index page and article page."""

from __future__ import annotations

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from wagtail.admin.panels import FieldPanel, MultiFieldPanel
from wagtail.api import APIField
from wagtail.fields import StreamField
from wagtail.models import Page

from ..blocks import BodyStreamBlock
from .base import COVER, BasePage, IntroPage


class NewsIndexPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types = ["pages.NewsPage"]

    class Meta:
        verbose_name = "Index des actualités"


class NewsCategory(models.TextChoices):
    CLUB = "CLUB", "Vie du club"
    ACTIVITY = "ACTIVITY", "Activités et comptes rendus"
    PARTNERSHIP = "PARTNERSHIP", "Partenariats"
    INNOVATION = "INNOVATION", "Innovation"


class NewsPage(BasePage):
    date = models.DateField("Date", default=timezone.localdate)
    category = models.CharField("Catégorie", max_length=12, choices=NewsCategory.choices)
    summary = models.CharField("Résumé", max_length=200)
    featured = models.BooleanField("Actualité importante", default=False)
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image de couverture",
    )
    cover_alt = models.CharField("Texte alternatif de l'image", max_length=200, blank=True)
    cover_decorative = models.BooleanField("Image décorative", default=False)
    related_event = models.ForeignKey(
        "pages.EventPage",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Événement concerné",
    )
    body = StreamField(BodyStreamBlock(), blank=True)

    parent_page_types = ["pages.NewsIndexPage"]
    subpage_types: list[str] = []
    content_panels = Page.content_panels + [
        FieldPanel("date"),
        FieldPanel("category"),
        FieldPanel("summary"),
        FieldPanel("featured"),
        MultiFieldPanel(
            [FieldPanel("cover_image"), FieldPanel("cover_alt"), FieldPanel("cover_decorative")],
            heading="Image de couverture",
        ),
        FieldPanel("related_event"),
        FieldPanel("body"),
    ]
    api_fields = BasePage.api_fields + [
        APIField("date"),
        APIField("category"),
        APIField("summary"),
        APIField("featured"),
        APIField("cover_image", serializer=COVER),
        APIField("cover_alt"),
        APIField("cover_decorative"),
        APIField("related_event_public"),
        APIField("body"),
    ]

    class Meta:
        verbose_name = "Actualité"
        ordering = ["-date"]

    @property
    def related_event_public(self) -> dict | None:
        event = self.related_event
        if event is None or not event.live:
            return None
        return {"title": event.title, "html_path": event.specific.html_path}

    def clean(self) -> None:
        super().clean()
        if self.cover_image_id and not self.cover_decorative and not self.cover_alt.strip():
            raise ValidationError(
                {"cover_alt": "Renseignez un texte alternatif ou cochez « décorative »."}
            )
