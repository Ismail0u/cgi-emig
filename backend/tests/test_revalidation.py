import json
from unittest import mock

import pytest
from django.test import override_settings
from wagtail.models import Page

from apps.core import revalidation
from apps.core.models import Partner

from .conftest import publish


# ------------------------------------------------------------------ revalidation
@pytest.mark.django_db
def test_page_tags_follow_the_contract(site):
    cim = Page.objects.get(slug="cim").specific
    assert revalidation.tags_for_page(cim) == [
        "index:pages.CommissionPage",
        "nav",
        "path:le-club/commissions",
        "path:le-club/commissions/cim",
    ]
    assert revalidation.page_path(site) == ""


def test_signature_is_hmac_sha256():
    body = b'{"tags":["nav"],"ts":1}'
    assert revalidation.sign(body, "s").startswith("sha256=")
    assert revalidation.sign(body, "s") == revalidation.sign(body, "s")
    assert revalidation.sign(body, "s") != revalidation.sign(body, "other")


@pytest.mark.django_db
@override_settings(REVALIDATE_SECRET="secret")
def test_publish_and_unpublish_notify_the_frontend(site, django_capture_on_commit_callbacks):
    page = Page.objects.get(slug="cim").specific
    with mock.patch("apps.core.revalidation.send") as send:
        with django_capture_on_commit_callbacks(execute=True):
            page = publish(page)
        assert "path:le-club/commissions/cim" in send.call_args.args[0]
        send.reset_mock()
        with django_capture_on_commit_callbacks(execute=True):
            page.unpublish()
        assert "nav" in send.call_args.args[0]


@pytest.mark.django_db
@override_settings(REVALIDATE_SECRET="secret")
def test_snippet_and_settings_changes_notify(site, django_capture_on_commit_callbacks):
    with mock.patch("apps.core.revalidation.send") as send:
        with django_capture_on_commit_callbacks(execute=True):
            Partner.objects.create(name="X", relation="HOST")
        send.assert_called_with(["snippet:partner"])


def test_send_is_disabled_without_secret():
    with override_settings(REVALIDATE_SECRET=""), mock.patch("urllib.request.urlopen") as urlopen:
        assert revalidation.send(["nav"]) is False
        urlopen.assert_not_called()


def test_send_never_raises_and_signs_the_body():
    with override_settings(REVALIDATE_SECRET="s", REVALIDATE_URL="http://front/api/revalidate"):
        with mock.patch("urllib.request.urlopen", side_effect=OSError("down")):
            assert revalidation.send(["nav"]) is False
        with mock.patch("urllib.request.urlopen") as urlopen:
            urlopen.return_value.__enter__.return_value.status = 200
            assert revalidation.send(["nav"]) is True
            request = urlopen.call_args.args[0]
            assert request.headers["X-cgi-signature"] == revalidation.sign(request.data, "s")
            assert json.loads(request.data)["tags"] == ["nav"]
