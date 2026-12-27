"""Document collection assignment and public download URLs."""

from django.conf import settings
from django.http import FileResponse, Http404
from django.urls import reverse
from wagtail.documents.models import Document
from wagtail.models import Collection

PUBLIC_DOCUMENT_COLLECTION = "Documents publics"
PRIVATE_DOCUMENT_COLLECTION = "Documents en attente de validation"


def ensure_document_collections() -> tuple[Collection, Collection]:
    root = Collection.get_first_root_node()
    public = root.get_children().filter(name=PUBLIC_DOCUMENT_COLLECTION).first()
    private = root.get_children().filter(name=PRIVATE_DOCUMENT_COLLECTION).first()
    if public is None:
        public = root.add_child(instance=Collection(name=PUBLIC_DOCUMENT_COLLECTION))
    if private is None:
        private = root.add_child(instance=Collection(name=PRIVATE_DOCUMENT_COLLECTION))
    return public, private


def sync_document_collection(document: Document) -> None:
    public, private = ensure_document_collections()
    from .models.misc import ResourceItem

    references = ResourceItem.objects.filter(document_id=document.pk)
    is_public = references.exists() and not references.filter(validated_by_be=False).exists()
    target = public if is_public else private
    if document.collection_id != target.pk:
        document.collection = target
        document.save(update_fields=["collection"])


def sync_resource_documents() -> None:
    for document in Document.objects.all():
        sync_document_collection(document)


def public_document_url(document: Document) -> str:
    filename = getattr(document, "filename", None)
    if not filename:
        filename = document.file.name.rsplit("/", 1)[-1]
    path = reverse("wagtaildocs_serve", args=(document.pk, filename))
    return f"{settings.WAGTAILADMIN_BASE_URL.rstrip('/')}{path}"


def serve_resource_document(request, document_id: int, filename: str) -> FileResponse:
    """Serve anonymously only documents explicitly classified as public."""
    document = Document.objects.select_related("collection").filter(pk=document_id).first()
    if (
        document is None
        or document.collection.name != PUBLIC_DOCUMENT_COLLECTION
        or document.file.name.rsplit("/", 1)[-1] != filename
    ):
        raise Http404
    document.file.open("rb")
    return FileResponse(
        document.file,
        filename=document.filename,
        as_attachment=True,
    )
