# API Workspace

Bộ template chuẩn dành cho Frontend Developer và Backend Developer nhằm chuẩn hóa quá trình:

- Phân tích API
- Báo lỗi API
- Đề xuất thay đổi API
- Đề xuất Endpoint mới
- Review API
- Chuẩn hóa tài liệu

---

# Mục tiêu

Thay vì trao đổi API qua:

- Messenger
- Slack
- Discord
- Comment Pull Request

Mọi yêu cầu sẽ được lưu thành file Markdown.

Lợi ích:

- Có lịch sử thay đổi
- Có thể review
- Có thể commit Git
- AI dễ đọc
- Backend và Frontend cùng sử dụng một chuẩn

---

# Cấu trúc thư mục

```text
api/

README.md

API_CHANGE_REQUEST.md

API_ADD_ENDPOINT.md

API_BUG_REPORT.md

API_REVIEW_CHECKLIST.md

API_NEW_ENDPOINT.md

API_DEPRECATION.md
```

---

# Quy trình sử dụng

```text
FE nhận Task

↓

Đọc API Document

↓

Có đáp ứng?

├── Có
│      ↓
│    Implement
│
└── Không
       ↓
Tạo API Request

↓

Backend Review

↓

Backend Update API

↓

Backend Update API Docs

↓

FE Implement
```

---

# Các Template

## 1. API_CHANGE_REQUEST.md

### Khi nào sử dụng

Dùng khi API đã tồn tại nhưng cần thay đổi.

Ví dụ:

- thêm field Response
- thêm query
- thêm body
- sửa business rule
- sửa permission
- đổi validation

Đây là template được sử dụng nhiều nhất.

---

## 2. API_ADD_ENDPOINT.md ⭐

### Khi nào sử dụng

Khi cần bổ sung một endpoint mới vào module hiện tại.

Ví dụ:

Hiện có

```
GET /staff
```

Muốn thêm

```
GET /staff/managers
```

hoặc

```
POST /staff/export
```

Không dùng khi sửa API cũ.

---

## 3. API_NEW_ENDPOINT.md

### Khi nào sử dụng

Khi thiết kế hoàn toàn một API mới.

Ví dụ:

Module Notification

Module Payment

Module AI

Module Audit Log

...

Template này đầy đủ hơn API_ADD_ENDPOINT.

---

## 4. API_BUG_REPORT.md

### Khi nào sử dụng

Báo lỗi API.

Ví dụ

- HTTP 500
- Validate sai
- Trả thiếu dữ liệu
- Sai Permission
- Sai Business

---

## 5. API_REVIEW_CHECKLIST.md

### Khi nào sử dụng

Review API trước khi Backend merge.

Checklist gồm:

- RESTful
- Naming
- Response
- Validation
- Permission
- Performance
- Security
- Pagination
- Filter
- Sorting

Khuyến khích Backend và FE cùng review.

---

## 6. API_DEPRECATION.md

### Khi nào sử dụng

Thông báo API cũ sẽ bị loại bỏ.

Ví dụ

```
GET /staff/list
```

sẽ được thay bằng

```
POST /staff/search
```

Template này giúp tránh FE sử dụng API cũ.

---

# Quy tắc đặt tên

Mỗi request nên là một file riêng.

Ví dụ

```text
api/request/

20260708_staff_add_manager_lookup.md

20260708_staff_export_excel.md

20260709_customer_add_avatar.md
```

Format

```
YYYYMMDD_module_feature.md
```

---

# Khuyến nghị Workflow

```text
Task

↓

Đọc API Docs

↓

Thiếu API

↓

Tạo Markdown Request

↓

Review

↓

Backend Implement

↓

Backend Update API Docs

↓

Frontend Implement
```

---

# Best Practices

✓ Một file chỉ mô tả một thay đổi.

✓ Không gộp nhiều endpoint trong cùng một file.

✓ Luôn ghi rõ lý do thay đổi.

✓ Luôn có Response Example.

✓ Luôn mô tả FE sử dụng ở đâu.

✓ Luôn ghi Priority.

✓ Sau khi Backend hoàn thành phải cập nhật lại tài liệu API.

---

# Quy ước Review

Mỗi API Request sẽ có trạng thái.

| Status | Ý nghĩa |
|---------|----------|
| Draft | FE đang tạo |
| Review | Backend đang review |
| Approved | Đồng ý thực hiện |
| In Progress | Backend đang code |
| Done | Backend hoàn thành |
| Rejected | Từ chối |
| Deprecated | Không còn sử dụng |

---

# AI Workflow (Khuyến nghị)

Đây là workflow được khuyến nghị khi sử dụng AI.

```text
Requirement

↓

Feature Analysis

↓

API Review

↓

API Request (Markdown)

↓

Backend

↓

API Docs

↓

Claude CLI

↓

Frontend

↓

Review

↓

Done
```

AI (Claude, Gemini, ChatGPT...) có thể đọc trực tiếp các file Markdown này để hiểu ngữ cảnh mà không cần bạn giải thích lại nhiều lần.