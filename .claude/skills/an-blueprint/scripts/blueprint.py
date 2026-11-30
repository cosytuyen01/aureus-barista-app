#!/usr/bin/env python3
"""Bootstrap / verify a project cloned from the template.

  blueprint.py init --slug my-shop --name "My Shop" [--company "Tên công ty"] [--url https://…/] \
      [--description "…"] [--scope none|<key>] [--drop-migration]
  blueprint.py business --doc docs/project-overview-pdr.md [--doc docs/business/…] \
      --summary "2–3 câu tóm tắt rút từ các file trên" [--description "1 câu cho site"]
  blueprint.py verify [--skip-tsc]

init      fixed identity only: package.json name, siteConfig, AGENTS.md title,
          commit stamp of screen specs, optional migration-history removal.
business  links the business source docs (usually produced by `/an-docs init`)
          into the business map §1 and AGENTS.md §1, with a short summary.
verify    spec checker (docs + AGENTS.md links), leftover template placeholders,
          an-context freshness, tsc.

All commands are idempotent and never touch src/ logic.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
BUSINESS_MAP = "docs/screens/screen-business-map.md"
# Template text that must not survive into a real project.
PLACEHOLDERS = {
    "AGENTS.md": ["<Tên dự án>", "File khung của template"],
    "package.json": ['"my-app"'],
    "src/config/site.ts": ["My App", "My Company", "My Team", "example.com", "Khung dự án Next.js"],
    "src/config/env.ts": ["example.com"],
    ".env.example": ["VITE_SITE_URL=https://example.com"],
    BUSINESS_MAP: ["Template frontend-first"],
}
AGENTS_ROW = "| Nghiệp vụ gốc: sản phẩm, người dùng, phạm vi |"


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


def write(path: str, text: str) -> None:
    (ROOT / path).write_text(text, encoding="utf-8")


def sub(path: str, pattern: str, repl: str, flags: int = 0) -> bool:
    text = read(path)
    new, n = re.subn(pattern, lambda _m: repl, text, count=1, flags=flags)
    if n:
        write(path, new)
    return bool(n)


def set_description(text: str) -> bool:
    return sub("src/config/site.ts", r'description:\s*"[^"]*"', f'description: "{text}"', re.S)


def init(a: argparse.Namespace) -> int:
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", a.slug):
        print("slug phải là kebab-case ASCII", file=sys.stderr)
        return 1
    done = []
    data = json.loads(read("package.json"))
    data["name"] = a.slug
    write("package.json", json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    done.append("package.json name")

    if sub("src/config/site.ts", r'name: "My App"', f'name: "{a.name}"'):
        done.append("siteConfig.name")
    if a.company:
        sub("src/config/site.ts", r'name: "My Company"', f'name: "{a.company}"')
        sub("src/config/site.ts", r'name: "My Team"', f'name: "{a.company}"')
        done.append("siteConfig copyright/authors")
    if a.url:
        for path in ("src/config/site.ts", "src/config/env.ts"):
            write(path, read(path).replace("https://example.com/", a.url))
        write(".env.example", read(".env.example").replace("VITE_SITE_URL=https://example.com/", f"VITE_SITE_URL={a.url}"))
        done.append("siteConfig urls + VITE_SITE_URL")
    if a.description and set_description(a.description):
        done.append("siteConfig.description")

    head = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT,
                          capture_output=True, text=True).stdout.strip()
    if head:
        for f in list((ROOT / "docs/screens").glob("*.md")) + [ROOT / "docs/source-inventory.md"]:
            t = f.read_text(encoding="utf-8")
            f.write_text(re.sub(r"(Đối chiếu code tới commit `)[0-9a-f]{7,40}(`)", rf"\g<1>{head}\g<2>", t),
                         encoding="utf-8")
        done.append(f"commit đối chiếu của hồ sơ → {head}")

    if sub("AGENTS.md", r"# <Tên dự án> — agent entrypoint", f"# {a.name} — agent entrypoint"):
        done.append("AGENTS.md title")
    sub("AGENTS.md", r"\n> File khung của template\.[^\n]*\n", "\n")

    if a.scope != "none":
        done.append(f"scope key `{a.scope}`: ghi vào CLAUDE.md/AGENTS.md §4 + query key (làm tay, xem SKILL.md)")
    if a.drop_migration:
        shutil.rmtree(ROOT / "docs/nextjs-to-tanstack-migration", ignore_errors=True)
        sub("docs/README.md", r"\n## Lịch sử\n.*?(?=\n## )", "", re.S)
        sub("docs/source-inventory.md", r"\| `docs/nextjs-to-tanstack-migration/` \|[^\n]*\n", "")
        done.append("xoá docs/nextjs-to-tanstack-migration + dòng tham chiếu")
    (ROOT / ".claude/session-state/context-brief.md").unlink(missing_ok=True)
    done.append("xoá cache context-brief (chạy lại /an-context)")
    print("\n".join(f"✓ {d}" for d in done))
    print("→ Tiếp: /an-docs init (sinh tài liệu nghiệp vụ) rồi `blueprint.py business`")
    return 0


def business(a: argparse.Namespace) -> int:
    missing = [d for d in a.doc if not (ROOT / d).is_file()]
    if missing:
        print("Không thấy file: " + ", ".join(missing), file=sys.stderr)
        return 1
    done = []
    # Business map §1: everything between the heading and "Quy trình đã có màn:" is
    # owned by this command, so re-running replaces it instead of stacking text.
    links_from_map = ", ".join(f"[`{d}`](../../{d})" for d in a.doc)
    block = f"{a.summary.strip()}\n\nNghiệp vụ gốc (đọc trước khi build màn mới): {links_from_map}.\n\n"
    text = read(BUSINESS_MAP)
    new, n = re.subn(r"(## 1\. Bức tranh chung\n\n).*?(?=Quy trình đã có màn:)",
                     lambda m: m.group(1) + block, text, count=1, flags=re.S)
    if not n:
        print(f"Không thấy §1 'Bức tranh chung' trong {BUSINESS_MAP}", file=sys.stderr)
        return 1
    write(BUSINESS_MAP, new)
    done.append("business map §1 (tóm tắt + nguồn nghiệp vụ)")

    links_from_root = ", ".join(f"[{d}]({d})" for d in a.doc)
    row = f"{AGENTS_ROW} {links_from_root} |"
    agents = read("AGENTS.md")
    if AGENTS_ROW in agents:
        agents = re.sub(re.escape(AGENTS_ROW) + r"[^\n]*", lambda _m: row, agents, count=1)
    else:
        anchor = "| Nghiệp vụ của mọi màn, vai trò × màn |"
        if anchor not in agents:
            print("Không thấy bảng §1 của AGENTS.md", file=sys.stderr)
            return 1
        agents = agents.replace(anchor, row + "\n" + anchor, 1)
    write("AGENTS.md", agents)
    done.append("AGENTS.md §1: dòng nghiệp vụ gốc")

    if a.description and set_description(a.description):
        done.append("siteConfig.description")
    (ROOT / ".claude/session-state/context-brief.md").unlink(missing_ok=True)
    print("\n".join(f"✓ {d}" for d in done))
    return 0


def verify(a: argparse.Namespace) -> int:
    bad = 0
    checker = str(ROOT / ".claude/scripts/check-screen-specs.py")
    targets = ["docs/screens", "docs/design-patterns/reuse-catalog.md", "docs/source-inventory.md", "AGENTS.md"]
    r = subprocess.run([sys.executable, checker, *targets], cwd=ROOT)
    bad += r.returncode != 0
    left = [f"{f}: `{ph}`" for f, phs in PLACEHOLDERS.items() if (ROOT / f).exists()
            for ph in phs if ph in read(f)]
    if left:
        print("Còn chữ của template:\n  " + "\n  ".join(left))
        bad += 1
    if "Nghiệp vụ gốc" not in read(BUSINESS_MAP):
        print("Chưa nối tài liệu nghiệp vụ → /an-docs init rồi `blueprint.py business`")
        bad += 1
    brief = subprocess.run([sys.executable, str(ROOT / ".claude/skills/an-context/scripts/context-brief.py"), "status"],
                           cwd=ROOT, capture_output=True, text=True).stdout.strip()
    print(f"an-context cache: {brief}" + ("" if brief == "fresh" else "  → chạy /an-context để tạo brief"))
    if not a.skip_tsc:
        r = subprocess.run(["pnpm", "exec", "tsc", "--noEmit", "--incremental", "false"], cwd=ROOT)
        bad += r.returncode != 0
    print("VERIFY", "FAIL" if bad else "OK")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    i = sp.add_parser("init")
    i.add_argument("--slug", required=True)
    i.add_argument("--name", required=True)
    i.add_argument("--company", default="")
    i.add_argument("--url", default="")
    i.add_argument("--description", default="")
    i.add_argument("--scope", default="none")
    i.add_argument("--drop-migration", action="store_true")
    b = sp.add_parser("business")
    b.add_argument("--doc", action="append", required=True, help="đường dẫn từ gốc repo; lặp lại được")
    b.add_argument("--summary", required=True)
    b.add_argument("--description", default="")
    v = sp.add_parser("verify")
    v.add_argument("--skip-tsc", action="store_true")
    a = ap.parse_args()
    return {"init": init, "business": business, "verify": verify}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
