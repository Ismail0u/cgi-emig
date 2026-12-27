import pytest
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from wagtail.models import Page

from .conftest import publish

User = get_user_model()


def make_user(username: str, group: str):
    user = User.objects.create_user(username, f"{username}@example.org", "pw-for-tests-123")
    user.groups.add(Group.objects.get(name=group))
    return user


@pytest.mark.django_db
def test_contributor_edits_but_cannot_publish(site):
    page = Page.objects.get(slug="actualites")
    perms = page.permissions_for_user(make_user("c", "Contributeur"))
    assert perms.can_add_subpage()
    assert perms.can_edit()
    assert not perms.can_publish()


@pytest.mark.django_db
def test_editor_can_publish_and_unpublish(site):
    page = publish(Page.objects.get(slug="actualites").specific)
    perms = page.permissions_for_user(make_user("e", "Éditeur"))
    assert perms.can_publish()
    assert perms.can_unpublish()


@pytest.mark.django_db
def test_only_administrator_manages_users(site):
    admin, editor = make_user("a", "Administrateur"), make_user("e2", "Éditeur")
    assert admin.has_perm("auth.add_user")
    assert not editor.has_perm("auth.add_user")
    assert not editor.has_perm("core.change_sitesettings")


@pytest.mark.django_db
def test_contributor_cannot_touch_snippets_or_users(site):
    user = make_user("c2", "Contributeur")
    assert not user.has_perm("core.add_partner")
    assert not user.has_perm("auth.add_user")
