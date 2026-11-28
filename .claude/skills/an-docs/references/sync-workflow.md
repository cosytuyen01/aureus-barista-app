# Sync Workflow — ghi thay đổi code vào tài liệu

Dùng sau khi build hoặc sửa màn / tính năng, trước khi commit. Chạy **inline** trong phiên hiện tại: không spawn `docs-manager`, không chạy `validate-docs.cjs`, không commit, không mở trình duyệt.

Args: `/an-docs sync [--base <ref>]` — mặc định so với `HEAD` (thay đổi chưa commit + file mới). Dùng `--base main` khi muốn đồng bộ cả nhánh.

## Bước 1 — Lấy danh sách tài liệu cần xem (script)

```bash
python3 .claude/scripts/docs-sync-map.py [--base <ref>]
```

Output là bảng `Tài liệu cần xem | Đã sửa? | File code`. Chỉ làm việc với các dòng trong bảng; mục "Không map" thì tự quyết có cần ghi không (thường là không).

Không có dòng nào → báo "Không có tài liệu cần cập nhật" và dừng.

## Bước 2 — Cập nhật đúng mục bị ảnh hưởng

Với mỗi tài liệu, đọc diff của các file code trong dòng đó (`git diff <base> -- <file>`), rồi chỉ sửa phần liên quan:

| Tài liệu | Sửa gì |
|---|---|
| `docs/screens/<slug>.md` | Mục 1 khi quyền / luồng / phạm vi dữ liệu (tenant) đổi; mục 2 khi thêm hoặc bỏ thứ tái dùng; mục 3 khi cấu trúc file đổi; mục 4 khi endpoint / hook query đổi; mục 5 khi state đổi; mục 6 khi có bẫy hoặc quyết định mới; mục 7 khi việc còn thiếu đã xong hoặc phát sinh. Luôn cập nhật dòng `Cập nhật: <ngày> · Đối chiếu code tới commit \`<sha>\`` |
| `NEW SPEC …` | Tạo `docs/screens/<slug>.md` từ `docs/design-patterns/screen-spec-template.md`; đọc hồ sơ màn chuẩn ⭐ cùng họ trước để ghi mục 2 nhất quán |
| `docs/screens/README.md` | Thêm / sửa / xoá dòng của màn |
| `docs/screens/screen-business-map.md` | Màn mới hoặc bị xoá thì cập nhật bảng bước × màn và vai trò × màn |
| `docs/source-inventory.md` | Route mới / xoá ở §2 (route → screen) |
| `docs/design-patterns/reuse-catalog.md` | Export dùng chung mới (≥ 2 nơi dùng hoặc có chủ đích dùng chung) → thêm dòng; export bị xoá / đổi tên → sửa dòng |
| `docs/api-reference-index.md` | Endpoint FE mới gọi / bỏ gọi → sửa dòng; không suy contract từ snapshot |

Quy tắc ghi:
- Theo `.claude/rules/screen-specs.md`: không chép code, chỉ ghi chữ ký / tên export; không ghi mã phase / finding.
- Chỉ ghi điều đã thấy trong code. Không chắc → ghi "chưa xác định" và liệt kê ở bước 4.
- Đổi dòng tham chiếu `file:line` khi dòng đã dịch.

## Bước 3 — Kiểm bằng script

```bash
python3 .claude/scripts/check-screen-specs.py --stale <các file docs vừa sửa>
```

Lỗi (`path`, `line`, `export`, `link`, `commit`) → sửa rồi chạy lại tới khi `0 lỗi`. Cảnh báo `stale` ở tài liệu không nằm trong bảng bước 1 → chỉ liệt kê ở báo cáo, không tự sửa.

## Bước 4 — Báo cáo (≤ 10 dòng)

```text
Đồng bộ tài liệu — base <ref>
Đã sửa: <file> (mục …), …
Hồ sơ mới: <file> | không có
Kiểm: check-screen-specs 0 lỗi
Chưa xác định: … | không có
Chưa commit.
```
