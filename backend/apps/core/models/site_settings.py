"""Club identity and official contact details (single source for the whole site)."""

from django.db import models
from wagtail.admin.panels import FieldPanel, MultiFieldPanel
from wagtail.contrib.settings.models import BaseSiteSetting, register_setting

from .validators import EXERCICE_VALIDATOR


@register_setting(icon="cog")
class SiteSettings(BaseSiteSetting):
    """Club identity and official contact details (single source for the whole site)."""

    club_name = models.CharField("Nom du club", max_length=120, default="Club Génie Industriel")
    motto = models.CharField("Devise", max_length=120, blank=True)
    email = models.EmailField("E-mail officiel", blank=True)
    phone_primary = models.CharField("Téléphone principal", max_length=30, blank=True)
    phone_secondary = models.CharField("Téléphone secondaire", max_length=30, blank=True)
    postal_box = models.CharField("Boîte postale", max_length=60, blank=True)
    street_address = models.CharField("Adresse", max_length=200, blank=True)
    current_exercice = models.CharField(
        "Exercice en cours",
        max_length=9,
        default="2026-2027",
        validators=[EXERCICE_VALIDATOR],
        help_text="Détermine le bureau affiché sur la page Bureau exécutif.",
    )
    default_og_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image de partage par défaut",
    )

    panels = [
        MultiFieldPanel(
            [FieldPanel("club_name"), FieldPanel("motto"), FieldPanel("current_exercice")],
            heading="Identité",
        ),
        MultiFieldPanel(
            [
                FieldPanel("email"),
                FieldPanel("phone_primary"),
                FieldPanel("phone_secondary"),
                FieldPanel("postal_box"),
                FieldPanel("street_address"),
            ],
            heading="Coordonnées officielles",
        ),
        FieldPanel("default_og_image"),
    ]

    class Meta:
        verbose_name = "Réglages du site"

    def as_public_dict(self) -> dict:
        """Explicit allow-list of what the public API exposes."""
        default_og = None
        if self.default_og_image_id:
            rendition = self.default_og_image.get_rendition("fill-1200x630|format-webp")
            default_og = {
                "url": rendition.url,
                "width": rendition.width,
                "height": rendition.height,
            }
        return {
            "club_name": self.club_name,
            "motto": self.motto,
            "email": self.email,
            "phone_primary": self.phone_primary,
            "phone_secondary": self.phone_secondary,
            "postal_box": self.postal_box,
            "street_address": self.street_address,
            "current_exercice": self.current_exercice,
            "default_og_image": default_og,
        }
