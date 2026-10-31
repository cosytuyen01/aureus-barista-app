---
report_type: api-fe-request
generated_at: "{{date}}"
agent_or_skill: planner
---

# FE API Requests: {{module_name}}

## Overview

{{mô tả ngắn gọi chức năng/changes}}

## General Requirements

| Field | Requirement |
|-------|-------------|
| API Base URL | `/api/v1` |
| Authentication | JWT Bearer token |
| Versioning | URL path |

---

## Task 1: {{task_1_title}}

**Purpose:** {{task_1_purpose}}

| Field | Value |
|-------|-------|
| Method | {{task_1_method}} |
| Endpoint | `/api/v1{{task_1_endpoint}}` |
| Auth Policy | {{task_1_auth_policy}} |

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| keyword | string | No | Từ khóa lọc |

**Response (200):**

```json
{
  "success": true,
  "data": [
    { "id": 1, "code": "001", "name": "Item 1" }
  ]
}
```

**Notes:**
- Filter mặc định `IsActive = true`
- Sort theo `Code` hoặc `Name`

---

## Task 2: {{task_2_title}}

**Purpose:** {{task_2_purpose}}

| Field | Value |
|-------|-------|
| Method | {{task_2_method}} |
| Endpoint | `/api/v1{{task_2_endpoint}}` |
| Auth Policy | {{task_2_auth_policy}} |

**Request Body:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| isActive | bool | Yes | true = activate, false = deactivate |

**Example Request:**

```json
{
  "isActive": false,
  "reason": "Lý do thay đổi"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": null
}
```

**Validation:**
- `reason` bắt buộc khi deactivate

---

## Task N: {{task_n_title}}

...

## Summary

| Task | Endpoint | Method | Priority |
|------|----------|--------|----------|
| Task 1 | `{{task_1_endpoint}}` | {{task_1_method}} | HIGH |
| Task 2 | `{{task_2_endpoint}}` | {{task_2_method}} | HIGH |
