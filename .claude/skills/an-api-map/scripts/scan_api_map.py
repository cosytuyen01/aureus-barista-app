#!/usr/bin/env python3
"""
scan_api_map.py — URL resolver for the API Map skill.

Only does: URL path → TanStack Router file route → screen component path.
The rest (hooks → endpoints) is left for the agent to trace with Grep/Read.

Routing convention (TanStack Router file routes, not Next.js `page.tsx`):
route files live flat under `src/routes/`; dot-separated filename segments are
URL segments; a leading-underscore segment (`_app`, `_dev`, `_landing`) is a
pathless layout and is dropped from the URL; `index` collapses to the parent
path. Example: `_app.users.tsx` -> `/users/`, `_landing.index.tsx` -> `/`.

Usage:
    python scan_api_map.py <url-path>

Output:
    Basic info about the matched route(s):
    - route file path
    - screen component name
    - screen file path
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

REPO = Path(__file__).resolve().parents[4]
ROUTES_DIR = REPO / "src" / "routes"


def read_text(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, FileNotFoundError):
        return ""


def route_file_candidates() -> list[Path]:
    """Top-level route files only — `-components/` (prefixed with `-`) holds
    route-local helpers, not routes, and is skipped by the leading `-`."""
    return [
        p
        for p in ROUTES_DIR.iterdir()
        if p.is_file() and p.suffix in (".tsx", ".ts") and not p.name.startswith("-")
    ]


def url_segments_for_filename(filename: str) -> list[str] | None:
    """Convert a route filename's dot segments to URL segments.

    Returns None for server routes that aren't UI pages (bracket-escaped
    segments like `robots[.]txt`, or a splat-only API proxy name containing
    a literal dot inside brackets) — those never match a UI URL lookup.
    """
    stem = filename
    for ext in (".tsx", ".ts"):
        if stem.endswith(ext):
            stem = stem[: -len(ext)]
            break

    if "[" in stem:
        # Bracket-escaped literal dot, e.g. `robots[.]txt` — not a UI route.
        return None

    parts = stem.split(".")

    if len(parts) == 1 and parts[0].startswith("_"):
        # A bare pathless-layout file (`_app`, `_dev`, `_landing`, `__root`) is
        # only a wrapper — it never resolves to a URL by itself.
        return None

    segments = [p for p in parts if p != "index" and not p.startswith("_")]
    return segments


def normalize_url(url_path: str) -> list[str]:
    url_path = url_path.strip().strip('"')
    return [p for p in url_path.split("/") if p]


def find_route_for_url(url_path: str) -> list[Path]:
    """Resolve a URL path to its most specific TanStack route file(s).

    TanStack Router always prefers an exact route over a splat (`$`)
    fallback, and a longer splat prefix over a shorter one (e.g.
    `app.$.tsx` over the bare root `$.tsx`). Mirror that so the report
    doesn't list the root catch-all alongside a real route match.
    """
    normalized = normalize_url(url_path)
    is_glob = normalized and normalized[-1] == "**"
    prefix = normalized[:-1] if is_glob else normalized

    exact: list[Path] = []
    splat: list[tuple[int, Path]] = []  # (literal prefix length, file)

    for route_file in route_file_candidates():
        segments = url_segments_for_filename(route_file.name)
        if segments is None:
            continue

        if is_glob:
            if segments[: len(prefix)] == prefix:
                exact.append(route_file)
            continue

        if segments == prefix:
            exact.append(route_file)
        elif segments and segments[-1] == "$" and segments[:-1] == prefix[: len(segments) - 1]:
            splat.append((len(segments) - 1, route_file))

    if exact:
        return sorted(exact, key=lambda p: p.name)
    if splat:
        best = max(length for length, _ in splat)
        return sorted((f for length, f in splat if length == best), key=lambda p: p.name)
    return []


def resolve_screen_from_route(route_path: Path) -> dict:
    """Parse a TanStack route file -> screen component info.

    Looks for `component: XxxScreen` inside the `createFileRoute(...)({...})`
    call, then resolves the matching import (direct file or barrel `index.ts`).
    """
    text = read_text(route_path)

    component_match = re.search(r"component:\s*(\w+)", text)
    screen_name = component_match.group(1) if component_match else None

    import_path = None
    if screen_name:
        for pattern in [
            rf"import\s*\{{[^}}]*\b{screen_name}\b[^}}]*}}\s*from\s*['\"]([^'\"]+)['\"]",
            rf"import\s+{screen_name}\s+from\s*['\"]([^'\"]+)['\"]",
        ]:
            match = re.search(pattern, text)
            if not match:
                continue
            raw = match.group(1)
            resolved = None
            if raw.startswith("@/"):
                resolved = REPO / "src" / raw[len("@/") :]
            elif raw.startswith("."):
                resolved = (route_path.parent / raw).resolve()
            if resolved is None:
                continue

            for candidate in (
                resolved.with_suffix(".tsx"),
                resolved.with_suffix(".ts"),
                resolved / "index.ts",
                resolved / "index.tsx",
            ):
                if candidate.is_file():
                    import_path = str(candidate.relative_to(REPO)).replace("\\", "/")
                    break
            if import_path:
                break

    return {
        "route": str(route_path.relative_to(REPO)).replace("\\", "/"),
        "screen_name": screen_name,
        "screen_file": import_path,
    }


def resolve_url_slug(url_path: str) -> str:
    """Convert URL path to a filename-safe slug."""
    slug = url_path.strip("/").replace("/", "-")
    slug = re.sub(r"[^a-zA-Z0-9-]", "", slug)
    slug = re.sub(r"-+", "-", slug)
    return slug.strip("-") or "root"


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python scan_api_map.py <url-path>", file=sys.stderr)
        print("Example: python scan_api_map.py /users/", file=sys.stderr)
        return 1

    url_path = sys.argv[1]
    route_files = find_route_for_url(url_path)

    if not route_files:
        print(f"ERROR: No route found for URL '{url_path}'", file=sys.stderr)
        print(
            "Check docs/codebase-summary.md's route table before assuming the "
            "route doesn't exist — src/config/nav/ is menu config, not a route "
            "inventory.",
            file=sys.stderr,
        )
        return 2

    slug = resolve_url_slug(url_path)

    print(f"# URL: {url_path}")
    print(f"# Routes matched: {len(route_files)}")
    print(f"# Output slug: {slug}")
    print()

    for route_file in route_files:
        screen_info = resolve_screen_from_route(route_file)
        print(f"route_file: {screen_info['route']}")
        print(f"screen_name: {screen_info['screen_name']}")
        print(f"screen_file: {screen_info['screen_file']}")
        print()

    print("# Agent Instructions:")
    print("# 1. Read the screen file above (and its direct child components)")
    print("# 2. Grep for useQuery, useMutation, useInfiniteQuery, use*Query/use*ListData")
    print("# 3. For each hook, read its definition and follow into services/index.ts")
    print("#    to see the mock/API switch, then into server/*-functions.ts for the")
    print("#    real endpoint path and method")
    print("# 4. Format as docs/api-map/api-map-{slug}.md")

    return 0


if __name__ == "__main__":
    sys.exit(main())
