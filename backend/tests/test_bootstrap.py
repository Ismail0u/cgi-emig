import pytest
from django.contrib.auth.models import Group
from django.core.management import call_command
from wagtail.models import Page, Site, Workflow

from apps.core.models import SiteSettings
from apps.pages.models import CommissionPage, HomePage, InitiativePage


@pytest.mark.django_db
def test_bootstrap_builds_expected_tree(site):
    assert Site.objects.get(is_default_site=True).root_page.pk == site.pk
    slugs = set(site.get_children().values_list("slug", flat=True))
    assert {
        "le-club",
        "cellule-innovation",
        "lerm-azimut-cgi",
        "actualites",
        "evenements",
        "projets",
        "partenaires",
        "ressources",
        "contact",
        "mentions-legales",
    } <= slugs
    assert set(CommissionPage.objects.values_list("acronym", flat=True)) == {"CIM", "CO", "CG"}


@pytest.mark.django_db
def test_bootstrap_creates_only_drafts(site):
    assert not Page.objects.exclude(depth=1).filter(live=True).exists()


@pytest.mark.django_db
def test_bootstrap_is_idempotent(site):
    before = Page.objects.count()
    call_command("bootstrap_site", verbosity=0)
    assert Page.objects.count() == before
    assert HomePage.objects.count() == 1


@pytest.mark.django_db
def test_settings_contain_club_confirmed_contacts(site):
    settings = SiteSettings.for_site(Site.objects.get(is_default_site=True))
    assert settings.email == "club.industriel.emig@gmail.com"
    assert {settings.phone_primary, settings.phone_secondary} == {"81509879", "89558380"}
    assert settings.current_exercice == "2026-2027"


@pytest.mark.django_db
def test_initiative_names_follow_club_decisions(site):
    ci = InitiativePage.objects.get(key="CI_CGI")
    assert ci.tagline == "De l'idée à l'innovation"
    assert "AZIMUT" in InitiativePage.objects.get(key="LERM").official_name


@pytest.mark.django_db
def test_roles_and_single_workflow_exist(site):
    assert set(Group.objects.values_list("name", flat=True)) >= {
        "Administrateur",
        "Éditeur",
        "Contributeur",
    }
    call_command("bootstrap_site", verbosity=0)
    assert Workflow.objects.filter(name="Validation du Club").count() == 1
