---
name: an-docs
description: "Analyze codebase and manage project documentation — init, update, summarize, sync. Use sync after building or editing a screen/feature to record the change in docs/screens, reuse-catalog, source-inventory and api-reference-index."
argument-hint: "init|update|summarize|sync [--base <ref>]"
---

# Documentation Management

Analyze codebase and manage project documentation through scouting, analysis, and structured doc generation.

## Default (No Arguments)

If invoked without arguments, use `AskUserQuestion` to present available documentation operations:

| Operation   | Description                            |
| ----------- | -------------------------------------- |
| `init`      | Analyze codebase & create initial docs |
| `update`    | Analyze changes & update docs          |
| `summarize` | Quick codebase summary                 |
| `sync`      | Record code changes into docs (inline) |

Present as options via `AskUserQuestion` with header "Documentation Operation", question "What would you like to do?".

## Subcommands

| Subcommand           | Reference                          | Purpose                                            |
| -------------------- | ---------------------------------- | -------------------------------------------------- |
| `/an-docs init`      | `references/init-workflow.md`      | Analyze codebase and create initial documentation  |
| `/an-docs update`    | `references/update-workflow.md`    | Analyze codebase and update existing documentation |
| `/an-docs summarize` | `references/summarize-workflow.md` | Quick analysis and update of codebase summary      |
| `/an-docs sync`      | `references/sync-workflow.md`      | Map changed files → docs, update affected sections, check with script; no subagent, no commit |

## Routing

Parse `$ARGUMENTS` first word:

- `init` → Load `references/init-workflow.md`
- `update` → Load `references/update-workflow.md`
- `summarize` → Load `references/summarize-workflow.md`
- `sync` → Load `references/sync-workflow.md`
- empty/unclear → AskUserQuestion (do not auto-run `init`)

## Shared Context

Documentation lives in `./docs` directory:

```
./docs
├── README.md                       # mục lục theo việc cần làm
├── screens/                        # hồ sơ từng màn + README (họ màn, màn chuẩn ⭐) + screen-business-map.md
├── design-patterns/
│   ├── reuse-catalog.md            # component / hook / layout dùng chung
│   └── screen-spec-template.md     # mẫu hồ sơ màn
├── source-inventory.md             # route → screen, overlay, giữ / xoá
├── api-reference-index.md          # endpoint → service → caller
├── project-overview-pdr.md
├── code-standards.md
├── codebase-summary.md
├── design-guidelines.md
├── deployment/                      # VPS, PM2, Nginx, SSL and operations
├── system-architecture.md
└── project-roadmap.md
```

Use `docs/` directory as the source of truth for documentation. Ownership of each file: `CLAUDE.md` → "Documentation boundary".

**IMPORTANT**: **Do not** start implementing code.
