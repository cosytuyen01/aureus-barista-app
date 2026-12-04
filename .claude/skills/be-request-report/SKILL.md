---
name: be-request-report
description: "Tạo báo cáo gửi BE trong plans/reports/ từ nội dung user nêu: bổ sung field/param API, điều chỉnh API, thêm API mới, báo lỗi API. Dùng khi: 'báo cáo BE', 'yêu cầu BE', 'bug report BE', 'BE thêm field/endpoint'."
version: 1.1.0
argument-hint: "[supplement|adjust|new|bug] <Report Content>"
---

# BE Request Report

Biến **Report Content** ngắn của user thành một file Markdown gọn gửi BE team. Writing Requirements và Save Location đã cài sẵn bên dưới — user chỉ cần đưa Report Content, không phải nhập lại quy tắc.

## Vai trò

Bạn là senior FE engineer của dự án, viết yêu cầu cho BE team. BE đọc báo cáo để biết **cần gì** và **ở đâu**, rồi tự chọn cách làm. Báo cáo chỉ phản ánh nội dung user yêu cầu; không phân tích kỹ thuật phía BE hoặc đề xuất cách chỉnh, trừ khi user yêu cầu rõ trong cuộc trò chuyện.

## Người đọc & độ dài

BE dev, đọc dưới 1 phút: tối đa **40 dòng**, mỗi bảng tối đa 10 dòng. Dài hơn → gom dòng cùng loại vào một bảng hoặc tách báo cáo theo resource.

## Chọn loại báo cáo

| Loại         | User muốn…                                                    | Template                        |
| ------------ | ------------------------------------------------------------- | ------------------------------- |
| `supplement` | Thêm field vào response / param vào request của API **đã có** | `references/type-supplement.md` |
| `adjust`     | Đổi tên, kiểu, hành vi, ràng buộc của API **đã có**           | `references/type-adjust.md`     |
| `new`        | Thêm API **chưa tồn tại**                                     | `references/type-new-api.md`    |
| `bug`        | API chạy sai / lỗi so với tài liệu hoặc mong đợi              | `references/type-bug.md`        |

- Args bắt đầu bằng `supplement|adjust|new|bug` → dùng loại đó. Không có → tự phân loại theo dấu hiệu: _bug_ (lỗi, 500, sai, rỗng, không trả, TraceId), _new_ (chưa có endpoint, API mới), _supplement_ (thêm/bổ sung field, param), _adjust_ (đổi, sửa, đổi tên, bỏ, gộp).
- Một yêu cầu trộn nhiều loại → giữ trong một báo cáo ngắn; chỉ tách file khi user yêu cầu.
- Không chắc giữa hai loại → chọn template gần nhất và điều chỉnh theo nội dung user.

## Quy trình

1. **Trích xuất** từ Report Content: API/resource, field/param, hành vi mong muốn, dữ liệu kèm (ID, TraceId, JSON), quyết định user đã chốt. Danh sách này phải còn đủ, đúng chữ, trong báo cáo.
2. **Đọc template** gần nhất theo loại; chỉ giữ các mục cần thiết cho yêu cầu user. Template là gợi ý, không ép thêm thông tin.
3. **Xác thực với tài liệu API (1 lượt).** Đọc `../BE/docs/api/api-{resource}.md` (repo BE sibling, tính từ gốc repo FE); không có thì `docs/api/api-{resource}.md`; chưa biết resource thì xem `docs/api-reference-index.md`. Dùng `Grep` tìm heading `### ` rồi `Read` đoạn cần.
   - **Name** = tên trong heading `### {Name} — {mô tả}`; **Mô tả** = phần sau dấu `—`. Heading không có dấu `—` (vd `### GetRoles`) → lấy dòng `**Description:**`. Mô tả dài → giữ mệnh đề đầu, vì cột bảng cần ngắn.
   - **Endpoint** = `METHOD /api/v1/...` từ bảng _Endpoints Summary_.
   - Field/param user muốn thêm **đã có** trong tài liệu → giữ yêu cầu của user; báo riêng cho user về điểm trùng, không tự ý bỏ.
   - Tên user nêu mà tài liệu không có → giữ nguyên chữ của user, báo user ở bước 7.
4. **Viết báo cáo** theo template. Tiếng Việt có dấu; identifier trong backtick, nguyên văn.
5. **Lưu file** theo _Save Location_.
6. **Tự kiểm** theo checklist cuối file; sửa trước khi báo user.
7. **Báo user** theo _Báo cáo cho user_.

## Writing Requirements (cài sẵn)

| Quy tắc                                                                                             | Vì                                                   |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Ngắn, đơn giản, tập trung; văn xuôi ≤ 2 câu mỗi mục, còn lại dùng bảng                              | BE đọc nhanh, tìm thông tin theo cột                 |
| Chỉ ghi yêu cầu user đưa; thông tin thiếu thì bỏ mục tuỳ chọn tương ứng                             | Thông tin tự thêm dễ bị BE làm theo như yêu cầu thật |
| Mô tả **cần gì**; không phân tích kỹ thuật phía BE hoặc đề xuất cách chỉnh, trừ khi user yêu cầu rõ | Giữ báo cáo đúng phạm vi yêu cầu                     |
| Giữ nguyên tên API, endpoint, field, giá trị enum, ID trong backtick                                | BE tìm bằng grep; đổi hoa/thường là tìm không ra     |
| Ưu tiên, deadline, mức độ nghiêm trọng, câu hỏi cho BE: chỉ ghi khi user nêu                        | Đây là quyết định của user, không phải của FE tự suy |
| Chỉ đưa thông tin tài liệu cần thiết để xác định API; không thêm phân tích, nguyên nhân hoặc giải pháp tự suy | Tránh mở rộng nội dung báo cáo                       |
| Markdown, tiêu đề `#` một lần, mục `##`                                                             | Render đồng nhất trong repo và công cụ review        |

**Thuật ngữ:** User → người dùng · Role → vai trò · Customer → khách hàng · Order → đơn hàng · Product → sản phẩm · Team → nhóm.

## Save Location (cài sẵn)

- Thư mục: `plans/reports/` của project hiện tại. Thiếu thì tạo (`mkdir -p plans/reports`).
- Tên file: `be-{loại}-{YYMMDD}-{HHMM}-{slug}.md`, `loại` ∈ `supplement|adjust|new|bug`, `slug` là kebab-case ASCII nêu resource và việc (vd `users-add-response-fields`). Lấy ngày giờ từ khối `## Naming` của hook đầu phiên; không có thì chạy `date +%y%m%d-%H%M`. Theo `project-context.md` → Storage Contract.
- File trùng tên → thêm hậu tố `-2`, vì báo cáo cũ có thể BE đang đọc.
- Chỉ tạo file báo cáo. Tài liệu API do BE sở hữu và `plans/` không commit, nên không sửa file nào khác, không commit.

## Thông tin còn thiếu

- **Thông tin thiết yếu** để hiểu yêu cầu thiếu → hỏi user một lượt, gom các câu hỏi; không hỏi thêm chỉ để điền đủ template.
- **Mục tuỳ chọn** thiếu → bỏ mục. Không điền "chưa xác định" hay `—` vào file, vì file này được gửi đi nguyên trạng.
- Hiện trạng user nêu mâu thuẫn tài liệu API → giữ nguyên nội dung user và báo riêng điểm khác biệt; chỉ hỏi khi không thể xác định yêu cầu.

## Checklist tự kiểm

- [ ] Mọi mục ở bước 1 có mặt trong báo cáo, đúng chữ.
- [ ] Mỗi tên API/field/endpoint khớp tài liệu API hoặc nguyên văn user; không tên nào do mình nghĩ ra.
- [ ] Không có phân tích kỹ thuật BE, đề xuất cách chỉnh, ưu tiên, deadline hay câu hỏi tự thêm; chỉ đưa những nội dung đó khi user yêu cầu rõ.
- [ ] ≤ 40 dòng; không mục rỗng; không placeholder.
- [ ] Chỉ có các mục và cột cần thiết để truyền đạt yêu cầu; template không bắt buộc đủ mọi mục.
- [ ] Tên file đúng mẫu, nằm trong `plans/reports/`, chỉ một file mới, trừ khi user yêu cầu tách.

## Báo cáo cho user

Tối đa ~6 dòng, không dán lại nội dung báo cáo:

1. Đường dẫn file dạng link Markdown.
2. Loại đã chọn (kèm lý do 1 câu nếu tự phân loại).
3. Chỉ khi có: field/param đã tồn tại trong tài liệu; tên không thấy trong tài liệu API; mục tuỳ chọn bỏ vì thiếu thông tin.

## Tham chiếu

- `references/type-supplement.md`, `type-adjust.md`, `type-new-api.md`, `type-bug.md` — template và mục bắt buộc của từng loại.
- `references/examples.md` — Report Content → báo cáo, cho cả 4 loại.
