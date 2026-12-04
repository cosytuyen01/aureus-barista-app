# Danh mục Skills

> **Nguồn:** Scan thực tế từ `.claude/skills/` — 76 skills + 3 special folders
> **Cập nhật:** 2026-06-20

---

## 1. 🔧 Workflow & Điều phối (Core)

| Skill | Mô tả |
|-------|-------|
| `brainstorm` | Brainstorm giải pháp với phân tích trade-off, thẳng thắn |
| `an-plan` | Thiết kế kiến trúc, tạo kế hoạch triển khai chi tiết |
| `an-blueprint` | Dựng dự án mới từ template: `init` (điền tên/công ty/URL → `/an-docs init` sinh nghiệp vụ từ tài liệu thô → `business` nối vào khung tài liệu) + `verify` (kiểm tài liệu, chữ template còn sót, tsc) |
| `an-sync` | Đồng bộ kit + code dùng chung template ↔ dự án theo bí danh (`~/.claude/sync-targets.json`): `status` / `diff` / `push` / `pull`, phân loại BEHIND/AHEAD/DIVERGED, hỏi trước khi ghi, kiểm sau khi ghi |
| `an-context` | Nạp ngữ cảnh đầu phiên: brief cố định ≤ 25 dòng (nghiệp vụ, họ màn → màn chuẩn, ranh giới, catalog khớp việc), cache theo nội dung tài liệu |
| `cook` | Thực thi feature theo plan; verify inline, reviewer chỉ khi > 400 dòng / > 8 file, docs qua `/an-docs sync`, không tự commit |
| `an-fix` | Sửa bugs, errors, test failures, CI/CD issues |
| `an-scenario` | Sinh edge cases và test scenarios (12 dimensions) |
| `an-predict` | 5 chuyên gia debate proposed changes trước khi implement |
| `an-verify` | Verify kết quả bằng fresh evidence |
| `an-git` | Git operations — commit, PR, push, merge |
| `ship` | Ship pipeline: merge → test (inline) → review (theo ngưỡng / `--review`) → docs sync → commit → PR; journal chỉ với `--journal` |
| `task-decomposer` | Phân tích requirement, chia task sprint-ready theo role |

---

## 2. 🎨 UI / Frontend

| Skill | Mô tả |
|-------|-------|
| `ui-builder` | Hub skill components, pages, modules (viết cho Next.js — repo này chạy TanStack Start: dùng kèm `tanstack` cho route/server function) |
| `ui-styling` | Style với shadcn/ui (Base UI + Tailwind CSS) |
| `frontend-design` | Tạo UI từ mockup/screenshot/video |
| `ui-ux-pro-max` | Design intelligence — color, font, layout, 50+ styles |
| `react-best-practices` | React performance optimization (phần riêng Next.js không áp dụng) |
| `chrome-devtools` | Browser automation với Puppeteer |
| `agent-browser` | Browser automation (AI-optimized, long sessions) |
| `web-frameworks` | Next.js App Router, RSC, SSR, Turborepo — không dùng cho repo này (đã bỏ Next.js) |
| `web-design-guidelines` | Review UI accessibility & UX compliance |
| `color-expert` | Color theory, naming, spaces, palettes |

---

## 3. 🔍 Code Quality & Review

| Skill | Mô tả |
|-------|-------|
| `code-review` | Review code quality, edge case detection |
| `an-test` | Chạy unit/integration/e2e/UI tests |
| `an-security` | Deep security audit (STRIDE + OWASP) |
| `security-scan` | Quick secrets/dependency/pattern scan |
| `simplify` | Simplify & refactor code |
| `an-debug` | Debug có hệ thống, root cause analysis |

---

## 4. 📚 Documentation

| Skill | Mô tả |
|-------|-------|
| `an-docs` | Analyze codebase, quản lý docs (init/update/summarize/sync — `sync` ghi thay đổi code vào hồ sơ màn + catalog, kiểm bằng script) |
| `an-i18n` | Locale sản phẩm: `status` / `add` / `sync` / `remove` theo `project.inlang/settings.json` |
| `docs-seeker` | Tìm kiếm library docs (context7.com llms.txt) |
| `mintlify` | Build documentation site với Mintlify |
| `repomix` | Đóng gói codebase cho LLM (XML/MD/plain) |
| `report-templates` | Sinh Markdown từ template |
| `markdown-novel-viewer` | Xem markdown dạng sách (HTTP server) |
| `watzup` | Review changes, wrap-up session |
| `retro` | Sprint retrospective từ git metrics |

---

## 5. 🚀 Deployment & Infrastructure

| Skill | Mô tả |
|-------|-------|
| `deploy` | Deploy đến mọi platform (Vercel, Netlify, Railway...) |
| `devops` | Docker, Kubernetes, CI/CD, GitOps, Cloudflare |

---

## 6. 🔧 Project & Team

| Skill | Mô tả |
|-------|-------|
| `team` | Orchestrate Agent Teams cho collaboration |
| `worktree` | Tạo isolated git worktree |
| `issue` | Tạo GitHub issues từ ngôn ngữ tự nhiên |
| `journal` | Viết journal entries cho session |
| `find-skills` | Khám phá và cài đặt skills mới |
| `scout` | Fast codebase search |
| `plans-kanban` | Xem dashboard plans với kanban |
| `project-management` | Track progress, update plans, task hydration |
| `project-organization` | Tổ chức files và directories |

---

## 7. 🤖 AI / Specialized Tech

| Skill | Mô tả |
|-------|-------|
| `ai-multimodal` | Analyze/generate images, audio, video (Gemini, Imagen 4, Veo 3) |
| `context-engineering` | Optimize context, token consumption |
| `threejs` | 3D web apps (WebGL/WebGPU), 556 examples |
| `remotion` | Video creation in React |
| `mermaidjs-v11` | Tạo diagrams (flowcharts, sequence, ER...) |
| `tanstack` | TanStack Start (framework của repo), Form, AI — route, loader, server function |
| `bootstrap` | Bootstrap projects mới |
| `research` | Research technical solutions |

---

## 8. 🛠️ Tools & Platform

| Skill | Mô tả |
|-------|-------|
| `mcp-builder` | Build MCP servers (FastMCP, Node/TS) |
| `mcp-management` | Manage MCP servers |
| `use-mcp` | Execute MCP tools |
| `skill-creator` | Create/update Claude skills |
| `sequential-thinking` | Step-by-step analysis có revision |
| `problem-solving` | Systematic problem-solving techniques |
| `an-ask` | Trả lời câu hỏi kỹ thuật |
| `an-help` | AgentNet usage guide |
| `an-loop` | Autonomous iterative optimization loop |

---

## 9. 💼 Business Analysis

| Skill | Mô tả |
|-------|-------|
| `ba` | BA — thu thập yêu cầu, user stories, acceptance criteria |

---

## 10. ⚙️ Utility / Meta

| Skill | Mô tả |
|-------|-------|
| `coding-level` | Set coding experience level (0-5) |

---

## 11. 📁 Special Folders (không phải skill)

| Folder | Ghi chú |
|--------|---------|
| `common/` | Shared resources folder |
| `document-skills/` | Document office files (Word, PDF, Excel...) |
| `_shared/` | Shared utilities |

---

## ⚠️ Overlaps đáng lưu ý

| Cặp | Trùng lặp |
|-----|-----------|
| `an-fix` ↔ `cook` | Bug vs feature — cả hai đều implement |
| `code-review` ↔ `an-verify` | Review code vs verify claim |
| `deploy` ↔ `devops` | Auto-detect platform vs complex infra |
| `an-test` ↔ `web-testing` | Test execution vs test strategy |
| `an-debug` ↔ `an-fix` | Debug analysis vs fix implementation |
| `project-management` ↔ `plans-kanban` | Progress tracking vs kanban view |

---

## Hub Skills

Một số skill đóng vai trò **hub** — gọi các spoke skills khác:

### `ui-builder` — Frontend Hub
```
Input: mockup/screenshot → frontend-design (visual) → ui-builder (implement)
Input: spec/text → ui-builder trực tiếp
Input: bug → ui-builder trực tiếp (skip spokes)
Trong quá trình implement:
  ├── cần shadcn API? → ui-styling
  ├── perf concern? → react-best-practices
  ├── external lib? → docs-seeker
  └── Route / loader / server function / vite config? → tanstack
```

### `an-plan` — Planning Hub
```
Subcommands:
  ├── archive — archive plans + write journal
  ├── red-team — adversarial plan review
  └── validate — critical questions interview
Modes: --auto, --fast, --hard, --parallel, --two
```

---

## Activation Matrix (từ skill-domain-routing.md)

### Frontend / UI
```
User muốn...
├── Replicate mockup/screenshot/video → /frontend-design
├── Build React/TS components        → /ui-builder
├── Style với Tailwind + shadcn     → /ui-styling
├── Chọn color/font/layout          → /ui-ux-pro-max
├── Audit UI accessibility/UX       → /web-design-guidelines
├── React performance patterns      → /react-best-practices
├── Build 3D / WebGL / Three.js     → /threejs
└── Programmatic video với Remotion → /remotion
```

### Workflow Skills
```
/an-plan     → Tạo implementation plan
/an-cook     → Execute theo plan
/an-fix      → Debug và fix issues
/an-brainstorm → Brainstorm trước khi plan
/an-scenario  → Generate edge cases
/an-predict   → 5 experts debate changes
```

### Testing
```
├── Run tests, coverage, TDD        → /an-test
├── Test strategy + runner          → /web-testing
└── Verify fix works in browser     → /an-verify
```

### Documentation
```
├── Update project docs             → /an-docs
├── Search library docs             → /docs-seeker
├── Build docs site                 → /mintlify
├── Xem long-form docs/RFCs         → /markdown-novel-viewer
├── Session hand-off / EOD          → /watzup
└── Sprint retrospective            → /retro
```

### Browser / Chrome
```
├── Real Chrome profile (MCP)       → /an-chrome-profile
├── Puppeteer CLI scripts           → /chrome-devtools
├── Browser automation (no cookies) → /agent-browser
└── Drive user's real Chrome        → /chrome-profile
```

### Security
```
├── STRIDE/OWASP deep audit         → /an-security
├── Quick secrets/vuln scan         → /security-scan
└── OSINT / threat-intel            → /cti-expert
```