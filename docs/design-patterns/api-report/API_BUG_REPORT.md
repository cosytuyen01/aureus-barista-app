---
report_type: api-bug-report
generated_at: "{{date}}"
agent_or_skill: tester
---

# API Bug Report: {{module_or_api_name}}

## Overview

{{mô tả ngắn gọn về lỗi}}

## General Information

| Field | Value |
|-------|-------|
| Environment | {{Development/Staging/Production}} |
| API Base URL | `/api/v1` |
| Severity | {{Critical / High / Medium / Low}} |
| Impact | {{mô tả mức độ ảnh hưởng của lỗi tới hệ thống/người dùng}} |

---

## Bug Details: {{bug_title}}

**API Endpoint:**

| Field | Value |
|-------|-------|
| Method | {{method}} |
| Endpoint | `/api/v1{{endpoint}}` |
| Auth Policy | {{auth_policy_or_token_info}} |

**Steps to Reproduce:**

1. {{step_1}}
2. {{step_2}}
3. {{step_3}}

**Expected Behavior:**

{{mô tả kết quả trả về hoặc hành vi mong đợi của API}}

**Actual Behavior:**

{{mô tả kết quả thực tế hoặc lỗi gặp phải}}

---

## Request & Response

**Example Request:**

```json
{
  // {{example_request_data}}
}
```

**Example Response / Error Details:**

```json
{
  // {{example_response_or_error_message}}
}
```

---

## Attachments & Logs

**Screenshots / Videos:**
- {{link_to_screenshot_or_video}}

**Logs / Stack Trace:**
```text
{{error_logs_or_stack_trace}}
```