"""Shared page foundations: SEO fields (BasePage) and the common intro field (IntroPage)."""

from __future__ import annotations

from django.db import models
from wagtail.admin.panels import FieldPanel
from wagtail.api import APIField
from wagtail.images.api.fields import ImageRenditionField
from wagtail.models import Page
from wagtail_headless_preview.models import HeadlessMixin

from apps.core.images import ResponsiveImageField

COVER = ResponsiveImageField()


class BasePage(HeadlessMixin, Page):
    """Abstract parent: SEO fields shared by every page."""

    og_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image de partage",
    )
    noindex = models.BooleanField("Ne pas référencer", default=False)

    promote_panels = Page.promote_panels + [FieldPanel("og_image"), FieldPanel("noindex")]
    api_fields = [
        APIField("html_path"),
        APIField("seo_title"),
        APIField("search_description"),
        APIField("noindex"),
        APIField("og_image", serializer=ImageRenditionField("fill-1200x630|format-webp")),
    ]

    class Meta:
        abstract = True

    @property
    def html_path(self) -> str:
        """Public path relative to the site root, without slashes (home is the empty string)."""
        from apps.core.revalidation import page_path

        return page_path(self)


class IntroPage(BasePage):
    """Abstract parent for pages made of an introduction (index pages and simple pages)."""

    intro = models.TextField("Introduction", max_length=500, blank=True)

    content_panels = Page.content_panels + [FieldPanel("intro")]
    api_fields = BasePage.api_fields + [APIField("intro")]

    class Meta:
        abstract = True
