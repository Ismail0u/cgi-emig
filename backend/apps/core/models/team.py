"""Team members shown on the public site (only with explicit consent)."""

from django.core.exceptions import ValidationError
from django.db import models
from wagtail.admin.panels import FieldPanel
from wagtail.api import APIField
from wagtail.images.api.fields import ImageRenditionField
from wagtail.snippets.models import register_snippet

from .validators import EXERCICE_VALIDATOR


class TeamRole(models.TextChoices):
    PRESIDENT = "PRESIDENT", "Président(e)"
    SG = "SG", "Secrétaire Général"
    SCI_RE = "SCI_RE", "Secrétaire chargé(e) de l'Information et des Relations Extérieures"
    SCO = "SCO", "Secrétaire chargé(e) de l'Organisation"
    TG = "TG", "Trésorier Général"
    CC = "CC", "Membre de l'organe de contrôle des comptes"


MAX_PER_ROLE = {TeamRole.CC: 2}


@register_snippet
class TeamMember(models.Model):
    """A person shown on the public site. Published only with explicit consent."""

    display_name = models.CharField("Nom affiché", max_length=120)
    role = models.CharField("Fonction", max_length=12, choices=TeamRole.choices)
    exercice = models.CharField(
        "Exercice", max_length=9, default="2026-2027", validators=[EXERCICE_VALIDATOR]
    )
    photo = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Photo",
    )
    display_order = models.PositiveSmallIntegerField("Ordre d'affichage", default=0)
    active = models.BooleanField("Afficher publiquement", default=True)
    publication_consent = models.BooleanField(
        "Consentement de publication obtenu",
        default=False,
        help_text=(
            "Cochez uniquement si la personne a accepté la publication de son nom et de sa photo."
        ),
    )

    panels = [
        FieldPanel("display_name"),
        FieldPanel("role"),
        FieldPanel("exercice"),
        FieldPanel("photo"),
        FieldPanel("display_order"),
        FieldPanel("active"),
        FieldPanel("publication_consent"),
    ]
    api_fields = [
        APIField("display_name"),
        APIField("role"),
        APIField("role_label"),
        APIField("exercice"),
        APIField("display_order"),
        APIField("active"),
        APIField("photo", serializer=ImageRenditionField("fill-480x480|format-webp")),
    ]

    class Meta:
        ordering = ["-exercice", "display_order", "display_name"]
        verbose_name = "Membre du bureau ou du contrôle"
        verbose_name_plural = "Membres du bureau ou du contrôle"

    def __str__(self) -> str:
        return f"{self.display_name} ({self.get_role_display()}, {self.exercice})"

    @property
    def role_label(self) -> str:
        return self.get_role_display()

    def clean(self) -> None:
        super().clean()
        limit = MAX_PER_ROLE.get(self.role, 1)
        same = TeamMember.objects.filter(role=self.role, exercice=self.exercice)
        if self.pk:
            same = same.exclude(pk=self.pk)
        if same.count() >= limit:
            raise ValidationError(
                f"La fonction « {self.get_role_display()} » est déjà attribuée "
                f"pour l'exercice {self.exercice}."
            )
