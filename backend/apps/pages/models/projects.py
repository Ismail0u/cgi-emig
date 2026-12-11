"""Projects supported by the Cellule d'Innovation: index page, taxonomies, project page."""

from __future__ import annotations

from django.core.exceptions import ValidationError
from django.db import models
from wagtail.admin.panels import FieldPanel, MultiFieldPanel
from wagtail.api import APIField
from wagtail.fields import StreamField
from wagtail.models import Page

from ..blocks import BodyStreamBlock
from .base import COVER, BasePage, IntroPage


class ProjectIndexPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types = ["pages.ProjectPage"]

    class Meta:
        verbose_name = "Index des projets"


class ProjectStatus(models.TextChoices):
    IDEA = "IDEA", "Idée"
    SELECTED = "SELECTED", "Sélectionné"
    IN_PROGRESS = "IN_PROGRESS", "En cours"
    PROTOTYPE = "PROTOTYPE", "Prototype"
    DONE = "DONE", "Terminé"


class ProjectDomain(models.TextChoices):
    INDUSTRIAL = "INDUSTRIAL", "Génie industriel et procédés de production"
    ELECTROMECH = "ELECTROMECH", "Électromécanique et maintenance"
    RENEWABLE = "RENEWABLE", "Énergies renouvelables"
    AUTOMATION = "AUTOMATION", "Automatisation, électronique et robotique"
    DIGITAL = "DIGITAL", "Numérique"
    OTHER = "OTHER", "Autre solution technique"


SELECTED_OR_LATER = {
    ProjectStatus.SELECTED,
    ProjectStatus.IN_PROGRESS,
    ProjectStatus.PROTOTYPE,
    ProjectStatus.DONE,
}


class ProjectPage(BasePage):
    summary = models.CharField("Résumé", max_length=240)
    problem = models.TextField("Problématique", blank=True)
    objectives = models.TextField("Objectifs", blank=True)
    technologies = models.TextField("Technologies et outils", blank=True)
    results = models.TextField("Résultats et livrables", blank=True)
    status = models.CharField(
        "Statut", max_length=12, choices=ProjectStatus.choices, default=ProjectStatus.IDEA
    )
    domain = models.CharField("Domaine", max_length=12, choices=ProjectDomain.choices)
    call_edition = models.CharField("Édition de l'appel à projets", max_length=60, blank=True)
    team_display = models.CharField("Équipe (noms affichés)", max_length=240, blank=True)
    team_consent = models.BooleanField("Consentement de l'équipe obtenu", default=False)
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
    body = StreamField(BodyStreamBlock(), blank=True)

    parent_page_types = ["pages.ProjectIndexPage"]
    subpage_types: list[str] = []
    content_panels = Page.content_panels + [
        FieldPanel("summary"),
        FieldPanel("problem"),
        FieldPanel("objectives"),
        FieldPanel("technologies"),
        FieldPanel("results"),
        FieldPanel("status"),
        FieldPanel("domain"),
        FieldPanel("call_edition"),
        MultiFieldPanel([FieldPanel("team_display"), FieldPanel("team_consent")], heading="Équipe"),
        MultiFieldPanel(
            [FieldPanel("cover_image"), FieldPanel("cover_alt"), FieldPanel("cover_decorative")],
            heading="Image de couverture",
        ),
        FieldPanel("body"),
    ]
    api_fields = BasePage.api_fields + [
        APIField("summary"),
        APIField("problem"),
        APIField("objectives"),
        APIField("technologies"),
        APIField("results"),
        APIField("status"),
        APIField("domain"),
        APIField("call_edition"),
        APIField("team_public"),
        APIField("cover_image", serializer=COVER),
        APIField("cover_alt"),
        APIField("cover_decorative"),
        APIField("body"),
    ]

    class Meta:
        verbose_name = "Projet"

    @property
    def team_public(self) -> str:
        return self.team_display if self.team_consent else ""

    def clean(self) -> None:
        super().clean()
        errors: dict[str, str] = {}
        if self.status in SELECTED_OR_LATER and not self.call_edition.strip():
            errors["call_edition"] = (
                "Un projet sélectionné doit être rattaché à une édition d'appel."
            )
        if self.team_display.strip() and not self.team_consent:
            errors["team_consent"] = "Cochez le consentement pour afficher les noms de l'équipe."
        if self.cover_image_id and not self.cover_decorative and not self.cover_alt.strip():
            errors["cover_alt"] = "Renseignez un texte alternatif ou cochez « décorative »."
        if errors:
            raise ValidationError(errors)
