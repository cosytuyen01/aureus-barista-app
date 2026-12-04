<!-- BEGIN:tanstack-start-agent-rules -->
# This app runs on TanStack Start, not Next.js

Routing, data loading and server code follow TanStack Start and TanStack Router: file routes in `src/routes/`, `beforeLoad`/`loader` instead of server components, `createServerFn` instead of route handlers, `*.server.ts` for server-only modules. APIs move fast; before writing code, read the installed version's README in `node_modules/@tanstack/react-start` and the official docs at https://tanstack.com/start and https://tanstack.com/router. Heed deprecation notices.
<!-- END:tanstack-start-agent-rules -->

# <Tên dự án> — agent entrypoint

> File khung của template. `/an-blueprint init` điền tên dự án và phần nghiệp vụ; giữ các mục chung.

Đọc theo thứ tự. Không copy nguyên văn các file khác vào đây. Phiên mới, trước khi build / sửa màn hoặc lập plan: `/an-context "<việc sắp làm>"`.

## 1. Đọc gì, khi nào

| Bạn đang làm gì | Đọc file này |
|---|---|
| Build / sửa một màn: xem màn cũ làm gì, dùng gì, gọi API nào | [docs/screens/README.md](docs/screens/README.md) (quy tắc: `.claude/rules/screen-specs.md`) |
| Nghiệp vụ của mọi màn, vai trò × màn | [docs/screens/screen-business-map.md](docs/screens/screen-business-map.md) |
| Tìm pattern UI / layout để tái dùng | [docs/design-patterns/reuse-catalog.md](docs/design-patterns/reuse-catalog.md) |
| Route → screen → họ màn, giữ / xoá | [docs/source-inventory.md](docs/source-inventory.md) |
| Viết service / gọi API | [docs/api-reference-index.md](docs/api-reference-index.md) |
| Đặt state (server / UI / context / local) | [docs/adr-001-state-boundary.md](docs/adr-001-state-boundary.md) |
| Ranh giới module, auth flow | [docs/system-architecture.md](docs/system-architecture.md) |
| Quy ước code, naming, error, i18n | [docs/code-standards.md](docs/code-standards.md) |
| Mục lục tài liệu đầy đủ | [docs/README.md](docs/README.md) |

Mặc định (không cần hỏi): tái dùng pattern có sẵn, sửa file hiện tại thay vì tạo bản `v2` / `enhanced`, giữ nguyên hành vi nghiệp vụ.

## 2. Nguồn sự thật

- **Code > tài liệu.** Nếu mâu thuẫn, đọc code rồi sửa tài liệu trong cùng change.
- **Route chỉ là chỉ báo.** Sidebar / menu (`src/config/nav/`) không bảo chứng route tồn tại — kiểm tra file trong `src/routes/`.
- **Contract API** nằm ở repo BE; `docs/api-reference-index.md` là bản đồ endpoint → service → caller của FE.

## 3. Giữ gì

- **Route tương thích** (`app/*`, `dev/*`) — bookmark cũ vẫn phải mở được.
- **`src/components/ui`** — shadcn `base-mira`, không sửa tay; regenerate qua toolchain.
- **Điểm chọn mock / API** chỉ ở barrel `src/features/*/services/index.ts`.

## 4. Ranh giới module

```
route → screen → component/hook → service → API
```

- Feature được dùng **component** công khai của domain khác — hợp lệ.
- **Global shared UI không được import hook / state của feature.**
- State theo [ADR-001](docs/adr-001-state-boundary.md): Query (server) → Zustand (UI) → Context (tree) → local.
- Dự án có chia phạm vi dữ liệu (tenant) → query key **phải** qualify khoá phạm vi; template mặc định không chia.

## 5. Điều không tự ý làm

- Không mở rộng quyền (role / scope) khi refactor.
- Không đổi payload API hoặc hợp đồng BE.
- Không tạo song song hệ thống button / card / input / table.
- Không commit `.env`, credentials, hay nội dung trong `plans/` (trừ `plans/templates/*`).
- Không tự mở trình duyệt / preview để kiểm; hỏi trước (`CLAUDE.md` → "Kiểm runtime / trình duyệt").

## 6. Vệ sinh

- `pnpm lint` + `pnpm typecheck` trước commit; test trước push.
- Copy user-facing qua `@/lib/i18n`. Danh sách locale sản phẩm là `baseLocale` + `locales` trong `project.inlang/settings.json`. Thêm chuỗi thì sửa mọi `messages/{locale}.json` trong danh sách đó, cùng một change. Danh sách chỉ có locale gốc thì không tạo file hay nội dung locale khác. Thêm hoặc gỡ locale bằng `/an-i18n`.
- Sau khi build / sửa màn: `/an-docs sync` trước commit.
- Comment giải thích **ý nghĩa ổn định**, không tham chiếu số phase / mã finding.
- Conventional Commits; không dùng `chore` / `docs` cho thay đổi trong `.claude/`.

## 7. Nguồn chi tiết theo agent

- Claude Code: [CLAUDE.md](CLAUDE.md) + `.claude/rules/*`.
- Skill: `.claude/skills/` — xem [docs/ai/skill-catalog.md](docs/ai/skill-catalog.md).
- Kit `.claude/` đồng bộ với template qua `node .claude/scripts/sync-kit.mjs` (`.claude/kit-manifest.json`).
