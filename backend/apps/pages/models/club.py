"""Home page and the club's own pages: about, bureau, commissions."""

from __future__ import annotations

from django.core.exceptions import ValidationError
from django.db import models
from wagtail.admin.panels import FieldPanel
from wagtail.api import APIField
from wagtail.fields import RichTextField, StreamField
from wagtail.models import Page

from apps.core.richtext import RichTextAPIField

from ..blocks import BodyStreamBlock
from .base import COVER, BasePage, IntroPage


class HomePage(BasePage):
    tagline = models.CharField("Accroche", max_length=160, blank=True)
    intro = models.TextField("Introduction", max_length=500, blank=True)
    hero_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image principale",
    )
    hero_image_consent = models.BooleanField(
        "Consentement de publication de l’image obtenu",
        default=False,
        help_text="Obligatoire si l’image montre une personne identifiable.",
    )
    hero_image_alt = models.CharField("Texte alternatif de l’image", max_length=200, blank=True)

    max_count = 1
    parent_page_types = ["wagtailcore.Page"]
    content_panels = Page.content_panels + [
        FieldPanel("tagline"),
        FieldPanel("intro"),
        FieldPanel("hero_image"),
        FieldPanel("hero_image_consent"),
        FieldPanel("hero_image_alt"),
    ]
    api_fields = BasePage.api_fields + [
        APIField("tagline"),
        APIField("intro"),
        APIField("hero_image", serializer=COVER),
        APIField("hero_image_alt"),
    ]

    class Meta:
        verbose_name = "Accueil"

    def clean(self) -> None:
        super().clean()
        if self.hero_image_id and not self.hero_image_consent:
            raise ValidationError(
                {"hero_image_consent": "Confirmez le consentement avant de publier cette image."}
            )
        if self.hero_image_id and not self.hero_image_alt.strip():
            raise ValidationError({"hero_image_alt": "Décrivez l’image dans un texte alternatif."})


class AboutPage(BasePage):
    body = StreamField(BodyStreamBlock(), blank=True)

    max_count = 1
    parent_page_types = ["pages.HomePage"]
    subpage_types = ["pages.BureauPage", "pages.CommissionIndexPage"]
    content_panels = Page.content_panels + [FieldPanel("body")]
    api_fields = BasePage.api_fields + [APIField("body")]

    class Meta:
        verbose_name = "Le Club"


class BureauPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.AboutPage"]
    subpage_types: list[str] = []

    class Meta:
        verbose_name = "Bureau exécutif"


class CommissionIndexPage(IntroPage):
    max_count = 1
    parent_page_types = ["pages.AboutPage"]
    subpage_types = ["pages.CommissionPage"]

    class Meta:
        verbose_name = "Index des commissions"


class Commission(models.TextChoices):
    CIM = "CIM", "Commission Information et Mobilisation"
    CO = "CO", "Commission Organisation"
    CG = "CG", "Commission Gestion"


# Règlement intérieur, art. 17 : rattachement de chaque commission à un secrétaire.
COMMISSION_ATTACHMENT = {
    Commission.CIM: "SCI/RE",
    Commission.CO: "SCO",
    Commission.CG: "TG",
}


class CommissionPage(BasePage):
    acronym = models.CharField("Sigle", max_length=3, choices=Commission.choices)
    mission = RichTextField("Mission", features=["bold", "italic", "link", "ol", "ul"], blank=True)

    parent_page_types = ["pages.CommissionIndexPage"]
    subpage_types: list[str] = []
    content_panels = Page.content_panels + [FieldPanel("acronym"), FieldPanel("mission")]
    api_fields = BasePage.api_fields + [
        APIField("acronym"),
        APIField("full_name"),
        APIField("attached_to"),
        APIField("mission", serializer=RichTextAPIField()),
    ]

    class Meta:
        verbose_name = "Commission"

    @property
    def full_name(self) -> str:
        return Commission(self.acronym).label if self.acronym else ""

    @property
    def attached_to(self) -> str:
        return COMMISSION_ATTACHMENT.get(self.acronym, "")

    def clean(self) -> None:
        super().clean()
        others = CommissionPage.objects.filter(acronym=self.acronym)
        if self.pk:
            others = others.exclude(pk=self.pk)
        if others.exists():
            raise ValidationError({"acronym": "Une page existe déjà pour cette commission."})
