import pytest
from wagtail.models import Page


@pytest.mark.django_db
def test_seed_demo_data_is_idempotent_and_removable(site):
    from django.core.management import call_command

    from apps.core.models import Partner
    from apps.pages.models import EventPage, NewsPage, ProjectPage

    call_command("seed_demo_data", verbosity=0)
    assert EventPage.objects.filter(title__startswith="[DÉMO]").count() == 5
    assert NewsPage.objects.filter(title__startswith="[DÉMO]").count() == 3
    assert ProjectPage.objects.filter(title__startswith="[DÉMO]").count() == 4
    assert Partner.objects.filter(name__startswith="[DÉMO]").count() == 2
    assert all(page.noindex for page in Page.objects.filter(title__startswith="[DÉMO]").specific())

    before = sum(
        (
            EventPage.objects.count(),
            NewsPage.objects.count(),
            ProjectPage.objects.count(),
            Partner.objects.count(),
        )
    )
    call_command("seed_demo_data", verbosity=0)
    after = sum(
        (
            EventPage.objects.count(),
            NewsPage.objects.count(),
            ProjectPage.objects.count(),
            Partner.objects.count(),
        )
    )
    assert after == before

    call_command("seed_demo_data", unseed=True, verbosity=0)
    assert not EventPage.objects.filter(title__startswith="[DÉMO]").exists()
    assert not NewsPage.objects.filter(title__startswith="[DÉMO]").exists()
    assert not ProjectPage.objects.filter(title__startswith="[DÉMO]").exists()
    assert not Partner.objects.filter(name__startswith="[DÉMO]").exists()
