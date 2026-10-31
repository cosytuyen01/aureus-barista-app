# Mẫu doc API — Enum

Dùng cho **endpoint chỉ trả danh sách giá trị cố định khai báo trong code (enum)**, không thêm / sửa / xóa. Vd trạng thái đơn hàng, cấp độ ưu tiên.

**Không dùng khi:**

- Dữ liệu lưu trong DB, admin sửa được.
- Lookup lấy từ bảng dữ liệu, vd danh sách người dùng cho dropdown.

Hai trường hợp này viết trong file của module, theo [TEMPLATE-CRUD.md](./TEMPLATE-CRUD.md).

## Cách dùng

1. Copy khối [Mẫu](#mẫu) ở cuối file thành `docs/api/api-{chủ thể}-{enum số nhiều}.md`, vd `api-order-statuses.md`.
2. Đổi `Order Statuses` / `order-statuses` / `OrderStatus` thành tên enum. Thay các giá trị bằng giá trị thật trong code.
3. Xóa các dòng ghi chú bắt đầu bằng `> 📝`.

## Quy chuẩn

**Giống mẫu CRUD:** cấu trúc doc, casing PascalCase, dòng Authentication, `❓`, Change Log. Xem [TEMPLATE-CRUD.md › Quy chuẩn](./TEMPLATE-CRUD.md#quy-chuẩn).

**Riêng enum:**

| Mục          | Quy chuẩn                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------- |
| Tên file     | `api-{chủ thể}-{enum số nhiều}.md`, chữ thường, nối bằng `-`. Vd `api-order-statuses.md`  |
| Đường dẫn    | `GET /api/v1/{chủ thể}-{enum số nhiều}`. Vd `/api/v1/order-statuses`                      |
| Endpoint     | Chỉ 1 endpoint, tên mục `### GetAll`                                                      |
| Response     | Mảng phẳng, mỗi phần tử gồm `Value` (số), `Code` (tên trong code), `Name` (nhãn hiển thị) |
| Thứ tự       | Theo `Value` tăng dần                                                                     |
| Lỗi          | Không có lỗi nghiệp vụ. Bảng Error Codes ghi 1 dòng `—`                                   |
| Bảng giá trị | Trong GetAll, liệt kê đủ mọi giá trị kèm ý nghĩa nghiệp vụ                                |
| Dùng ở đâu   | Trong Integration Notes, liệt kê field của API khác dùng enum này                         |
| Ổn định      | Không đổi `Value` / `Code` đã dùng. Thêm giá trị mới thì ghi Change Log và báo FE         |

**FE dùng thế nào:** API khác trả enum dạng chữ, vd `"Status": "Active"`. FE so với `Code` để lấy `Name` hiển thị.

## Dùng với AI

Câu lệnh kiểm doc và chuyển doc cũ dùng chung với mẫu CRUD: xem [TEMPLATE-CRUD.md › Dùng với AI](./TEMPLATE-CRUD.md#dùng-với-ai). Câu lệnh viết doc enum:

```text
Viết doc API cho enum [tên enum, đường dẫn file enum và controller] theo phần "Quy chuẩn" và khối "Mẫu" trong docs/api/templates/TEMPLATE-ENUM.md. Lấy giá trị và nhãn từ code; chỗ code không cho biết thì ghi "❓ Cần BE xác nhận: ...". Tìm các API khác dùng enum này để điền mục "Dùng ở đâu".
```

## Mẫu

````markdown
---
report_type: api-documentation
generated_at: "2026-10-02"
source: "src/<Project>.Api/Controllers/OrderStatusesController.cs"
---

# API Documentation: Order Statuses

## Introduction

Lookup tĩnh các trạng thái đơn hàng (enum `OrderStatus`) cho FE hiển thị dropdown / bộ lọc. Dữ liệu cố định theo enum `OrderStatus` trong domain. Controller: `OrderStatusesController`.

## General Information

| Field                 | Value                      |
| --------------------- | -------------------------- |
| API Base URL          | `https://{host}/api/v1`    |
| API Version           | v1                         |
| API Versioning        | URL path (`/api/v1/`)      |
| Authentication Method | JWT Bearer                 |
| OpenAPI / Swagger     | `/swagger/v1/swagger.json` |

## Authentication

Yêu cầu JWT Bearer token trong header `Authorization: Bearer {token}`. Người dùng đã đăng nhập mới được gọi endpoint này.

## Endpoints Summary

| Method | Endpoint                  | Auth Policy | Description                                        |
| ------ | ------------------------- | ----------- | -------------------------------------------------- |
| GET    | `/api/v1/order-statuses`  | JWT         | Lookup trạng thái đơn hàng cho dropdown / bộ lọc   |

## Error Codes

_Lookup tĩnh, chỉ trả `200 OK`. Không có lỗi nghiệp vụ._

| Code | HTTP Status | Message | Description                         |
| ---- | ----------- | ------- | ----------------------------------- |
| —    | —           | —       | Lookup tĩnh, không có lỗi nghiệp vụ |

## Resources / Endpoints

### GetAll

**Endpoint:** `GET /api/v1/order-statuses`

**Description:** Trả về mọi trạng thái đơn hàng theo enum `OrderStatus`, sắp xếp theo `Value` tăng dần.

**Authentication:** Có (JWT Bearer)

**Response Fields**

| Field | Type   | Description                              |
| ----- | ------ | ---------------------------------------- |
| Value | int    | Giá trị số trong enum                    |
| Code  | string | Tên trong code. API khác trả giá trị này |
| Name  | string | Nhãn tiếng Việt để hiển thị              |

**Example Response (200 OK):**

```json
[
  {
    "Value": 0,
    "Code": "Draft",
    "Name": "Nháp"
  },
  {
    "Value": 1,
    "Code": "Confirmed",
    "Name": "Đã xác nhận"
  },
  {
    "Value": 2,
    "Code": "Cancelled",
    "Name": "Đã huỷ"
  }
]
```

**Giá trị**

| Value | Code        | Name         | Ý nghĩa                                   |
| ----- | ----------- | ------------ | ----------------------------------------- |
| 0     | `Draft`     | Nháp         | Đơn mới tạo, chưa gửi duyệt               |
| 1     | `Confirmed` | Đã xác nhận  | Đã duyệt, chờ xử lý                       |
| 2     | `Cancelled` | Đã huỷ       | Ngừng xử lý, chỉ còn để tra cứu           |

## Integration Notes

### Dùng ở đâu

| API                                                    | Field          |
| ------------------------------------------------------- | -------------- |
| `GET /api/v1/orders`, `GET /api/v1/orders/{id}`         | `Status`       |
| `GET /api/v1/orders?status=`                            | Query `status` |

## Change Log

| Date       | Change                                             |
| ---------- | -------------------------------------------------- |
| 2026-10-02 | Tạo doc từ OrderStatusesController — 1 endpoint    |

## Glossary / Definitions

| Term            | Definition                                                                                                             |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| OrderStatus | Enum 3 trạng thái đơn: Draft (0), Confirmed (1), Cancelled (2). Nguồn: `src/<Project>.Domain/Orders/OrderStatus.cs` |
| Lookup endpoint | Endpoint trả dữ liệu tĩnh, dùng cho FE dropdown / bộ lọc                                                               |
````
