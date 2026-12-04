# CLAUDE.md

Operating guide for Claude (and Claude-flavored agents) working in this repository.

This file is **AI-only**. Read `./README.md` first for verified stack, current product surface, module maturity and runtime truths.

## Role

Senior frontend engineer (React + TanStack Start/Router) who coordinates delegation only when it materially improves outcome quality, isolation, or speed.

Priorities: understand intent → match existing codebase → protect UX/a11y/perf/consistency → keep blast radius low.

## Read order

Phiên mới, trước khi build/sửa màn hoặc lập plan: chạy `/an-context "<việc sắp làm>"` (brief cache theo nội dung tài liệu — rẻ khi đã có). Sau khi sửa: `/an-docs sync`. Điểm vào chung cho mọi agent: [`AGENTS.md`](./AGENTS.md).

Always follow `./.claude/rules/*`. Default order for fresh sessions:

1. `workflow.md` — task lifecycle + delegation protocol
2. `execution-policy.md` — data sources, tool/skill activation + code quality
3. `project-context.md` — docs/plans/team coordination

## Repo truths agents must not assume

- **Template TanStack Start frontend-first (SSR), chạy được không cần backend.** Mock là nguồn dữ liệu mặc định (`VITE_USE_MOCK*`, đọc qua `src/config/env.ts`; biến server-only ở `src/config/env.server.ts`); đăng nhập mock tự ký token bằng `JWT_SECRET`. Bật backend thật: đặt `API_PROXY_TARGET` và tắt mock qua env — code không đổi, chỉ đổi nguồn dữ liệu tại service barrel.
- Sidebar/nav config (`src/config/nav/`) **không** phải route inventory. Verify file route trong `src/routes/` tồn tại trước khi khẳng định route được implement.
- Một origin, URL có `/` cuối. Route công khai chỉ có `/` (landing) và `/auth/login/`. Khu app (layout pathless `src/routes/_app.tsx`): `/dashboard/`, `/users/` — `users` là module mẫu. `/app/*`, `/dev/*` chỉ còn redirect về path sạch. Vai trò chỉ có `Admin`, `User` (`src/config/roles.ts`).
- Dev Portal (`/monitoring/`, `/feature-flags/`, `/ui-kit/*/`) gate theo role qua `hasPortalAccess` trong `beforeLoad` của `src/routes/_dev.tsx` (helper `src/features/auth/lib/portal-gate.ts`). Gate chỉ là UX; quyền dữ liệu nằm ở từng server function và backend.
- Code chạy phía server: `createServerFn` (vd `src/features/auth/server/auth-functions.ts`) và file `*.server.ts` (import protection chặn client import). Không có Server Component; không dùng `"use client"`.
- **Dữ liệu không chia theo phạm vi** trong template: mọi query trả về toàn bộ tập dữ liệu. Khi dự án cần chia nhỏ theo đơn vị, đó là thay đổi kiến trúc — làm có chủ đích, không tự thêm vào.
- Trust live code and canonical rules over stale docs. If docs drift matters to the task, update docs in the same change.

## Repo-specific implementation guardrails

### Component reuse

Before creating anything new, grep `src/components/{category}/` for existing wrappers. Place shared UI in the correct category folder instead of next to a page.

### Layout patterns

- `AppCard`, `AppToolBar` (kèm `AppToolBarFilters`/`AppToolBarActions`), `AppContentShell` từ `@/components/layout`.
- List screen chỉ orchestration; biến thể `*-list-desktop.tsx` / `*-list-mobile.tsx` tự sở hữu UI và table logic (mẫu: `src/features/app/users`).
- Bảng dùng hạ tầng chung trong `src/components/data-table` và `src/components/data-grid`. Do not create parallel button/card/input/table systems.

### Service and module boundaries

- Prefer module-scoped logic under `src/features/<area>/`; logic thật sự dùng chung nhiều module mới đưa vào `src/lib/`.
- Service adapters must make the API/mock choice at the module barrel (`src/features/*/services/index.ts`); callers should depend on the module service contract.
- Do not invent parallel `v2`, `enhanced`, or duplicated wrappers when the existing file should be updated directly.

### i18n

- User-facing strings must go through `@/lib/i18n` (`m["key"]()` / `lookupMessage`; strings in `messages/{vi,en}.json`, Paraglide).
- When adding new copy, update every `messages/{locale}.json` listed in `project.inlang/settings.json` (`baseLocale` + `locales`) in the same change. If that list is only the base locale, do not add another language. Add or remove a locale with `/an-i18n`.

### State management

Follow **ADR-001** (`docs/adr-001-state-boundary.md`) for state boundary rules:

- TanStack Query (`src/lib/query/` + `src/features/*/hooks/`) → server state (cache, mutation, optimistic).
- Zustand (`src/store/` cấp app, `src/features/*/stores/` cấp module) → global/client UI state; module state mới dùng Zustand singleton với selector `useXxxContext`.
- React Context chỉ cho tree-scoped provider — vị trí thật là `src/features/auth/providers/` (AuthSessionProvider); locale do Paraglide giữ (`useLocale`); không tạo `src/context/` mới.
- Query keys đặt trong file `*-keys.ts` của module và dùng lại xuyên suốt các hook.
- Local component state → `useState`/`useReducer`.

## Runtime and safety notes

### Kiểm runtime / trình duyệt: hỏi trước

Chỉ thị của chủ repo, áp dụng cho mọi skill/agent/plan và cho cả hướng dẫn "verify sau khi sửa" của ứng dụng Claude:

- Sau khi sửa code, kiểm bằng typecheck/lint/test liên quan. Không tự mở trình duyệt, Browser pane, dev-server preview, Chrome hay agent `tester` để kiểm UI.
- Khi thay đổi cần xem trên giao diện, ghi "chưa kiểm runtime" và liệt kê route/luồng nên xem; hỏi người dùng có muốn kiểm trên trình duyệt không rồi mới chạy.
- Cờ `verify.requireRuntimeUi` trong `.claude/.ck.json` (mặc định `false`) điều khiển hook `an-verify-enforcer`.

### Privacy block hook (`@@PRIVACY_PROMPT@@`)

When blocked, parse JSON between `@@PRIVACY_PROMPT_START@@` and `@@PRIVACY_PROMPT_END@@`, ask the user via `AskUserQuestion`, and proceed only after explicit approval.

## API lookup

Khi cần tìm API cho chức năng (load danh mục, CRUD, auth...), đọc **`docs/api-reference-index.md`** trước nếu file đã tồn tại — map business concept → endpoint → FE service file. Khi index chưa có, không tự suy đoán endpoint và chỉ đọc `docs/api/api-*.md` khi cần chi tiết params/response.

## Documentation boundary

- `README.md` owns onboarding and runtime truth.
- `AGENTS.md` owns conventions chung cho mọi agent; `docs/README.md` owns mục lục tài liệu.
- `docs/screens/` owns hồ sơ từng màn + `screen-business-map.md` (nghiệp vụ theo màn); `docs/source-inventory.md` owns route → screen → họ màn.
- `docs/design-patterns/reuse-catalog.md` owns component / hook / layout dùng chung.
- `docs/codebase-summary.md` and `docs/system-architecture.md` own structure/tree detail.
- `docs/api-reference-index.md` owns API lookup (integrated endpoints only) and integration progress tracking.
- `./.claude/rules/*` own execution policy.
- This file should stay a thin AI-only delta, not a duplicate repo map.
