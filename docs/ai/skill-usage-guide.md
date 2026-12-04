# Skill Usage Guide


> Quy trình từng trường hợp (sơ đồ luồng): [agent-workflow-guide.md](agent-workflow-guide.md).

Hướng dẫn chọn skill phù hợp cho từng loại task trong dự án.
Nguyên tắc cốt lõi: Chỉ activate skill khi nó **thay đổi kết quả** — không phải để "đủ bộ".

---

## 1. Skill Tiers

### Tier 1 — Thường xuyên dùng

| Skill | Khi nào |
|-------|---------|
| `an-context` | Đầu phiên mới / trước khi build-sửa màn hoặc lập plan: `/an-context "<việc>"` |
| `an-git` | Commit, push, PR, merge — activate mặc định cho mọi git operation |
| `an-plan` | Lập kế hoạch cho feature/bug có blast radius lớn |
| `an-fix` | Debug và fix bug có cấu trúc |
| `an-debug` | Điều tra issue, root cause analysis |
| `an-docs` | Cập nhật `docs/` khi architecture thay đổi; `sync` sau mỗi lần build/sửa màn |
| `ui-builder` | Tạo/thêm component, page, layout |
| `cook` | End-to-end feature implementation |

### Tier 2 — Theo nhu cầu

| Skill | Khi nào |
|-------|---------|
| `an-verify` | Verify completion trước khi claim done |
| `an-test` | Chạy test sau khi implement |
| `an-ask` | Hỏi kiến trúc/technical question |
| `an-security` | Security audit (STRIDE + OWASP) |
| `security-scan` | Quick secrets/dependency scan |
| `code-review` | Review code sau implementation |
| `scout` | Tìm file nhanh bằng parallel agents |
| `docs-seeker` | Tra docs external library (shadcn, MRT...) |
| `ui-styling` | Khi cần chỉnh shadcn/Base UI cụ thể |
| `tanstack` | Khi cần guidance TanStack Start: route file, `beforeLoad`/`loader`, server function |
| `react-best-practices` | Performance optimization |
| `deploy` / `devops` | Deploy lên Cloudflare/Docker/GCP |
| `mermaidjs-v11` | Vẽ diagram giải thích architecture |

### Tier 3 — Ít khi cần

| Skill | Khi nào |
|-------|---------|
| `brainstorm` | Khi có quyết định architecture thực sự cần phân tích trade-off |
| `research` | Research technology mới trước khi adopt |
| `mcp-builder` | Khi cần tích hợp external service qua MCP |
| `team` | Multi-session parallel collaboration |
| `worktree` | Parallel development trên nhiều branch |
| `an-predict` | 5 experts debate trước major feature |
| `an-scenario` | Generate edge cases trước implement |
| `an-loop` | Autonomous iterative optimization |

### Không relevant cho dự án này

- `threejs`, `remotion` — không phù hợp tech stack
- `bootstrap` — project đã setup
- `retro` — chỉ khi có sprint ceremony
- `web-frameworks` — skill Next.js; repo đã chuyển sang TanStack Start (dùng `tanstack`)
- `mintlify` — chưa có docs site
- `ba` — không có BA workflow trong repo
- `issue` — quản lý qua task-decomposer

---

## 2. UI Task → Skill Mapping

### Tạo component/page mới

```
ui-builder          →  luôn activate (structure, pattern, RSC boundary)
  ├─ docs-seeker    →  nếu cần tra shadcn/MRT API
  ├─ ui-styling     →  nếu tweak shadcn/Base UI component
  └─ an-verify      →  verify sau khi xong
```

### UI từ mockup/screenshot

```
frontend-design     →  luôn activate (image → code)
  └─ ui-builder     →  implement thực tế
```

### Sửa UI bug (sai layout, sai style)

```
(không skill mặc định)
  ├─ chrome-devtools →  nếu cần inspect DOM runtime
  └─ an-debug        →  nếu bug phức tạp, multi-file
```

Luôn thử source code trước — Grep + Read slice thường đủ. Chrome DevTools chỉ khi cần xác nhận runtime rendering.

### Tweak styling nhỏ (padding, color, responsive)

```
(không skill)
```

Thao tác trực tiếp. File đã biết, scope nhỏ — skill overhead > value.

### Data table / Admin grid phức tạp

```
ui-builder          →  structure
  ├─ docs-seeker    →  tra MRT API
  ├─ react-best-practices  →  nếu có perf concern
  └─ an-test        →  verify sorting/filter/pagination
```

### Layout / Navigation thay đổi

```
ui-builder          →  structure
  └─ tanstack       →  nếu chạm route file, layout pathless, loader, server function
```

### UI Performance (re-render, lazy load)

```
react-best-practices →  luôn activate cho perf
  └─ chrome-devtools  →  measure thực tế nếu cần
```

### UI Audit / Review chất lượng

```
code-review         →  review code quality
  └─ web-design-guidelines →  check Web Interface Guidelines compliance
```

---

## 3. Workflow Skill Selection

### Decision Flow

```
Task đến
│
├─ Bug/error/test failure?
│   └─ an-fix (tự động chọn workflow: quick/review/parallel)
│       └─ an-verify sau khi fix
│
├─ Feature mới, scope lớn?
│   └─ an-plan trước (--auto mode)
│       └─ cook theo plan
│
├─ Feature nhỏ, scope rõ?
│   └─ cook trực tiếp
│
├─ Verify claim (done/fixed/passing)?
│   └─ an-verify --strict
│
├─ Code change lớn, cần review?
│   └─ code-review
│
├─ Git operation (commit/push/PR/merge)?
│   └─ an-git
│
└─ Deploy?
    └─ deploy (auto-detect) hoặc devops (complex infra)
```

### Anti-patterns

- Stack nhiều skill cùng lúc khi không cần thiết
- Activate `chrome-devtools` để "xem thử" khi source code đã trả lời được
- Dùng `brainstorm` cho task định tính — `ui-builder` đã cover
- `an-fix` cho feature mới — dùng `cook` thay thế

---

## 4. Brainstorm — Khi nào THỰC SỰ cần

### Bản chất

`brainstorm` sinh ra để giải quyết **decision paralysis** — khi có ≥2 approaches hợp lý, mỗi approach có trade-off khác nhau, và chọn sai sẽ expensive để revert.

Nó **không phải** để: generate ideas, explain code, review code.

### Khi NÊN dùng

| Scenario | Tại sao brainstorm hợp lệ |
|----------|---------------------------|
| Chọn state management cho feature phức tạp | ≥2 patterns, mỗi cái ảnh hưởng architecture khác nhau |
| Chọn data-fetching strategy | Affects client/server boundary, caching, DX |
| Authentication flow redesign | Session vs JWT, cookie strategy — security + UX trade-offs |
| Chọn giữa SSR/SSG/ISR/CSR | Performance vs freshness vs complexity |

### Khi KHÔNG nên dùng

| Scenario | Dùng gì thay |
|----------|--------------|
| "Xem component này nên viết kiểu gì" | Làm trực tiếp — pattern đã có |
| "Tìm cách fix bug này" | `an-debug` |
| "Tối ưu render performance" | `react-best-practices` |
| "Thiết kế layout cho page mới" | `ui-builder` |

### Decision Checklist

1. **Có ≥2 approaches viable không?** Không → Không brainstorm
2. **Chọn sai có expensive revert không?** Không → Pick one, ship
3. **Codebase đã có established pattern?** Có rồi → Không brainstorm

**Pass cả 3 → dùng brainstorm. Fail 1 trong 3 → dùng tool khác.**

---

## 5. Activation Matrix

### Frontend / UI
```
├── Replicate mockup/screenshot/video → /frontend-design
├── Build React/TS components        → /ui-builder
├── Style với Tailwind + shadcn     → /ui-styling
├── Chọn color/font/layout          → /ui-ux-pro-max
├── Audit UI accessibility/UX       → /web-design-guidelines
├── React performance patterns      → /react-best-practices
└── Browser automation (Puppeteer)  → /chrome-devtools
```

### Workflow Skills
```
/an-plan     → Tạo implementation plan
/an-cook     → Execute theo plan
/an-fix      → Debug và fix issues
/an-scenario → Generate edge cases
/an-predict  → 5 experts debate changes
/an-verify   → Verify completion claims
/an-i18n     → Thêm, đối chiếu, gỡ ngôn ngữ giao diện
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
├── Puppeteer CLI scripts           → /chrome-devtools
├── Browser automation (no cookies) → /agent-browser
└── Screenshot, performance, a11y   → /chrome-devtools
```

### Security
```
├── STRIDE/OWASP deep audit         → /an-security
├── Quick secrets/vuln scan         → /security-scan
└── Deep audit với auto-fix         → /an-security --fix
```

---

## 6. Skill Overlaps

| Cặp | Trùng lặp | Chọn thế nào |
|-----|-----------|--------------|
| `an-fix` ↔ `cook` | Cả hai implement | Bug → `an-fix`, Feature → `cook` |
| `code-review` ↔ `an-verify` | Review vs verify | Review code → `code-review`, Verify claim → `an-verify` |
| `deploy` ↔ `devops` | Deployment | Auto-detect → `deploy`, Complex infra → `devops` |
| `an-test` ↔ `web-testing` | Test execution vs strategy | Chạy test → `an-test`, Plan strategy → `web-testing` |
| `an-debug` ↔ `an-fix` | Debug vs fix | Investigate → `an-debug`, Fix → `an-fix` |
| `project-management` ↔ `plans-kanban` | Progress tracking | Update → `project-management`, View → `plans-kanban` |
| `an-debug` ↔ `chrome-devtools` | Runtime investigation | Source insufficient → `chrome-devtools`, Multi-file complex → `an-debug` |

---

## 7. Hub Skills

Một số skill đóng vai trò **hub** — gọi các spoke skills khác:

### `ui-builder` — Frontend Hub
```
Input: mockup/screenshot → frontend-design → ui-builder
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

Modes: --auto (default), --fast, --hard, --parallel, --two
```

---

## 8. Scripts

### Generate Skills Catalog

```bash
python .claude/scripts/generate_catalogs.py --skills
```

### Skill Discovery

```bash
# Tìm skill cho task cụ thể
python .claude/skills/find-skills/scripts/search.py "<task>"
```

### UI-UX Pro Max (Narrow Activation)

**KHÔNG activate full skill.** Chỉ dùng `search.py`:

```bash
# DO: specific lookup, scoped output
.claude/skills/.venv/Scripts/python.exe .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>

# DON'T: full activation — 600+ lines SKILL.md
```

| When | Command |
|---|---|
| Need color palette | `search.py "saas dashboard" --domain color -n 3` |
| Need font pairing | `search.py "professional clean" --domain typography -n 3` |
| Need UX rule check | `search.py "form loading" --domain ux -n 5` |

---

## 9. Prompt Examples cho Skills phổ biến

### `an-git` — Git Operations

```bash
# Commit tất cả thay đổi với conventional commit
/an-git cm

# Tạo commit chỉ cho 1 file cụ thể
/an-git cm --files src/components/general/app-button.tsx

# Tạo PR sau khi commit
/an-git pr --title "feat: add new button component" --body "Fixes #123"

# Dry-run để xem trước
/an-git cm --dry-run

# Merge branch
/an-git merge feature/new-button --squash
```

### `an-plan` — Planning

```bash
# Plan cho feature mới (auto mode)
/an-plan thêm chức năng filter sheet trong projects page

# Plan nhanh (skip research)
/an-plan thêm pagination vào admin table --fast

# Plan với 2 approaches
/an-plan implement auth flow --two

# Hard mode với red-team
/an-plan migrate từ MRT sang TanStack Table --hard

# Archive old plans
/an-plan archive
```

### `cook` — Implementation

```bash
# Implement theo plan
/cook plans/260620-1533-feature-xyz/

# Implement feature trực tiếp
/cook thêm form validation vào product-create page

# Parallel implementation
/cook implement dashboard charts --parallel

# Fast mode (skip tests)
/cook thêm alert component --fast

# Interactive mode
/cook plans/260620-1533-feature-xyz --interactive
```

### `an-fix` — Bug Fixing

```bash
# Auto detect workflow
/an-fix "TypeError: Cannot read property 'map' of undefined"

# Quick fix (known issue)
/an-fix --quick "Button component not responding on click"

# Review mode (comprehensive)
/an-fix --review "DataGrid sorting not working after filter"

# Parallel exploration (multiple hypotheses)
/an-fix --parallel "Chart renders blank on initial load"
```

### `an-verify` — Verification

```bash
# Strict verification
/an-verify "filter sheet hoạt động đúng sau khi thêm"

# Quick check
/an-verify "page load time < 2s" --quick

# Verify fix works
/an-verify "bug #123 đã được fix"
```

### `code-review` — Code Review

```bash
# Review recent changes
/code-review

# Review specific files
/code-review src/components/data-entry/app-input.tsx

# Parallel review (faster)
/code-review codebase parallel
```

### `ui-builder` — UI Implementation

```bash
# Tạo component mới
/ui-builder tạo UserProfileCard component với avatar, tên, vai trò

# Tạo page mới
/ui-builder tạo users list page với bảng + tìm kiếm theo module mẫu users

# Thêm feature vào existing page
/ui-builder thêm filter dropdown vào users page

# Implement theo spec
/ui-builder implement notification bell với unread count badge
```

### `an-test` — Testing

```bash
# Run all tests
/an-test

# Run với coverage
/an-test --coverage

# UI test on specific URL
/an-test ui http://localhost:3000/users

# Run specific test file
/an-test src/features/app/users
```

### `an-debug` — Investigation

```bash
# Debug error
/an-debug "API returns 500 on /api/proxy/users"

# Performance investigation
/an-debug "Dashboard load time tăng 300% sau commit gần nhất"

# Multi-file investigation
/an-debug "State không sync giữa filter và chart khi chọn date range"
```

### `an-scenario` — Edge Cases

```bash
# Generate edge cases cho feature
/an-scenario thêm chức năng export Excel

# Generate từ file path
/an-scenario src/features/app/users/components/users-list-desktop.tsx
```

### `an-predict` — Expert Debate

```bash
# 5 experts debate proposed change
/an-predict "Thêm real-time update cho dashboard bằng WebSocket thay vì polling"

# Với files scope
/an-predict "Refactor auth module sang server actions" --files src/features/auth/**
```

### `an-docs` — Documentation

```bash
# Update docs sau architecture change
/an-docs update

# Init docs cho module mới
/an-docs init src/features/app/users

# Summarize current state
/an-docs summarize

# Sau khi build/sửa màn, trước commit: ghi thay đổi vào docs/screens, reuse-catalog,
# source-inventory, api-reference-index (inline, không subagent, không commit)
/an-docs sync
```

### `scout` — Code Search

```bash
# Tìm file liên quan đến auth
/scout auth

# Tìm pattern usage trong codebase
/scout "useTableCore" ext

# Quick search
/scout "AppContentShell" tsx
```

### `deploy` — Deployment

```bash
# Auto-detect và deploy
/deploy

# Deploy lên platform cụ thể
/deploy vercel production

# Deploy dev environment
/deploy cloudflare pages preview
```

### `docs-seeker` — Documentation Lookup

```bash
# Tra MUI DatePicker API
/docs-seeker @mui/x-date-pickers DatePicker

# Tra shadcn Table API
/docs-seeker shadcn table

# Tra React Query useQuery
/docs-seeker @tanstack/react-query useQuery
```

### `brainstorm` — Architecture Discussion

```bash
# Architecture decision
/brainstorm chọn giữa React Query và SWR cho data-fetching trong project

# Trade-off analysis
/brainstorm "Nên dùng Zustand hay Context cho global state của filter?"
```

---

## 10. Common Workflows

### Vòng lặp chuẩn cho mỗi màn / tính năng

```bash
/an-context "màn danh sách đơn hàng có bảng phân trang"   # 1. nạp ngữ cảnh (cache, rẻ)
# 2. build/sửa: ui-builder hoặc /an-plan → /cook
/an-docs sync                                            # 3. ghi thay đổi vào tài liệu, trước commit
```

Kiểm trên trình duyệt chỉ chạy khi người dùng đồng ý (`CLAUDE.md` → "Kiểm runtime / trình duyệt").

### Feature mới (full flow)

```bash
# 1. Plan
/an-plan thêm chức năng export CSV cho users table

# 2. Implement theo plan
/cook plans/260620-XXXX-export-csv/

# 3. Verify
/an-verify "export CSV hoạt động đúng" --strict

# 4. Review
/code-review src/features/app/users/

# 5. Commit
/an-git cm
```

### Bug fix (full flow)

```bash
# 1. Debug và fix
/an-fix "Export CSV không hoạt động khi có special characters"

/an-verify "export CSV đã fix"

/an-git cm --files src/features/app/users/lib/user-format.ts
```

### UI từ mockup

```bash
# 1. Design từ image
/frontend-design

# 2. Implement
/ui-builder tạo component theo design đã phân tích

# 3. Style refinement
/ui-styling

# 4. Verify
/an-verify "UI khớp với design"
```

### Quick hotfix

```bash
# Fast fix không plan
/an-fix --quick "Fix typo trong button text"

/an-git cm --files src/components/general/app-button.tsx
```

### UI từ API Documentation

```bash
# Tạo UI từ API doc
/ui-builder tạo users list page dựa trên docs/api/api-users.md

# Prompt chi tiết hơn:
/ui-builder thêm users list page với:
- Data source: GET /api/v1/users (query: pageNumber, pageSize, keyword, sortBy, sortOrder)
- Response: { Success, Data: [...], Message, TotalItem } — envelope phân trang PascalCase
- Columns: username, fullName, roles, isActive, createdAt
- Features: search keyword, phân trang server-side, sort server theo CreatedAt/FullName/Username
- Follow module mẫu users: AppContentShell + useUsersTable + DataTable; filter giữ trên URL (`useSearchStates`)
- API: module đã chuyển dùng server function (`server/<module>-functions.ts`, `callBackend`); module chưa chuyển gọi /api/proxy (axiosClient tự chèn)
- Auth: JWT Bearer — server đính từ cookie httpOnly

# Tạo form tạo user
/ui-builder thêm user create form với:
- POST /api/v1/auth/users (create) - required: username, password, fullName, roles (mảng 1 phần tử)
- Response: { userId }
- Lỗi validation: hiển thị qua FieldError, message là khoá i18n dịch qua resolveErrorMessage
- Follow form pattern: docs/design-patterns/codebase/form-pattern.md (react-hook-form + zodResolver, sheet wrapper FormSheet)
```

---

## 11. API → UI Prompt Templates

### Template: List Page từ API Doc

```
Tạo [module] list page dựa trên docs/api/api-[module].md

Yêu cầu:
- API endpoint: [GET /api/v1/... với query phân trang]
- Response: [shape — envelope phân trang hay mảng trần]
- Columns hiển thị: [list]
- Filters: [list — giữ trên URL qua `useSearchStates`]
- Features: [list]
- Follow module mẫu users: AppContentShell + use<X>Table + DataTable
- Auth: JWT Bearer — server function (`callBackend`) hoặc proxy /api/proxy đính từ cookie httpOnly
```

### Template: Form từ API Doc

```
Tạo [module] form dựa trên docs/api/api-[module].md

Yêu cầu:
- Create endpoint: [POST /api/v1/...]
- Update endpoint: [PUT /api/v1/.../{id}] (nếu có)
- Required fields: [list]
- Optional fields: [list]
- Validation error handling: [khoá i18n qua FieldError / resolveErrorMessage]
- Follow form pattern: docs/design-patterns/codebase/form-pattern.md (react-hook-form + zodResolver + FormSheet)
```

### Ví dụ: Users List Page

```
/ui-builder thêm users list page với:

Data source:
- Endpoint: GET /api/v1/users
- Query:
  {
    pageNumber: number,         // 1-based, default 1
    pageSize: number,           // default 20, tối đa 100
    keyword: string,            // tìm trên Username / FullName
    sortBy: "CreatedAt" | "FullName" | "Username",
    sortOrder: "asc" | "desc"   // default "desc"
  }

Response shape:
  {
    Success: true,
    Data: [{
      Id: string,
      Username: string,
      FullName: string,
      IsActive: boolean,
      CreatedAt: string,
      Roles: [{ Code: string, Name: string }]
    }],
    Message: null,
    TotalItem: number
  }

UI requirements:
- Search input cho keyword
- Table columns: username, fullName, roles, isActive, createdAt
- Sortable columns: createdAt, fullName, username (server-side)
- Pagination: pageNumber, pageSize (server-side)

Module patterns:
- Screen orchestration-only: users-list-screen.tsx
- Desktop: useUsersTable + DataTable trong AppContentShell
- Mobile: UsersListMobile + InfiniteScroller + EmptyState/FilteredEmptyState
- Filter giữ trên URL qua `useSearchStates` (users-filter-schema.ts)
```

### Ví dụ: User Create Form

```
/ui-builder thêm user create form với:

Data:
- Create: POST /api/v1/auth/users
  Request body: {
    username: string (required),
    password: string (required),
    fullName: string (required),
    roles: string[] (required, 1 phần tử — mã vai trò)
  }
  Response: { userId }

Form sections:
1. Thông tin: fullName, username, password (InputApp + FieldError)
2. Vai trò: role — AppRadioGroup variant="card", options từ useCreatableRoles()

Validation error handling:
- Lỗi Zod hiện qua FieldError với khoá i18n (dict.users.errors)
- Lỗi service hiện cuối form, message là khoá i18n qua resolveErrorMessage
```