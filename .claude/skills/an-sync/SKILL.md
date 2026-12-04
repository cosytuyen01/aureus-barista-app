---
name: an-sync
description: "Đồng bộ kit (.claude/, khuôn tài liệu) và code dùng chung (src/components, src/hooks, src/lib) giữa template và các dự án, bằng bí danh repo. Dùng khi: 'đưa file X từ dự án về template', 'kéo kit mới xuống dự án', 'so dự án với template', 'đồng bộ code dùng chung'. Bọc .claude/scripts/sync-kit.mjs; hỏi trước khi ghi; kiểm sau khi ghi; không commit."
argument-hint: "status|push|pull|diff <bí danh|all> [đường dẫn…] [--code]"
---

# an-sync — đồng bộ template ↔ dự án

Bọc `.claude/scripts/sync-kit.mjs` (luật phân loại, phạm vi: `.claude/scripts/README.md`). Người dùng không cần nhớ đường dẫn hay cờ.

## Bước 0 — Đường dẫn repo

Đọc `~/.claude/sync-targets.json`:

```json
{
  "template": "<thư mục template FE>",
  "templates": { "fe": "<thư mục template FE>" },
  "projects": {
    "eco-farm": "<…>",
    "be-engloop": { "path": "<…>", "template": "fe", "manifest": ".claude/kit-manifest.be-shared.json" }
  }
}
```

- Mục dự án là **chuỗi** (đường dẫn, dùng `template` gốc và manifest mặc định) hoặc **object** `{ path, template, manifest }`: `template` là khoá trong `templates`, `manifest` là hồ sơ kit nằm trong template đó.
- Dự án có `manifest` riêng (vd backend nhận phần kit chung) → **không có code dùng chung**: từ chối `--code` / đường dẫn `src/` và nói rõ lý do (khác stack).
- Bí danh lạ / file chưa có → hỏi người dùng đường dẫn, **thêm vào file** rồi tiếp tục.
- `all` = mọi dự án trong `projects`; với `--code` bỏ qua dự án có `manifest` riêng.
- Luôn chạy script **của template** với `--template`, thêm `--manifest` khi mục dự án có:
  ```bash
  node "<template>/.claude/scripts/sync-kit.mjs" <lệnh> "<dự án>" --template "<template>" [--manifest <hồ sơ>] [--code] [--only …]
  ```

## Bước 1 — Hiểu yêu cầu

| Người dùng nói | Lệnh | Phạm vi |
|---|---|---|
| "so / xem lệch" | `status` | kit, thêm `--code` nếu nhắc code / `src/` |
| "kéo / đẩy … xuống dự án" | `push` | |
| "đưa … về template" | `pull` + `--only` | |
| "xem khác gì" | `diff` + `--only` (1 file) | |

Đường dẫn bắt đầu bằng `src/` → tự thêm `--code`. Đường dẫn trong `src/features/` hoặc `src/components/ui/` **không thuộc phạm vi** → nói rõ, đề nghị chép tay phần dùng chung.

**Trước khi chạy:** kiểm `git status` ở repo **nguồn** (template khi push, dự án khi pull). Có thay đổi chưa commit ở đúng file → báo: script so theo lịch sử git, file chưa commit dễ thành DIVERGED; đề nghị commit trước (không tự commit).

## Bước 2 — Chạy thử, báo, hỏi

1. Chạy lệnh **không** `--write`.
2. Báo gọn theo nhãn:

   | Nhãn | Nghĩa |
   |---|---|
   | A | dự án chưa có — push thêm |
   | BEHIND | dự án còn bản cũ — push an toàn |
   | AHEAD | dự án mới hơn — nên pull về template |
   | DIVERGED | hai bên cùng sửa — xem diff |
   | P | chỉ dự án có |

3. File DIVERGED cần ghi → chạy `diff`, tóm tắt khác biệt bằng lời (thêm / bỏ prop, export, logic); chỉ ra phần nào là riêng dự án (tên dự án, nghiệp vụ, đường dẫn riêng) — phần đó **không** được kéo về template.
4. Hỏi xác nhận (AskUserQuestion) trước khi chạy `--write`. File AHEAD/DIVERGED khi push chỉ ghi khi người dùng chọn đích danh (`--only`).

## Bước 3 — Ghi và kiểm

Chạy lại với `--write`, rồi kiểm **ở repo vừa bị ghi**:

| Phạm vi | Kiểm |
|---|---|
| kit | `node --test .claude/hooks/__tests__/*.test.cjs` |
| code | `pnpm exec tsc --noEmit --incremental false` → `pnpm exec vitest run` → `pnpm lint` (file đã ghi) |

Với code:
- tsc báo chỗ gọi vỡ → sửa chỗ gọi ở repo đó (đổi props / export). Tsc **không** báo prop thừa trên JSX → grep tên component đã đổi props.
- Khoá i18n mới mà repo chưa có → thêm vào **mọi** `messages/{locale}.json` trong `project.inlang/settings.json` (lấy chữ từ repo nguồn). Không tạo locale nằm ngoài danh sách đó.
- Pull về template xong → `/an-docs sync` ở template (dòng `reuse-catalog.md`, hồ sơ màn liên quan).

## Bước 4 — Báo cáo (≤ 10 dòng)

```text
an-sync <lệnh> <bí danh> [--code]
Đã ghi: … · Giữ lại cần duyệt: …
Kiểm: tsc … · vitest … · lint … (hoặc test hook)
Còn lại: sửa tay … | không có
Chưa commit. Bước tiếp: … (vd push xuống dự án khác)
```

## Không làm

Không commit, không xoá file, không `--force` khi chưa hỏi, không ghi file trong `projectOwned` hay ngoài phạm vi, không mở trình duyệt.
