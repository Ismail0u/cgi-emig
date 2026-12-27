"""Idempotent filling: never overwrite what an editor already wrote."""

import json


def fill(page, **values) -> bool:
    """Set a field only if the editor has not written anything there yet."""
    changed = False
    for name, value in values.items():
        current = getattr(page, name)
        empty = not current if not hasattr(current, "raw_data") else not list(current)
        if empty:
            setattr(page, name, json.dumps(value) if isinstance(value, list) else value)
            changed = True
    return changed
