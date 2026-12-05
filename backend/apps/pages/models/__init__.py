"""Wagtail page types. The public site is served by the frontend; Wagtail is the source of truth.

Split by feature (one module per area, each under 200 lines). Everything is re-exported here so that
``apps.pages.models`` stays the single import path and the app label (``pages``) is unchanged.
"""

from .base import COVER, BasePage, IntroPage
from .club import (
    COMMISSION_ATTACHMENT,
    AboutPage,
    BureauPage,
    Commission,
    CommissionIndexPage,
    CommissionPage,
    HomePage,
)
from .events import PUBLIC_HOST_STATUSES, EventIndexPage, EventPage, EventStatus, EventType
from .initiative import InitiativeKey, InitiativePage
from .misc import (
    ContactPage,
    LegalPage,
    PartnersPage,
    ResourceCategory,
    ResourceItem,
    ResourcesPage,
)
from .news import NewsCategory, NewsIndexPage, NewsPage
from .projects import SELECTED_OR_LATER, ProjectDomain, ProjectIndexPage, ProjectPage, ProjectStatus

__all__ = [
    "COMMISSION_ATTACHMENT",
    "COVER",
    "PUBLIC_HOST_STATUSES",
    "SELECTED_OR_LATER",
    "AboutPage",
    "BasePage",
    "BureauPage",
    "Commission",
    "CommissionIndexPage",
    "CommissionPage",
    "ContactPage",
    "EventIndexPage",
    "EventPage",
    "EventStatus",
    "EventType",
    "HomePage",
    "InitiativeKey",
    "InitiativePage",
    "IntroPage",
    "LegalPage",
    "NewsCategory",
    "NewsIndexPage",
    "NewsPage",
    "PartnersPage",
    "ProjectDomain",
    "ProjectIndexPage",
    "ProjectPage",
    "ProjectStatus",
    "ResourceCategory",
    "ResourceItem",
    "ResourcesPage",
]
