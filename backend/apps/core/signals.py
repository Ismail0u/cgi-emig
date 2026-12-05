from django.db.models.signals import post_delete, post_save
from wagtail.signals import page_published, page_unpublished

from .models import Partner, SiteSettings, TeamMember
from .revalidation import notify, tags_for_page


def _page_changed(sender, instance, **kwargs):
    notify(tags_for_page(instance))


def _page_deleted(sender, instance, **kwargs):
    from apps.pages.models import BasePage

    if isinstance(instance, BasePage) and instance.live:
        notify(tags_for_page(instance))


def _snippet_changed(tag):
    def handler(sender, **kwargs):
        notify([tag])

    return handler


def connect() -> None:
    page_published.connect(_page_changed, dispatch_uid="cgi.page_published")
    page_unpublished.connect(_page_changed, dispatch_uid="cgi.page_unpublished")
    post_delete.connect(_page_deleted, dispatch_uid="cgi.page_deleted")
    for model, tag in (
        (TeamMember, "snippet:team"),
        (Partner, "snippet:partner"),
        (SiteSettings, "settings"),
    ):
        handler = _snippet_changed(tag)
        post_save.connect(handler, sender=model, weak=False, dispatch_uid=f"cgi.save.{tag}")
        post_delete.connect(handler, sender=model, weak=False, dispatch_uid=f"cgi.del.{tag}")
