"""Events: index page, types, statuses and the event page with its editorial rules."""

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


class EventIndexPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types = ["pages.EventPage"]

    class Meta:
        verbose_name = "Index des événements"


class EventType(models.TextChoices):
    VISIT = "VISIT", "Visite technique"
    TRAINING = "TRAINING", "Formation"
    CONFERENCE = "CONFERENCE", "Conférence"
    CALL = "CALL", "Appel à projets"
    CHALLENGE = "CHALLENGE", "Challenge ou Journée du Génie Industriel"
    OTHER = "OTHER", "Autre"


class EventStatus(models.TextChoices):
    PROPOSED = "PROPOSED", "Date souhaitée (non confirmée)"
    CONFIRMED = "CONFIRMED", "Confirmé"
    DONE = "DONE", "Réalisé"
    CANCELLED = "CANCELLED", "Annulé"
    POSTPONED = "POSTPONED", "Reporté"


PUBLIC_HOST_STATUSES = {EventStatus.CONFIRMED, EventStatus.DONE}


class EventPage(BasePage):
    event_type = models.CharField("Type", max_length=12, choices=EventType.choices)
    status = models.CharField(
        "Statut",
        max_length=10,
        choices=EventStatus.choices,
        default=EventStatus.PROPOSED,
        help_text="Ne passez à « Confirmé » qu'après réponse écrite de la structure.",
    )
    start_datetime = models.DateTimeField("Début")
    end_datetime = models.DateTimeField("Fin", null=True, blank=True)
    date_is_confirmed = models.BooleanField("Date confirmée", default=False)
    has_time = models.BooleanField(
        "Heure connue",
        default=False,
        help_text="Décochez tant que l'heure n'est pas fixée : seule la date sera affichée.",
    )
    location = models.CharField("Lieu", max_length=200, blank=True)
    capacity = models.PositiveSmallIntegerField("Nombre de places", null=True, blank=True)
    registration_url = models.URLField("Lien d'inscription", blank=True)
    summary = models.CharField("Résumé", max_length=200, blank=True)
    host_partner = models.ForeignKey(
        "core.Partner",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Structure hôte",
        help_text="Affichée publiquement seulement lorsque l'événement est confirmé ou réalisé.",
    )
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

    parent_page_types = ["pages.EventIndexPage"]
    subpage_types: list[str] = []
    content_panels = Page.content_panels + [
        MultiFieldPanel(
            [FieldPanel("event_type"), FieldPanel("status"), FieldPanel("date_is_confirmed")],
            heading="Nature et statut",
        ),
        MultiFieldPanel(
            [
                FieldPanel("start_datetime"),
                FieldPanel("has_time"),
                FieldPanel("end_datetime"),
                FieldPanel("location"),
                FieldPanel("capacity"),
                FieldPanel("registration_url"),
            ],
            heading="Date et lieu",
        ),
        FieldPanel("host_partner"),
        MultiFieldPanel(
            [FieldPanel("cover_image"), FieldPanel("cover_alt"), FieldPanel("cover_decorative")],
            heading="Image de couverture",
        ),
        FieldPanel("summary"),
        FieldPanel("body"),
    ]
    api_fields = BasePage.api_fields + [
        APIField("event_type"),
        APIField("status"),
        APIField("start_datetime"),
        APIField("end_datetime"),
        APIField("date_is_confirmed"),
        APIField("has_time"),
        APIField("location"),
        APIField("capacity"),
        APIField("registration_url"),
        APIField("summary"),
        APIField("host_partner_public"),
        APIField("cover_image", serializer=COVER),
        APIField("cover_alt"),
        APIField("cover_decorative"),
        APIField("body"),
    ]

    class Meta:
        verbose_name = "Événement"
        ordering = ["start_datetime"]

    @property
    def host_partner_public(self) -> dict | None:
        if self.host_partner_id and self.status in PUBLIC_HOST_STATUSES:
            return {"id": self.host_partner_id, "name": self.host_partner.name}
        return None

    def clean(self) -> None:
        super().clean()
        errors: dict[str, str] = {}
        if self.end_datetime and self.start_datetime and self.end_datetime < self.start_datetime:
            errors["end_datetime"] = "La fin ne peut pas précéder le début."
        if self.status == EventStatus.CONFIRMED:
            if not self.date_is_confirmed:
                errors["date_is_confirmed"] = "Un événement confirmé doit avoir une date confirmée."
            if not self.location.strip():
                errors["location"] = "Indiquez le lieu d'un événement confirmé."
        if (
            self.status == EventStatus.DONE
            and self.start_datetime
            and self.start_datetime > timezone.now()
        ):
            errors["status"] = "Un événement à venir ne peut pas être marqué « Réalisé »."
        if self.cover_image_id and not self.cover_decorative and not self.cover_alt.strip():
            errors["cover_alt"] = "Renseignez un texte alternatif ou cochez « décorative »."
        if errors:
            raise ValidationError(errors)
