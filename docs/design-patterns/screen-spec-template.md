# Mẫu hồ sơ màn hình (Screen Spec)

Mỗi màn có một hồ sơ ở `docs/screens/<slug>.md`, để lần build sau AI đọc hồ sơ thay vì đọc lại code. Quy tắc dùng và cập nhật nằm ở `.claude/rules/screen-specs.md`. Mục lục ở `docs/screens/README.md`.

**Bắt buộc:** mục 1 (Màn làm gì) và mục 2 (Có gì tái sử dụng được). Các mục khác ghi ngắn; mục nào không áp dụng thì ghi "Không có" chứ đừng xoá tiêu đề.

**Bằng chứng:** mọi đường dẫn file và tên export phải có thật trong code lúc ghi. Câu khẳng định về quyền, phạm vi hay contract thì kèm `file:line`.

---

````markdown
# Màn: <Tên màn>

> Route: `<url>` → `src/routes/<file>.tsx` (liệt kê mọi route dùng chung screen)
> Screen: `src/features/<area>/screens/<file>.tsx` → `<Export>`
> Cập nhật: YYYY-MM-DD · Đối chiếu code tới commit `<sha>`

## 1. Màn làm gì

**Mục đích nghiệp vụ:** 1–3 câu: ai dùng, làm việc gì, nằm ở bước nào của quy trình.

**Vai trò và quyền**

| Vai trò | Vào màn | Xem | Tạo | Sửa | Xoá | Duyệt / Từ chối | Kiểm ở đâu |
|---|---|---|---|---|---|---|---|

Ghi rõ gate nào chỉ là **ẩn nút ở UI**, gate nào BE thật sự chặn.

**Phạm vi dữ liệu** (tenant / đơn vị — ghi "Không chia phạm vi" nếu dự án không có)
- Khoá phạm vi (vd `tenantId`) lấy từ: …
- Query key: …
- Đổi phạm vi thì: …

**Luồng UI**

| Hành động | Kết quả | Mở gì (route / overlay / cấp mobile) | API |
|---|---|---|---|

## 2. Có gì tái sử dụng được

| Thứ | Loại | Đường dẫn | Export | Phạm vi | Dùng khi | Không dùng khi |
|---|---|---|---|---|---|---|

Loại: layout · component · hook · store · lib · schema.
Phạm vi:
- **Toàn app**: domain-neutral, nằm ở `src/components`, `src/hooks`, `src/lib`.
- **Domain**: component công khai của feature, feature khác được dùng.
- **Riêng màn**: đừng tái dùng, nêu lý do.

Thứ đã có trong `reuse-catalog.md` thì chỉ ghi tên và đường dẫn, không chép lại ghi chú của catalog.

## 3. Cấu trúc file

Cây ngắn: route → screen → desktop / mobile → component chính.

## 4. API

| Method | Path | Service | Hook | Ghi chú contract |
|---|---|---|---|---|

## 5. State

- Server (Query): …
- URL: …
- Store (Zustand): …
- Overlay global (`GlobalOverlays`): …

## 6. Bẫy và quyết định đã chốt

Những điều dễ làm sai, mỗi dòng kèm bằng chứng `file:line`.

## 7. Còn thiếu / chờ BE
````
