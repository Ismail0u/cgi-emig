import pytest
from django.core import mail
from django.core.cache import cache
from django.test import override_settings

from apps.core.models import ContactMessage

VALID = {
    "name": "Awa Test",
    "email": "awa@example.org",
    "category": "STUDENT",
    "message": "Bonjour, voici une demande de test.",
}


@pytest.fixture(autouse=True)
def clear_contact_limits():
    cache.clear()
    yield
    cache.clear()


@pytest.mark.django_db
@override_settings(CONTACT_INTERNAL_SECRET="contact-test-secret")
def test_secret_required(client):
    response = client.post(
        "/internal/contact/",
        VALID,
        content_type="application/json",
        REMOTE_ADDR="10.0.0.1",
    )
    assert response.status_code == 403


@pytest.mark.django_db
@override_settings(
    CONTACT_INTERNAL_SECRET="contact-test-secret",
    CONTACT_IP_LIMIT=5,
    CONTACT_GLOBAL_LIMIT=50,
)
def test_valid_message_stored_and_email_mocked(client, django_capture_on_commit_callbacks, site):
    with django_capture_on_commit_callbacks(execute=True):
        response = client.post(
            "/internal/contact/",
            VALID,
            content_type="application/json",
            HTTP_X_CONTACT_SECRET="contact-test-secret",
            REMOTE_ADDR="10.0.0.2",
        )
    assert response.status_code == 201
    message = ContactMessage.objects.get()
    assert message.name == "Awa Test"
    assert len(mail.outbox) == 1
    assert mail.outbox[0].to == ["club.industriel.emig@gmail.com"]


@pytest.mark.django_db
@override_settings(CONTACT_INTERNAL_SECRET="contact-test-secret")
def test_honeypot_is_blocked(client):
    payload = {**VALID, "website": "https://spam.example"}
    response = client.post(
        "/internal/contact/",
        payload,
        content_type="application/json",
        HTTP_X_CONTACT_SECRET="contact-test-secret",
        REMOTE_ADDR="10.0.0.3",
    )
    assert response.status_code == 400
    assert response.json()["error"] == "spam"
    assert not ContactMessage.objects.exists()


@pytest.mark.django_db
@override_settings(
    CONTACT_INTERNAL_SECRET="contact-test-secret",
    CONTACT_IP_LIMIT=1,
    CONTACT_GLOBAL_LIMIT=50,
)
def test_ip_limit_is_reached(client):
    first = client.post(
        "/internal/contact/",
        VALID,
        content_type="application/json",
        HTTP_X_CONTACT_SECRET="contact-test-secret",
        REMOTE_ADDR="10.0.0.4",
    )
    second = client.post(
        "/internal/contact/",
        VALID,
        content_type="application/json",
        HTTP_X_CONTACT_SECRET="contact-test-secret",
        REMOTE_ADDR="10.0.0.4",
    )
    assert first.status_code == 201
    assert second.status_code == 429
    assert second.json()["error"] == "rate_limited"


@pytest.mark.django_db
@override_settings(
    CONTACT_INTERNAL_SECRET="contact-test-secret",
    CONTACT_IP_LIMIT=50,
    CONTACT_GLOBAL_LIMIT=1,
)
def test_global_limit_is_reached(client):
    first = client.post(
        "/internal/contact/",
        VALID,
        content_type="application/json",
        HTTP_X_CONTACT_SECRET="contact-test-secret",
        REMOTE_ADDR="10.0.1.1",
    )
    second = client.post(
        "/internal/contact/",
        {**VALID, "email": "other@example.org"},
        content_type="application/json",
        HTTP_X_CONTACT_SECRET="contact-test-secret",
        REMOTE_ADDR="10.0.1.2",
    )
    assert first.status_code == 201
    assert second.status_code == 429
