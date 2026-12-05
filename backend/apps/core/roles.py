"""Editorial roles (least privilege). Groups follow club functions, not people."""

from __future__ import annotations

from django.contrib.auth.models import Group, Permission
from wagtail.models import (
    Collection,
    GroupApprovalTask,
    GroupCollectionPermission,
    GroupPagePermission,
    Page,
    Workflow,
    WorkflowPage,
    WorkflowTask,
)

ADMIN_GROUP = "Administrateur"
EDITOR_GROUP = "Éditeur"
CONTRIBUTOR_GROUP = "Contributeur"
WORKFLOW_NAME = "Validation du Club"


def _perm(app_label: str, codename: str) -> Permission:
    return Permission.objects.get(content_type__app_label=app_label, codename=codename)


def _model_perms(app_label: str, model: str, actions: tuple[str, ...]) -> list[Permission]:
    return [_perm(app_label, f"{action}_{model}") for action in actions]


def _set_group(name: str, permissions: list[Permission]) -> Group:
    group, _ = Group.objects.get_or_create(name=name)
    group.permissions.set(permissions)
    return group


def _page_permissions(group: Group, page: Page, codenames: list[str]) -> None:
    GroupPagePermission.objects.filter(group=group, page=page).delete()
    for codename in codenames:
        GroupPagePermission.objects.create(
            group=group, page=page, permission=_perm("wagtailcore", codename)
        )


def _collection_permissions(
    group: Group,
    actions: dict[str, tuple[str, ...]],
    collection: Collection,
) -> None:
    GroupCollectionPermission.objects.filter(group=group, collection=collection).delete()
    for model, verbs in actions.items():
        app_label = "wagtailimages" if model == "image" else "wagtaildocs"
        for verb in verbs:
            GroupCollectionPermission.objects.create(
                group=group,
                collection=collection,
                permission=_perm(app_label, f"{verb}_{model}"),
            )


def setup_roles(home: Page | None = None) -> dict[str, Group]:
    """Create or refresh the three groups. Idempotent."""
    from apps.pages.document_access import ensure_document_collections

    _public, private = ensure_document_collections()
    collection_root = Collection.get_first_root_node()
    admin_access = _perm("wagtailadmin", "access_admin")
    snippet_models = [("core", "teammember"), ("core", "partner"), ("core", "contactmessage")]

    admin_perms = [admin_access, _perm("core", "change_sitesettings")]
    admin_perms += _model_perms("auth", "user", ("add", "change", "delete", "view"))
    for app, model in snippet_models:
        admin_perms += _model_perms(app, model, ("add", "change", "delete", "view"))

    editor_perms = [admin_access]
    for app, model in snippet_models[:2]:
        editor_perms += _model_perms(app, model, ("add", "change", "view"))
    editor_perms += _model_perms("core", "contactmessage", ("change", "view"))

    contributor_perms = [admin_access]

    admin = _set_group(ADMIN_GROUP, admin_perms)
    editor = _set_group(EDITOR_GROUP, editor_perms)
    contributor = _set_group(CONTRIBUTOR_GROUP, contributor_perms)

    _collection_permissions(
        admin,
        {"image": ("add", "change", "choose")},
        collection_root,
    )
    _collection_permissions(
        editor,
        {"image": ("add", "change", "choose")},
        collection_root,
    )
    _collection_permissions(
        contributor,
        {"image": ("add", "choose")},
        collection_root,
    )
    _collection_permissions(
        admin,
        {"document": ("add", "change", "choose")},
        private,
    )
    _collection_permissions(
        editor,
        {"document": ("add", "change", "choose")},
        private,
    )
    _collection_permissions(
        contributor,
        {"document": ("choose",)},
        private,
    )

    root = home or Page.get_first_root_node()
    _page_permissions(
        admin,
        root,
        ["add_page", "change_page", "publish_page", "bulk_delete_page", "lock_page", "unlock_page"],
    )
    _page_permissions(
        editor, root, ["add_page", "change_page", "publish_page", "lock_page", "unlock_page"]
    )
    _page_permissions(contributor, root, ["add_page", "change_page"])
    return {ADMIN_GROUP: admin, EDITOR_GROUP: editor, CONTRIBUTOR_GROUP: contributor}


def setup_workflow(home: Page) -> Workflow:
    """Pages created by contributors are approved by an Éditeur before publication."""
    editor = Group.objects.get(name=EDITOR_GROUP)
    workflow, created = Workflow.objects.get_or_create(name=WORKFLOW_NAME)
    if created:
        task = GroupApprovalTask.objects.create(name="Validation par un éditeur")
        task.groups.set([editor])
        WorkflowTask.objects.create(workflow=workflow, task=task, sort_order=0)
    WorkflowPage.objects.get_or_create(workflow=workflow, page=home)
    return workflow
