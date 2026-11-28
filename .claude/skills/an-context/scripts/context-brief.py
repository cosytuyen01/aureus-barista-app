#!/usr/bin/env python3
"""Context brief for a new session: cache check + fixed material + task lookup.

The cached brief depends only on the INPUTS docs (not on HEAD), so code-only
commits keep it fresh. Git state is always printed live.

Usage:
  python3 .claude/skills/an-context/scripts/context-brief.py status          # fresh | stale | missing
  python3 .claude/skills/an-context/scripts/context-brief.py show [--task "màn danh sách lô hàng"]
  python3 .claude/skills/an-context/scripts/context-brief.py save < brief.md
"""
from __future__ import annotations

import argparse
import hashlib
import re
import subprocess
import sys
import unicodedata
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
INPUTS = [
    "AGENTS.md",
    "CLAUDE.md",
    "docs/screens/README.md",
    "docs/screens/screen-business-map.md",
    "docs/design-patterns/reuse-catalog.md",
]
CACHE = ROOT / ".claude" / "session-state" / "context-brief.md"
HEADER = re.compile(r"^<!-- an-context fingerprint=([0-9a-f]+)")
SCREENS_README = ROOT / "docs/screens/README.md"
CATALOG = ROOT / "docs/design-patterns/reuse-catalog.md"
BUSINESS_MAP = ROOT / "docs/screens/screen-business-map.md"
AGENTS = ROOT / "AGENTS.md"
STOPWORDS = {
    "man", "cho", "cua", "cac", "mot", "nhung", "voi", "trong", "khi", "lam", "them", "sua",
    "moi", "danh", "sach", "the", "and", "for", "with", "new", "screen", "page", "build", "tao",
}


def fingerprint() -> str:
    digest = hashlib.sha1()
    for rel in INPUTS:
        path = ROOT / rel
        digest.update(rel.encode() + b"\0")
        digest.update(path.read_bytes() if path.exists() else b"")
        digest.update(b"\0")
    return digest.hexdigest()[:12]


def cache_state() -> str:
    if not CACHE.exists():
        return "missing"
    match = HEADER.match(CACHE.read_text(encoding="utf-8").split("\n", 1)[0])
    return "fresh" if match and match.group(1) == fingerprint() else "stale"


def git(*args: str) -> str:
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    return result.stdout.rstrip() if result.returncode == 0 else ""


def fold(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower()).replace("đ", "d")
    return "".join(ch for ch in text if unicodedata.category(ch) != "Mn")


def tokens(text: str) -> set[str]:
    return {t for t in re.findall(r"[a-z0-9]+", fold(text)) if len(t) >= 3 and t not in STOPWORDS}


def table_rows(path: Path) -> list[list[str]]:
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped.startswith("|") or re.fullmatch(r"\|[\s:|-]+\|", stripped):
            continue
        rows.append([cell.strip() for cell in stripped[1:-1].split("|")])
    return rows


def screen_rows() -> list[dict[str, str]]:
    rows = []
    for cells in table_rows(SCREENS_README):
        if len(cells) < 4 or cells[0] == "Màn":
            continue
        spec = re.search(r"\(\./([^)]+)\)", cells[3])
        rows.append({
            "name": cells[0],
            "family": cells[1],
            "route": cells[2],
            "spec": f"docs/screens/{spec.group(1)}" if spec else cells[3],
            "standard": "⭐" in cells[0],
        })
    return rows


def section(path: Path, start: str, stop_prefix: str = "## ") -> list[str]:
    lines = path.read_text(encoding="utf-8").splitlines()
    out, inside = [], False
    for line in lines:
        if line.startswith(start):
            inside = True
            continue
        if inside and line.startswith(stop_prefix):
            break
        if inside and line.strip():
            out.append(line)
    return out


def clip(text: str, limit: int = 170) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    return text if len(text) <= limit else text[: limit - 1] + "…"


def print_material() -> None:
    rows = screen_rows()
    print("### Material (viết brief từ đây, không đọc thêm file)\n")
    print("Màn chuẩn theo họ:")
    for row in rows:
        if row["standard"]:
            print(f"- {row['family']} → {row['name'].replace(' ⭐', '')} · {row['spec']}")
    families: dict[str, list[str]] = {}
    for row in rows:
        family = re.sub(r"\s*\(.*?\)", "", row["family"]).strip()
        families.setdefault(family, []).append(row["name"].replace(" ⭐", ""))
    print("\nHọ màn → các màn:")
    for family, names in families.items():
        print(f"- {family}: {', '.join(names)}")
    print("\nBức tranh nghiệp vụ (screen-business-map §1):")
    for line in section(BUSINESS_MAP, "## 1."):
        print(f"  {line}")
    print("\nAGENTS.md §2–§5 (gạch đầu dòng):")
    for heading in ("## 2.", "## 3.", "## 4.", "## 5."):
        for line in section(AGENTS, heading):
            if line.lstrip().startswith("- "):
                print(f"- {clip(line.lstrip()[2:])}")
    print()


def print_task(task: str) -> None:
    wanted = tokens(task)
    print(f"### Việc: {task}\n")
    if not wanted:
        print("(không có từ khoá đủ dài để tra)\n")
        return
    scored = []
    for row in screen_rows():
        # Family words ("bảng", "phân trang", "chi tiết") say more about the pattern to copy than name words.
        score = 2 * len(wanted & tokens(row["family"])) + len(wanted & tokens(" ".join([row["name"], row["route"], row["spec"]])))
        if score:
            scored.append((score, row))
    scored.sort(key=lambda item: -item[0])
    print("Màn liên quan (đọc mục 2 + 6 của hồ sơ):")
    for _, row in scored[:4]:
        print(f"- {row['name']} [{row['family']}] · {row['spec']}")
    if not scored:
        print("- (không khớp màn nào — chọn họ màn gần nhất trong bảng màn chuẩn)")
    families = {re.sub(r"\s*\(.*?\)", "", row["family"]).strip() for _, row in scored[:1]}
    standards = [r for r in screen_rows() if r["standard"] and re.sub(r"\s*\(.*?\)", "", r["family"]).strip() in families]
    for row in standards:
        print(f"- Màn chuẩn cùng họ: {row['name'].replace(' ⭐', '')} · {row['spec']}")

    catalog = []
    for cells in table_rows(CATALOG):
        if len(cells) < 3 or cells[0] in {"Cần", "Thứ"}:
            continue
        score = len(wanted & tokens(" ".join(cells[:3])))
        if score:
            catalog.append((score, cells))
    catalog.sort(key=lambda item: -item[0])
    print("\nCatalog khớp từ khoá (Cần | Dùng | Đường dẫn):")
    for _, cells in catalog[:8]:
        print(f"- {clip(cells[0], 90)} | {clip(cells[1], 60)} | {clip(cells[2], 80)}")
    if not catalog:
        print("- (không khớp — grep reuse-catalog.md theo tên component cần dùng)")
    print()


def print_live() -> None:
    branch = git("rev-parse", "--abbrev-ref", "HEAD")
    head = git("rev-parse", "--short", "HEAD")
    status = [line for line in git("status", "--short").splitlines() if line]
    print(f"### Git (live)\nNhánh {branch} @ {head} · {len(status)} file chưa commit")
    for line in status[:8]:
        print(f"  {line}")
    if len(status) > 8:
        print(f"  … +{len(status) - 8}")
    print("Commit gần đây:")
    for line in git("log", "-5", "--format=%h %s").splitlines():
        print(f"  {clip(line, 110)}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("status")
    show = sub.add_parser("show")
    show.add_argument("--task", default="")
    sub.add_parser("save")
    args = parser.parse_args()

    if args.command == "status":
        print(cache_state())
        return 0

    if args.command == "save":
        body = sys.stdin.read().strip()
        if not body:
            print("save: stdin rỗng", file=sys.stderr)
            return 1
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now().strftime("%Y-%m-%d %H:%M")
        CACHE.write_text(
            f"<!-- an-context fingerprint={fingerprint()} head={git('rev-parse', '--short', 'HEAD')} saved={stamp} -->\n{body}\n",
            encoding="utf-8",
        )
        print(f"saved {CACHE.relative_to(ROOT)} ({fingerprint()})")
        return 0

    state = cache_state()
    print(f"CACHE: {state} · docs fingerprint {fingerprint()}\n")
    if state == "fresh":
        print(CACHE.read_text(encoding="utf-8").split("\n", 1)[1].strip() + "\n")
    else:
        print_material()
    if args.task:
        print_task(args.task)
    print_live()
    return 0


if __name__ == "__main__":
    sys.exit(main())
