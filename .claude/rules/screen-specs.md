# Hồ Sơ Màn Hình (Screen Specs)

Mỗi màn đã build có một hồ sơ ở `docs/screens/<slug>.md`, theo mẫu `docs/design-patterns/screen-spec-template.md`. Hồ sơ cho biết màn làm gì, dùng gì và gọi API nào, để AI tái dùng mà không phải đọc lại từng file code.

## Trước khi build hoặc sửa màn

1. Đọc `docs/screens/README.md` (mục lục), chọn các màn cùng họ (list, detail, form, map…) hoặc cùng domain.
2. Đọc hồ sơ của các màn đó, ưu tiên mục 2 (tái sử dụng) và mục 6 (bẫy). Chỉ mở code khi hồ sơ không đủ, hoặc khi sắp sửa đúng chỗ đó.
3. Hồ sơ có dòng "Đối chiếu code tới commit". Nếu file liên quan đã đổi sau commit đó (`git log <sha>..HEAD -- <path>`) thì đối chiếu lại code trước khi tin hồ sơ.

## Sau khi build hoặc sửa màn

Chạy `/an-docs sync` (quy trình ở `.claude/skills/an-docs/references/sync-workflow.md`): script `docs-sync-map.py` chỉ ra tài liệu cần xem, `check-screen-specs.py` kiểm đường dẫn / export / link. Nội dung phải đạt:

1. Màn mới thì tạo hồ sơ. Màn có sẵn thì cập nhật đúng các mục bị ảnh hưởng, trong **cùng change** với code.
2. Thêm hoặc sửa dòng của màn ở `docs/screens/README.md`.
3. Kiểm mọi đường dẫn file và tên export trong hồ sơ còn tồn tại (`python3 .claude/scripts/check-screen-specs.py` = 0 lỗi). Không ghi tên đoán.
4. Cập nhật ngày và commit đối chiếu.
5. Component hoặc hook mới mà dùng chung được thì thêm vào `reuse-catalog.md`; hồ sơ màn chỉ trỏ tới catalog.

## Không làm

- Không chép code vào hồ sơ; chỉ ghi chữ ký hoặc tên export.
- Không ghi tham chiếu plan (số phase, mã finding) vào hồ sơ; chỉ ghi lý do ổn định.
- Khi hồ sơ mâu thuẫn với code thì code đúng: sửa hồ sơ, đừng sửa code cho khớp hồ sơ.
