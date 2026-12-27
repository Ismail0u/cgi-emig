"""Initiative pages: the Cellule d'Innovation (CI-CGI) and the LERM AZIMUT-CGI."""

from __future__ import annotations

from django.core.exceptions import ValidationError
from django.db import models
from wagtail.admin.panels import FieldPanel
from wagtail.api import APIField
from wagtail.fields import StreamField
from wagtail.models import Page

from ..blocks import InitiativeStreamBlock
from .base import BasePage


class InitiativeKey(models.TextChoices):
    CI_CGI = "CI_CGI", "Cellule d'Innovation (CI-CGI)"
    LERM = "LERM", "LERM AZIMUT-CGI"


class InitiativePage(BasePage):
    key = models.CharField("Initiative", max_length=8, choices=InitiativeKey.choices)
    official_name = models.CharField("Nom officiel", max_length=220)
    tagline = models.CharField("Devise de l'initiative", max_length=120, blank=True)
    mission = models.TextField("Mission", max_length=800, blank=True)
    body = StreamField(InitiativeStreamBlock(), blank=True)

    max_count = 2
    parent_page_types = ["pages.HomePage"]
    subpage_types: list[str] = []
    content_panels = Page.content_panels + [
        FieldPanel("key"),
        FieldPanel("official_name"),
        FieldPanel("tagline"),
        FieldPanel("mission"),
        FieldPanel("body"),
    ]
    api_fields = BasePage.api_fields + [
        APIField("key"),
        APIField("official_name"),
        APIField("tagline"),
        APIField("mission"),
        APIField("body"),
    ]

    class Meta:
        verbose_name = "Initiative"

    def clean(self) -> None:
        super().clean()
        others = InitiativePage.objects.filter(key=self.key)
        if self.pk:
            others = others.exclude(pk=self.pk)
        if others.exists():
            raise ValidationError({"key": "Une page existe déjà pour cette initiative."})
