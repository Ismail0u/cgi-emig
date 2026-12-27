import pytest
from wagtail.models import Page


@pytest.mark.django_db
def test_seed_content_fills_drafts_and_is_idempotent(site):
    from django.core.management import call_command

    from apps.pages.models import EventPage, InitiativePage

    call_command("seed_content", verbosity=0)
    ci = InitiativePage.objects.get(key="CI_CGI")
    assert [b.block_type for b in ci.body] == [
        "heading",
        "paragraph",
        "steps",
        "heading",
        "paragraph",
    ]
    assert len(ci.body[2].value["steps"]) == 5
    events = EventPage.objects.all()
    assert {e.slug for e in events} == {"ouverture-lerm", "challenge-innovation"}
    assert all(e.status == "PROPOSED" and not e.has_time and not e.live for e in events)
    assert not Page.objects.exclude(depth=1).filter(live=True).exists()

    before = Page.objects.count()
    ci.mission = "Texte rédigé par l'éditeur."
    ci.save()
    call_command("seed_content", verbosity=0)
    assert Page.objects.count() == before
    assert InitiativePage.objects.get(key="CI_CGI").mission == "Texte rédigé par l'éditeur."
