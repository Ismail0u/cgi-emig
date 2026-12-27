"""Create the page tree and the factual site settings. Safe to run several times.

Only facts present in the club's documents (or confirmed by the club) are written. Every page is
created as a draft: nothing is public until the Bureau exécutif validates the content.
"""

from django.core.management.base import BaseCommand
from django.db import transaction
from wagtail.models import Page, Site

from apps.core.models import SiteSettings
from apps.core.roles import setup_roles, setup_workflow
from apps.pages.document_access import ensure_document_collections, sync_resource_documents
from apps.pages.models import (
    AboutPage,
    BureauPage,
    Commission,
    CommissionIndexPage,
    CommissionPage,
    ContactPage,
    EventIndexPage,
    HomePage,
    InitiativeKey,
    InitiativePage,
    LegalPage,
    NewsIndexPage,
    PartnersPage,
    ProjectIndexPage,
    ResourcesPage,
)

MOTTO = "Innovation – Rigueur – Performance"


def _child(parent: Page, model, title: str, slug: str, **fields):
    existing = parent.get_children().filter(slug=slug).first()
    if existing:
        if not existing.show_in_menus:
            existing.show_in_menus = True
            existing.save(update_fields=["show_in_menus"])
        return existing.specific
    return parent.add_child(
        instance=model(title=title, slug=slug, live=False, show_in_menus=True, **fields)
    )


class Command(BaseCommand):
    help = "Create the initial page tree, site settings, roles and approval workflow."

    @transaction.atomic
    def handle(self, *args, **options):
        root = Page.get_first_root_node()
        home = HomePage.objects.first()
        if home is None:
            home = root.add_child(instance=HomePage(title="Accueil", slug="accueil", live=False))
            site = Site.objects.filter(is_default_site=True).first()
            if site is None:
                site = Site.objects.create(
                    hostname="localhost", root_page=home, is_default_site=True
                )
            else:
                old_root = site.root_page
                site.root_page = home
                site.save()
                if old_root.specific_class is Page and old_root.pk != home.pk:
                    old_root.delete()

        about = _child(home, AboutPage, "Le Club", "le-club")
        _child(about, BureauPage, "Bureau exécutif", "bureau")
        commissions = _child(about, CommissionIndexPage, "Commissions", "commissions")
        for acronym in Commission:
            _child(
                commissions,
                CommissionPage,
                acronym.label,
                acronym.value.lower(),
                acronym=acronym.value,
            )

        _child(
            home,
            InitiativePage,
            "Cellule d'Innovation",
            "cellule-innovation",
            key=InitiativeKey.CI_CGI,
            official_name="Cellule d'Innovation du Club Génie Industriel (CI-CGI)",
            tagline="De l'idée à l'innovation",
        )
        _child(
            home,
            InitiativePage,
            "LERM AZIMUT-CGI",
            "lerm-azimut-cgi",
            key=InitiativeKey.LERM,
            official_name=(
                "Laboratoire et Espace Ressources Matérielles du Club Génie "
                "Industriel de l'EMIG (LERM AZIMUT-CGI)"
            ),
        )
        _child(home, NewsIndexPage, "Actualités", "actualites")
        _child(home, EventIndexPage, "Événements", "evenements")
        _child(home, ProjectIndexPage, "Projets", "projets")
        _child(home, PartnersPage, "Partenaires", "partenaires")
        _child(home, ResourcesPage, "Ressources", "ressources")
        _child(home, ContactPage, "Contact", "contact")
        _child(home, LegalPage, "Mentions légales", "mentions-legales")

        site = Site.objects.get(is_default_site=True)
        settings = SiteSettings.for_site(site)
        settings.club_name = "Club Génie Industriel de l'EMIG"
        settings.motto = MOTTO
        settings.email = "club.industriel.emig@gmail.com"
        settings.phone_primary = "81509879"
        settings.phone_secondary = "89558380"
        settings.postal_box = "BP 732 Niamey, Niger"
        settings.street_address = "1349, Rue du CHU Lamordé, Niamey"
        settings.save()

        setup_roles(home=Page.get_first_root_node())
        setup_workflow(home)
        ensure_document_collections()
        sync_resource_documents()
        self.stdout.write(self.style.SUCCESS("Site structure ready (all pages are drafts)."))
