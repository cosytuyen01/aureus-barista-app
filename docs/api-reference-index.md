---
report_type: api-reference-index
status: template
last_updated: 2026-10-22
---

# API Reference Index

> Điểm tra cứu endpoint duy nhất của dự án. Đọc file này **trước** khi đi tìm
> endpoint cho một chức năng. Có trong bảng mới tồn tại — không suy đoán endpoint.

File khởi điểm **để trống có chủ đích**: template chưa nối backend nào, dữ liệu
hiện do mock service của từng module cung cấp (cờ `NEXT_PUBLIC_USE_MOCK_AUTH` +
`NEXT_PUBLIC_USE_MOCK`, mặc định `true`). Khi nối backend thật: đặt
`API_PROXY_TARGET`, tắt hai cờ mock, rồi ghi từng endpoint đã tích hợp vào bảng.

## Endpoint đã tích hợp

| Endpoint | Module | Method | Nguồn (đặc tả / service FE) | Trạng thái |
| --- | --- | --- | --- | --- |
| — | — | — | — | — |

## Cách thêm một dòng

1. Xác định endpoint từ đặc tả backend (`docs/api/api-*.md` hoặc tài liệu BE).
   Soạn đặc tả mới theo mẫu `docs/api/templates/` (`TEMPLATE-CRUD.md`,
   `TEMPLATE-ENUM.md`).
2. Ghi **đường dẫn trần** của backend (không kèm `/api/proxy`), module FE chịu
   trách nhiệm, HTTP method, nguồn (file đặc tả + service FE, ví dụ
   `src/modules/app/users/services/`), và trạng thái (`mock` / `đã tích hợp` / `đang làm`).
3. Một endpoint một dòng. Endpoint bỏ khỏi tích hợp thì xoá hẳn dòng — không giữ
   chú thích "đã gỡ".
