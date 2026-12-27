"""Messages received through the contact form."""

from django.db import models
from wagtail.admin.panels import FieldPanel
from wagtail.snippets.models import register_snippet


class ContactCategory(models.TextChoices):
    STUDENT = "STUDENT", "Étudiant"
    COMPANY = "COMPANY", "Entreprise"
    PARTNERSHIP = "PARTNERSHIP", "Partenariat"
    PRESS = "PRESS", "Presse"
    OTHER = "OTHER", "Autre"


@register_snippet
class ContactMessage(models.Model):
    """Message received through the contact form (endpoint added in phase 3)."""

    name = models.CharField("Nom", max_length=120)
    email = models.EmailField("E-mail")
    category = models.CharField("Catégorie", max_length=12, choices=ContactCategory.choices)
    message = models.TextField("Message", max_length=4000)
    created_at = models.DateTimeField("Reçu le", auto_now_add=True)
    handled = models.BooleanField("Traité", default=False)

    panels = [
        FieldPanel("name", read_only=True),
        FieldPanel("email", read_only=True),
        FieldPanel("category", read_only=True),
        FieldPanel("message", read_only=True),
        FieldPanel("handled"),
    ]

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Message de contact"
        verbose_name_plural = "Messages de contact"

    def __str__(self) -> str:
        return f"{self.name} – {self.get_category_display()} ({self.created_at:%d/%m/%Y})"
