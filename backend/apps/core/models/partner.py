"""Partners: relationships proven by an agreement."""

from django.core.exceptions import ValidationError
from django.core.validators import URLValidator
from django.db import models
from wagtail.admin.panels import FieldPanel
from wagtail.api import APIField
from wagtail.images.api.fields import ImageRenditionField
from wagtail.snippets.models import register_snippet


class PartnerRelation(models.TextChoices):
    CONVENTION = "CONVENTION", "Partenaire (convention ou lettre d'engagement)"
    SUPPORT = "SUPPORT", "Soutien (don, prêt, mise à disposition)"
    HOST = "HOST", "Structure ayant accueilli une activité"


https_validator = URLValidator(schemes=["https"])


@register_snippet
class Partner(models.Model):
    """A relationship proven by an agreement. Prospects stay in the private registry."""

    name = models.CharField("Nom", max_length=160)
    logo = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Logo",
    )
    relation = models.CharField(
        "Nature de la relation", max_length=12, choices=PartnerRelation.choices
    )
    agreement_reference = models.CharField(
        "Référence de l'accord",
        max_length=200,
        blank=True,
        help_text="Ex. : convention du 12/03/2027, réponse écrite du 02/12/2026.",
    )
    public_mention_consent = models.BooleanField(
        "Accord de mention publique obtenu",
        default=False,
        help_text="Le partenaire a accepté d'être cité (et d'afficher son logo) sur le site.",
    )
    website = models.URLField("Site web", blank=True, validators=[https_validator])
    description = models.CharField("Description courte", max_length=240, blank=True)
    active = models.BooleanField("Afficher publiquement", default=True)
    display_order = models.PositiveSmallIntegerField("Ordre d'affichage", default=0)

    panels = [
        FieldPanel("name"),
        FieldPanel("logo"),
        FieldPanel("relation"),
        FieldPanel("agreement_reference"),
        FieldPanel("public_mention_consent"),
        FieldPanel("website"),
        FieldPanel("description"),
        FieldPanel("active"),
        FieldPanel("display_order"),
    ]
    api_fields = [
        APIField("name"),
        APIField("relation"),
        APIField("website"),
        APIField("description"),
        APIField("active"),
        APIField("display_order"),
        APIField("logo", serializer=ImageRenditionField("max-320x160|format-webp")),
    ]

    class Meta:
        ordering = ["display_order", "name"]
        verbose_name = "Partenaire"
        verbose_name_plural = "Partenaires"

    def __str__(self) -> str:
        return self.name

    def clean(self) -> None:
        super().clean()
        if self.public_mention_consent and not self.agreement_reference.strip():
            raise ValidationError(
                {"agreement_reference": "Indiquez la référence de l'accord avant de publier."}
            )
