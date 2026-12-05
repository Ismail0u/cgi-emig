"""Shared content: site settings, team members, partners, contact messages.

Re-exports keep ``apps.core.models`` as the single import path (app label ``core`` unchanged).
"""

from .contact import ContactCategory, ContactMessage
from .partner import Partner, PartnerRelation
from .site_settings import SiteSettings
from .team import MAX_PER_ROLE, TeamMember, TeamRole
from .validators import EXERCICE_VALIDATOR

__all__ = [
    "EXERCICE_VALIDATOR",
    "MAX_PER_ROLE",
    "ContactCategory",
    "ContactMessage",
    "Partner",
    "PartnerRelation",
    "SiteSettings",
    "TeamMember",
    "TeamRole",
]
