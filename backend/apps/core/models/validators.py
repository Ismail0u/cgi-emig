"""Validators shared by several core models."""

from django.core.validators import RegexValidator

EXERCICE_VALIDATOR = RegexValidator(regex=r"^\d{4}-\d{4}$", message="Format attendu : 2026-2027.")
