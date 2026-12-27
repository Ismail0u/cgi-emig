#!/usr/bin/env python3
"""Fail when a source file exceeds the project's line limit (see CONTRIBUTING.md).

Usage: python scripts/check_file_length.py [--max 200] [ROOT]

Scans tracked files (``git ls-files``), or walks the tree when git is unavailable. Exceptions are
explicit and short: generated or third-party files only. Never add a hand-written file here;
split it instead.
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from fnmatch import fnmatch
from pathlib import Path

DEFAULT_MAX = 200
CHECKED_SUFFIXES = {".py", ".ts", ".tsx", ".js", ".mjs", ".mts", ".css", ".yml", ".yaml", ".sh"}
SKIPPED_DIRS = {
    ".git",
    ".venv",
    "node_modules",
    ".next",
    "__pycache__",
    ".pytest_cache",
    ".ruff_cache",
}
# Generated (migrations, lockfile, API fixtures) or third-party (licenses) content.
EXCEPTIONS = (
    "*/migrations/*.py",
    "*/package-lock.json",
    "frontend/tests/fixtures/*.json",
    "LICENSE",
)


def is_exception(path: str) -> bool:
    return any(fnmatch(path, pattern) for pattern in EXCEPTIONS)


def candidate_files(root: Path) -> list[str]:
    try:
        out = subprocess.run(
            ["git", "ls-files"],  # noqa: S607 (fixed arguments, no user input)
            cwd=root,
            check=True,
            capture_output=True,
            text=True,
        ).stdout
        return out.splitlines()
    except (OSError, subprocess.CalledProcessError):
        return [
            str(p.relative_to(root))
            for p in root.rglob("*")
            if p.is_file() and not SKIPPED_DIRS & set(p.relative_to(root).parts)
        ]


def count_lines(path: Path) -> int:
    with path.open("rb") as handle:
        return sum(1 for _ in handle)


def find_violations(root: Path, limit: int) -> list[tuple[str, int]]:
    found = []
    for name in candidate_files(root):
        path = root / name
        if path.suffix not in CHECKED_SUFFIXES or is_exception(name) or not path.is_file():
            continue
        lines = count_lines(path)
        if lines > limit:
            found.append((name, lines))
    return sorted(found, key=lambda item: -item[1])


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("root", nargs="?", default=".", type=Path)
    parser.add_argument("--max", type=int, default=DEFAULT_MAX, dest="limit")
    args = parser.parse_args(argv)
    violations = find_violations(args.root.resolve(), args.limit)
    for name, lines in violations:
        print(f"{name}: {lines} lines (max {args.limit})")
    if violations:
        print(f"{len(violations)} file(s) over the limit: split them by responsibility.")
        return 1
    print(f"OK: no source file over {args.limit} lines.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
