"""Restricted StreamField blocks: editors get a few, well-named building blocks."""

from django.core.exceptions import ValidationError
from wagtail import blocks
from wagtail.blocks.struct_block import StructBlockValidationError
from wagtail.images.blocks import ImageChooserBlock

from apps.core.images import responsive_image
from apps.core.richtext import expand_rich_text

RICH_FEATURES = ["bold", "italic", "link", "ol", "ul"]


class ExpandedRichTextBlock(blocks.RichTextBlock):
    def get_api_representation(self, value, context=None):
        return expand_rich_text(value.source)


class AccessibleImageBlock(blocks.StructBlock):
    image = ImageChooserBlock(label="Image")
    alt_text = blocks.CharBlock(
        label="Texte alternatif",
        required=False,
        max_length=200,
        help_text="Décrivez ce que montre l'image pour les personnes qui ne la voient pas.",
    )
    decorative = blocks.BooleanBlock(
        label="Image purement décorative",
        required=False,
        help_text="À cocher seulement si l'image n'apporte aucune information.",
    )
    caption = blocks.CharBlock(label="Légende", required=False, max_length=200)

    class Meta:
        icon = "image"
        label = "Image"

    def get_api_representation(self, value, context=None):
        return {
            "image": responsive_image(value.get("image")),
            "alt_text": value.get("alt_text") or "",
            "decorative": bool(value.get("decorative")),
            "caption": value.get("caption") or "",
        }

    def clean(self, value):
        result = super().clean(value)
        if not result.get("decorative") and not (result.get("alt_text") or "").strip():
            raise StructBlockValidationError(
                block_errors={
                    "alt_text": ValidationError(
                        "Renseignez un texte alternatif ou cochez « décorative »."
                    )
                }
            )
        return result


class CalloutBlock(blocks.StructBlock):
    title = blocks.CharBlock(label="Titre", max_length=120)
    text = blocks.TextBlock(label="Texte", max_length=500)

    class Meta:
        icon = "warning"
        label = "Encadré"


class StepBlock(blocks.StructBlock):
    title = blocks.CharBlock(label="Titre de l'étape", max_length=120)
    description = blocks.TextBlock(label="Description", max_length=400)


class StepsBlock(blocks.StructBlock):
    title = blocks.CharBlock(label="Titre", max_length=120)
    steps = blocks.ListBlock(StepBlock(), label="Étapes", min_num=1)

    class Meta:
        icon = "list-ol"
        label = "Étapes numérotées"


class PillarBlock(blocks.StructBlock):
    title = blocks.CharBlock(label="Titre", max_length=120)
    description = blocks.TextBlock(label="Description", max_length=500)


class PillarsBlock(blocks.StructBlock):
    title = blocks.CharBlock(label="Titre", max_length=120)
    pillars = blocks.ListBlock(PillarBlock(), label="Pôles", min_num=1)

    class Meta:
        icon = "form"
        label = "Pôles"


def base_blocks() -> list[tuple[str, blocks.Block]]:
    return [
        ("heading", blocks.CharBlock(label="Titre de section", max_length=120, icon="title")),
        ("paragraph", ExpandedRichTextBlock(label="Paragraphe", features=RICH_FEATURES)),
        ("image", AccessibleImageBlock()),
        ("callout", CalloutBlock()),
    ]


class BodyStreamBlock(blocks.StreamBlock):
    heading = blocks.CharBlock(label="Titre de section", max_length=120, icon="title")
    paragraph = ExpandedRichTextBlock(label="Paragraphe", features=RICH_FEATURES)
    image = AccessibleImageBlock()
    callout = CalloutBlock()


class InitiativeStreamBlock(BodyStreamBlock):
    steps = StepsBlock()
    pillars = PillarsBlock()
