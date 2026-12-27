"""Public, read-only API. Every exposed field is declared explicitly on the models."""

from django.apps import apps
from django.conf import settings
from django.core.signing import BadSignature, SignatureExpired
from django.http import Http404, HttpRequest, JsonResponse
from django.views.decorators.http import require_GET
from rest_framework.response import Response
from wagtail.api.v2.router import WagtailAPIRouter
from wagtail.api.v2.views import BaseAPIViewSet, PagesAPIViewSet
from wagtail.documents.api.v2.views import DocumentsAPIViewSet
from wagtail.images.api.v2.views import ImagesAPIViewSet
from wagtail.models import Site

from apps.core.models import Partner, SiteSettings, TeamMember

api_router = WagtailAPIRouter("wagtailapi")


class TeamMembersAPIViewSet(BaseAPIViewSet):
    model = TeamMember
    body_fields = BaseAPIViewSet.body_fields + [
        "display_name",
        "role",
        "role_label",
        "exercice",
        "display_order",
        "active",
        "photo",
    ]
    listing_default_fields = BaseAPIViewSet.listing_default_fields + [
        "display_name",
        "role",
        "role_label",
        "exercice",
        "display_order",
        "active",
        "photo",
    ]
    known_query_parameters = BaseAPIViewSet.known_query_parameters.union(["exercice"])
    filter_backends = []
    name = "team-members"

    def get_queryset(self):
        qs = TeamMember.objects.filter(publication_consent=True, active=True)
        exercice = self.request.GET.get("exercice")
        return qs.filter(exercice=exercice) if exercice else qs


class PartnersAPIViewSet(BaseAPIViewSet):
    model = Partner
    body_fields = BaseAPIViewSet.body_fields + [
        "name",
        "relation",
        "website",
        "description",
        "logo",
    ]
    listing_default_fields = body_fields
    filter_backends = []
    name = "partners"

    def get_queryset(self):
        return Partner.objects.filter(
            public_mention_consent=True,
            active=True,
        ).exclude(name__startswith="[DÉMO]")


class PagePreviewAPIViewSet(PagesAPIViewSet):
    """Serve an unsaved draft for a signed, short-lived preview token (private network only)."""

    known_query_parameters = PagesAPIViewSet.known_query_parameters.union(["content_type", "token"])
    name = "page-preview"

    def get_object(self):
        content_type = self.request.GET.get("content_type", "")
        token = self.request.GET.get("token", "")
        try:
            model = apps.get_model(content_type)
            model.get_preview_signer().unsign(token, max_age=settings.PREVIEW_MAX_AGE_SECONDS)
            page = model.get_page_from_preview_token(token)
        except (LookupError, ValueError, AttributeError, BadSignature, SignatureExpired):
            raise Http404("Invalid or expired preview token.") from None
        if page is None:
            raise Http404("Preview not found.")
        return page

    def get_serializer_class(self):
        # Always serialize the specific page type with its full set of detail fields.
        return self._get_serializer_class(
            self.request.wagtailapi_router, type(self.get_object()), [], show_details=True
        )

    def detail_view(self, request, pk=None):
        return Response(self.get_serializer(self.get_object()).data)

    def listing_view(self, request):
        return Response(self.get_serializer(self.get_object()).data)


api_router.register_endpoint("pages", PagesAPIViewSet)
api_router.register_endpoint("page-preview", PagePreviewAPIViewSet)
api_router.register_endpoint("images", ImagesAPIViewSet)
api_router.register_endpoint("documents", DocumentsAPIViewSet)
api_router.register_endpoint("team-members", TeamMembersAPIViewSet)
api_router.register_endpoint("partners", PartnersAPIViewSet)


@require_GET
def site_settings_view(request: HttpRequest) -> JsonResponse:
    site = Site.find_for_request(request) or Site.objects.filter(is_default_site=True).first()
    if site is None:
        return JsonResponse({"detail": "No site configured."}, status=404)
    return JsonResponse(SiteSettings.for_site(site).as_public_dict())
