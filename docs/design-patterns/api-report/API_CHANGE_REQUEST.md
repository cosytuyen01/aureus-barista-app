---
report_type: api-change-request
generated_at: "{{date}}"
agent_or_skill: planner
---

# API Change Request: {{module_name}}

## Overview

{{mô tả ngắn gọn vấn đề cần thay đổi}}

---

## General Requirements

| Field | Requirement |
|-------|-------------|
| API Base URL | `/api/v1` |
| Authentication | JWT Bearer token |
| Versioning | URL path |

---

## Task 1: {{task_1_title}}

**Purpose:** {{mô tả thay đổi - thêm field, sửa validation, đổi permission...}}

### Current API

| Field | Value |
|-------|-------|
| Method | {{current_method}} |
| Endpoint | `/api/v1{{current_endpoint}}` |
| Auth Policy | {{current_auth_policy}} |

**Current Response:**

```json
{
  "success": true,
  "data": {}
}
```

### Problem

{{vấn đề hiện tại - thiếu field, validation sai, performance...}}

### Expected Change

| Field | Value |
|-------|-------|
| Method | {{expected_method}} |
| Endpoint | `/api/v1{{expected_endpoint}}` |
| Auth Policy | {{expected_auth_policy}} |

**Expected Request Changes:**

**Query Parameters:**

| Name | Type | Required | Description |
|------|------|----------|-------------|
| keyword | string | No | Từ khóa lọc |

**Request Body:**

| Name | Type | Required | Description |
|------|------|----------|-------------|
| fieldName | string | Yes | Mô tả |

**Expected Response:**

```json
{
  "success": true,
  "data": {}
}
```

**Validation:**
- Rule 1
- Rule 2

**Notes:**
- Ghi chú 1
- Ghi chú 2

---

## Task 2: {{task_2_title}}

...

---

## Summary

| Task | Endpoint | Method | Change Type | Priority |
|------|----------|--------|-------------|----------|
| Task 1 | `{{current_endpoint}}` → `{{expected_endpoint}}` | {{expected_method}} | MODIFY | HIGH |
