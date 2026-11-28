---
name: an-blueprint
description: "Dựng dự án mới từ template TanStack Start: điền tên/công ty/URL, sinh tài liệu nghiệp vụ bằng /an-docs init từ tài liệu thô trong source, nối vào khung tài liệu rồi kiểm. Dùng ngay sau khi clone template. Modes: init | verify."
argument-hint: "init|verify"
---

# an-blueprint — dựng dự án mới từ template

Chạy **một lần** sau khi clone template, rồi mỗi màn theo vòng `/an-context` → build → `/an-docs sync`. Script lo phần cố định; nghiệp vụ lấy từ tài liệu trong source chứ không bắt người dùng gõ.

## `init`

### 1. Hỏi một lượt (AskUserQuestion)

- Tên dự án (hiển thị) và slug kebab-case ASCII (`package.json` name).
- Tên công ty + URL site (có `/` cuối).
- Vai trò người dùng (mặc định `Admin`, `User`).
- Có chia phạm vi dữ liệu (tenant / đơn vị) không? Không → bỏ qua.
- Xoá lịch sử `docs/nextjs-to-tanstack-migration/`? (mặc định có).
- **Tài liệu nghiệp vụ thô đặt ở đâu trong source?** (vd `docs/raw/`, `docs/business/`, file `.md` / `.docx` đã chép vào). Chưa có → ghi nhận, làm bước 3 sau.

**Không hỏi** mô tả site và tóm tắt nghiệp vụ — rút từ tài liệu ở bước 3.

### 2. Điền phần cố định

```bash
python3 .claude/skills/an-blueprint/scripts/blueprint.py init --slug <slug> --name "<Tên>" \
  --company "<công ty>" --url <https://…/> [--scope <khoá>] [--drop-migration]
```

Sửa: `package.json` name, `siteConfig` (name, copyright, authors, url), tiêu đề `AGENTS.md`, commit đối chiếu của hồ sơ → HEAD (nếu có git), xoá cache brief.

### 3. Sinh tài liệu nghiệp vụ — `/an-docs init`

Chạy `/an-docs init`, nói rõ thư mục tài liệu thô ở bước 1. Ở bước xác nhận manifest chọn **SELECTIVE**:

| File | Chọn? | Lý do |
|---|---|---|
| `docs/project-overview-pdr.md` | ✅ | Tài liệu nghiệp vụ chuẩn: vision, phạm vi, người dùng, bối cảnh |
| `docs/project-roadmap.md` | ✅ nếu tài liệu thô có lộ trình | |
| `codebase-summary.md`, `code-standards.md`, `system-architecture.md`, `design-guidelines.md`, `deployment-guide.md` | ❌ | Template đã có bản chuẩn — ghi đè là mất |

Cần tài liệu yêu cầu chi tiết hơn → `report-templates` topic `brd` (ra `docs/business/brd-<slug>.md`).

### 4. Nối nghiệp vụ vào khung tài liệu

Đọc file vừa sinh, viết **2–3 câu** tóm tắt (ai dùng, làm gì) và **1 câu** mô tả site, rồi:

```bash
python3 .claude/skills/an-blueprint/scripts/blueprint.py business \
  --doc docs/project-overview-pdr.md [--doc docs/business/brd-<slug>.md] \
  --summary "<2–3 câu>" --description "<1 câu cho site>"
```

Ghi tóm tắt + link nguồn vào `docs/screens/screen-business-map.md` §1 và một dòng "Nghiệp vụ gốc" trong bảng §1 của `AGENTS.md`, để `/an-context` đưa vào brief. Chạy lại an toàn (thay chứ không chồng).

### 5. Việc làm tay theo câu trả lời

- Vai trò khác mặc định → `src/config/roles.ts`, `CREATABLE_ROLES`, mock auth (`src/features/auth/mocks/auth-users.mock.ts`), business map §3.
- Có phạm vi dữ liệu → đổi "Dữ liệu không chia theo phạm vi" trong `CLAUDE.md`, ghi khoá vào `AGENTS.md` §4, qualify mọi query key (`*-keys.ts`). Thay đổi kiến trúc — lập plan riêng.
- Logo trong `public/`.

### 6. `verify`

## `verify`

```bash
python3 .claude/skills/an-blueprint/scripts/blueprint.py verify [--skip-tsc]
```

Kiểm hồ sơ màn + link trong `AGENTS.md`, chữ template còn sót (`My App`, `<Tên dự án>`, `Template frontend-first`, `Khung dự án Next.js`…), đã nối tài liệu nghiệp vụ chưa, trạng thái cache `an-context`, rồi `tsc --noEmit --incremental false`. `VERIFY OK` mới coi là xong.

## Sau đó

- `/an-context "<màn đầu tiên>"` → build theo màn chuẩn ⭐ cùng họ → `/an-docs sync`.
- Thay hồ sơ ⭐ mẫu (Users, Dashboard) bằng màn thật khi có: chuyển ⭐ trong `docs/screens/README.md`.
- Đồng bộ kit về sau: `node .claude/scripts/sync-kit.mjs` (xem `.claude/scripts/README.md`).

## Không làm

Không commit, không mở trình duyệt, không đổi logic `src/` ngoài các file đã nêu, không chọn "YES all" ở `/an-docs init`.
