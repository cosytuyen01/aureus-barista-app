# Docs — Mục lục tra theo nhu cầu

Đọc file này **trước** khi lục `docs/`. Mỗi dòng trỏ tới tài liệu chuẩn hoặc file code thật — đọc đích trước khi khẳng định điều gì về hệ thống, đừng suy đoán từ tên file. Xác minh: 2026-11-28.

## Đang dùng — hướng dẫn hiện hành

| Nhu cầu | Đọc | Ghi chú |
| --- | --- | --- |
| Onboarding, lệnh, runtime | [../README.md](../README.md) | |
| Điểm vào chung cho agent | [../AGENTS.md](../AGENTS.md) | Phiên mới: `/an-context "<việc>"` |
| Nghiệp vụ của mọi màn, vai trò × màn | [screens/screen-business-map.md](screens/screen-business-map.md) | |
| Hồ sơ từng màn (làm gì, tái dùng gì, API, bẫy) — chọn màn chuẩn ⭐ cùng họ trước khi build | [screens/README.md](screens/README.md) | Quy tắc: `.claude/rules/screen-specs.md`; sau khi sửa: `/an-docs sync` |
| Route → screen → họ màn, overlay, giữ / xoá | [source-inventory.md](source-inventory.md) | Nguồn đúng cho "route này có thật chưa" — không suy từ `src/config/nav/` |
| Component / hook / layout dùng chung — tránh tạo trùng | [design-patterns/reuse-catalog.md](design-patterns/reuse-catalog.md) | Kiểm path còn tồn tại trước khi đưa vào plan |
| Endpoint → service → caller, mock hay API | [api-reference-index.md](api-reference-index.md) | Contract chi tiết: [api/](api/); soạn mới theo `api/templates/` |
| Ranh giới state (Query / Zustand / Context / local) | [adr-001-state-boundary.md](adr-001-state-boundary.md) | |
| Kiến trúc: portal, SSR, auth flow, request lifecycle | [system-architecture.md](system-architecture.md) | |
| Cây thư mục `src/`, entry file | [codebase-summary.md](codebase-summary.md) | |
| Quy ước code, LOC, TypeScript strict | [code-standards.md](code-standards.md) | |
| Design token, pattern component, a11y | [design-guidelines.md](design-guidelines.md) | |
| Deploy | [deployment/](deployment/README.md) | Hạ tầng, SSL tách theo loại chứng chỉ; kinh nghiệm: [vps-deploy-lessons-learned.md](vps-deploy-lessons-learned.md) |

## Mẫu và khuôn

| File | Vai trò |
| --- | --- |
| [design-patterns/screen-spec-template.md](design-patterns/screen-spec-template.md) | Khuôn hồ sơ màn |
| [design-patterns/cli-phase-template.md](design-patterns/cli-phase-template.md) | Khuôn file phase cho plan giao CLI |
| [design-patterns/codebase/](design-patterns/codebase/) | Pattern chi tiết: module, table hook, detail panel, form, confirm |
| [design-patterns/task-report/](design-patterns/task-report/), [design-patterns/api-report/](design-patterns/api-report/) | Khuôn báo cáo task / API |

## Hướng dẫn AI

| File | Vai trò |
| --- | --- |
| [ai/agent-workflow-guide.md](ai/agent-workflow-guide.md) | **Quy trình theo trường hợp** (sơ đồ): dự án mới, phiên mới, build / sửa màn, plan, sửa lỗi, tài liệu, commit, đồng bộ kit |
| [ai/skill-catalog.md](ai/skill-catalog.md) | Inventory skill + mức áp dụng |
| [ai/skill-usage-guide.md](ai/skill-usage-guide.md) | Khi nào dùng skill nào, vòng lặp chuẩn mỗi màn |

## Lịch sử

| Thư mục | Vai trò |
| --- | --- |
| [nextjs-to-tanstack-migration/](nextjs-to-tanstack-migration/) | Chuyển từ Next.js sang TanStack Start — hợp lệ khi vẫn nhắc Next.js |

## Quy ước đọc nguồn

- Tài liệu và code mâu thuẫn → **code thắng**; sửa tài liệu trong cùng change, dẫn `file:line`.
- `plans/` là local-only (gitignore, trừ `plans/templates/*`). Quyết định dài hạn phải vào doc có track.
- Kit `.claude/` đồng bộ từ template bằng `node .claude/scripts/sync-kit.mjs` (danh sách ở `.claude/kit-manifest.json`) — đừng sửa tay file kit ở dự án con mà không đưa ngược về template.
