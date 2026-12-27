from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from wagtail import urls as wagtail_urls
from wagtail.admin import urls as wagtailadmin_urls

from apps.core.contact_views import contact
from apps.pages.document_access import serve_resource_document

from .api import api_router, site_settings_view

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("admin/", include(wagtailadmin_urls)),
    path("internal/contact/", contact, name="internal-contact"),
    path(
        "documents/<int:document_id>/<str:filename>",
        serve_resource_document,
        name="wagtaildocs_serve",
    ),
    path("api/v2/site-settings/", site_settings_view, name="site-settings"),
    path("api/v2/", api_router.urls),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Last: any page URL on the CMS host redirects to the same path on the public frontend.
urlpatterns += [path("", include(wagtail_urls))]
