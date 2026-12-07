# ADR 0007: Private Wagtail collections for resource documents

**Status:** Accepted

## Context

The CMS stores uploaded documents in `/media/`, and Caddy previously exposed that directory
directly. A `ResourceItem` can be unvalidated by the Bureau, but an uploaded file could still be
downloaded by knowing its media URL.

## Decision

Resource documents are assigned to either a public collection or a private "pending validation"
collection. The public API exposes a document only when its `ResourceItem` is validated and the
document is in the public collection. Public download URLs use Wagtail's `/documents/<id>/<filename>/`
route; private collections require Wagtail collection permissions.

Caddy blocks every direct `/media/documents/*` request. It still serves non-document media such as
images through `/media/*`.

## Consequences

- A Bureau checkbox does not only hide a link: it controls the Wagtail collection and direct
  download route.
- If the same Document is referenced by pending and validated items, it remains in the private
  collection until every reference is validated.
- Existing documents are classified during `bootstrap_site`; future changes are synchronized by
  `ResourceItem.save()`.
- Unit tests cover API filtering and the Wagtail serve route. Caddy itself is checked manually.
