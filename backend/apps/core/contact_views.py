"""Internal HTTP endpoint for the contact form."""

from __future__ import annotations

import json

from django.http import HttpRequest, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .contact_services import ContactInput, ContactRejected, submit_contact, valid_internal_secret


@csrf_exempt
@require_POST
def contact(request: HttpRequest) -> JsonResponse:
    if not valid_internal_secret(request):
        return JsonResponse({"error": "secret_required"}, status=403)
    try:
        payload = json.loads(request.body or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"error": "invalid"}, status=400)
    if not isinstance(payload, dict):
        return JsonResponse({"error": "invalid"}, status=400)

    try:
        submitted = ContactInput(
            name=str(payload.get("name", "")),
            email=str(payload.get("email", "")),
            category=str(payload.get("category", "")),
            message=str(payload.get("message", "")),
            website=str(payload.get("website", "")),
        )
        forwarded = request.headers.get("X-Forwarded-For", "")
        ip_address = (
            forwarded.split(",", 1)[0].strip()
            if forwarded
            else request.META.get("REMOTE_ADDR", "unknown")
        )
        submit_contact(submitted, ip_address)
    except ContactRejected as error:
        return JsonResponse({"error": error.reason}, status=error.status)
    return JsonResponse({"ok": True}, status=201)
