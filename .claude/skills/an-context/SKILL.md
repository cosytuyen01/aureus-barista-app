---
name: an-context
description: "Nạp ngữ cảnh dự án đầu phiên: sản phẩm, nghiệp vụ, họ màn → màn chuẩn, ranh giới, component tái dùng, việc đang dở — trả brief cố định ≤ 25 dòng, cache theo nội dung tài liệu. Dùng khi mở phiên mới, trước khi build/sửa màn, trước /an-plan hoặc ui-builder. Không đọc code, không mở trình duyệt, không spawn subagent."
argument-hint: "[mô tả việc sắp làm]"
---

# an-context — nạp ngữ cảnh đầu phiên

Mục tiêu: mọi phiên mới có **cùng một bản ngữ cảnh** với chi phí thấp nhất. Script lo phần cố định (cache, bảng màn chuẩn, git, tra catalog); AI chỉ viết brief khi tài liệu đổi.

## Bước 1 — Chạy script

```bash
python3 .claude/skills/an-context/scripts/context-brief.py show [--task "<$ARGUMENTS>"]
```

Dòng đầu cho biết `CACHE: fresh | stale | missing`.

## Bước 2 — Theo trạng thái cache

- **fresh** → brief đã có trong output. Không đọc thêm file nào cho phần chung; sang bước 3.
- **stale / missing** → viết brief theo **đúng mẫu dưới**, chỉ từ phần `### Material` (không mở file khác), rồi lưu:

  ```bash
  python3 .claude/skills/an-context/scripts/context-brief.py save <<'EOF'
  <brief>
  EOF
  ```

Mẫu brief (giữ đúng thứ tự dòng, mỗi dòng một ý, ≤ 15 dòng):

```text
## Context brief — <tên dự án>
Sản phẩm: <1 câu>
Stack: <framework · data/state · UI kit · i18n — 1 dòng, lấy từ CLAUDE.md/README>
Tổ chức & phạm vi: <cơ cấu tổ chức / tenant nếu có, query key qualify theo gì>
Quy trình có màn: <chuỗi bước>
Họ màn → màn chuẩn: <họ = file>; …
Ranh giới: route → screen → component/hook → service → API; <2–3 luật state/module>
Giữ: <3–4 thứ không được xoá>
Đừng: <4–5 điều không tự ý làm>
Nguồn sự thật: code > tài liệu; contract API ở repo BE
Tra cứu: docs/screens/README.md · docs/design-patterns/reuse-catalog.md · docs/api-reference-index.md · docs/source-inventory.md
Sau khi sửa: tsc + lint + test liên quan → /an-docs sync; kiểm trên trình duyệt chỉ khi người dùng đồng ý
```

## Bước 3 — Phần việc sắp làm (chỉ khi có `--task`)

1. Từ `### Việc`, chọn **một** họ màn và màn chuẩn của họ đó.
2. Đọc mục **2 (tái dùng)** và **6 (bẫy)** của hồ sơ màn chuẩn, cộng hồ sơ màn sẽ sửa nếu đã có. Đọc theo heading, không đọc cả file.
3. Catalog không khớp từ khoá → grep `docs/design-patterns/reuse-catalog.md` theo tên component cần, tối đa 2 lần.

## Bước 4 — Trả kết quả

In brief (bước 2), rồi phần live và phần việc, tổng ≤ 25 dòng:

```text
<brief>
Git: <nhánh> @ <sha> · <n> file chưa commit · gần nhất: <commit>
Việc: <mô tả> → họ <họ> → làm theo docs/screens/<chuẩn>.md
Tái dùng: <4–6 export + đường dẫn ngắn>
Bẫy: <2–3 dòng từ mục 6>
Chưa rõ: <điều tài liệu không trả lời> | không có
```

Không có `--task` → bỏ 4 dòng cuối, kết bằng "Sẵn sàng — mô tả việc cần làm."

## Không làm

- Không đọc code `src/` (trừ khi hồ sơ thiếu và việc sắp làm cần đúng chỗ đó — ghi vào "Chưa rõ" thay vì tự dò).
- Không chạy tsc/lint/test, không mở trình duyệt, không spawn subagent, không sửa file ngoài cache.
- Không viết lại brief khi cache `fresh`.
