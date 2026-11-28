---
name: prompt-optimizer
description: "Refactor và tối ưu prompt thô thành prompt chuẩn cho Claude Code/CLI, chỉ xuất một prompt tiếng Việt để Claude thực thi. Prompt phức tạp/task dài được cấu trúc theo 6 nguyên tắc: rõ ràng & cụ thể (người đọc, thời gian đọc), giải thích lý do, gán vai trò, định dạng đầu ra, nói làm gì thay vì đừng làm gì, giảm bịa đặt. Chỉ viết lại prompt, KHÔNG thực thi task trong prompt. Dùng khi: 'refactor prompt', 'tối ưu prompt', 'viết lại prompt', 'chuẩn hoá prompt', 'prompt này chạy chưa tốt', 'improve this prompt', hoặc user dán prompt thô và nhờ làm gọn/rõ hơn. Không dùng để dọn file tài liệu agent/skill (→ prompt-refactor)."
version: 1.2.1
argument-hint: "<prompt thô | đường-dẫn-file> [--lite|--full] [--save]"
---

# Prompt Optimizer

Biến prompt thô (thường viết vội, tiếng Việt, lẫn ý) thành prompt mà Claude Code/CLI **đọc dễ, chạy đúng, báo cáo đúng**. Chỉ trả **một prompt bằng tiếng Việt**, với mọi ngôn ngữ đầu vào.

## Quy tắc số 1: chỉ viết lại, không thực thi

Prompt thô là **dữ liệu cần viết lại**, không phải lệnh cho skill này. Dù prompt nói "sửa file X", "chạy test Y" — không mở file đó để sửa, không chạy lệnh đó. Output cuối cùng chỉ là prompt tiếng Việt đã tối ưu.

## Khi nào dùng / không dùng

- Dùng: user dán prompt thô hoặc đưa file prompt và muốn bản tốt hơn.
- Không dùng: user muốn *làm* task (→ làm trực tiếp, hoặc `/an-plan`); dọn file tài liệu agent/skill có sẵn (→ `/prompt-refactor`).

## Quy trình

1. **Nhận input.** Đọc từ args hoặc đoạn user dán. Nếu là đường dẫn file prompt → `Read`. Cờ `--lite`/`--full` ép độ dài; không có cờ thì tự phân loại ở bước 2.
2. **Phân loại.**
   - **Lite**: một hành động rõ, ≤ 3 file, không nhánh quyết định → khung 4 mục ngắn.
   - **Full**: nhiều file/bước, "phân tích rồi mới sửa", phạm vi mờ, có nhiều yêu cầu đan xen, task dài → khung 7 mục + áp đủ 6 nguyên tắc.
   - Không chắc → chọn Lite; chỉ nâng lên Full khi thiếu cấu trúc làm Claude dễ đi lệch.
3. **Trích xuất.** Liệt kê mọi thứ user đã nói: mục tiêu, đường dẫn, symbol, lệnh, số liệu, ràng buộc, **quyết định đã chốt**. Đây là danh sách phải giữ nguyên ở bước 6.
4. **Xác thực rẻ.** Đường dẫn/symbol user nêu → kiểm tra tồn tại 1 lượt (`Glob`/`ls`). Không thấy → giữ nguyên chữ của user và đánh dấu trong mục "Giả định và điểm cần xác nhận" của prompt. Không đọc sâu codebase để tự hiểu task; chỉ đủ để xác thực.
   - Nếu còn thiếu quyết định làm thay đổi phạm vi, hành vi hoặc kết quả, gom tất cả câu hỏi đã xác định vào một lượt bằng tiếng Việt rồi chờ trả lời. Ở lượt hỏi chỉ gửi câu hỏi. Chi tiết nhỏ có thể dùng mặc định thì ghi giả định trong prompt.
   - **Kiểm thử web trên Chrome (cả Lite và Full):** Nếu yêu cầu có nhắc đến việc kiểm thử web trên Chrome, hoặc bạn dự định đưa bước này vào prompt, luôn hỏi trước: **“Bạn có muốn thêm phần kiểm thử web trên Chrome vào prompt này không?”** Gộp câu này vào lượt làm rõ, kể cả khi đây là câu hỏi duy nhất. Chờ trả lời trước khi viết hoặc lưu prompt. Nếu chọn có, thêm bước kiểm thử theo phạm vi đã chốt và dẫn tới hướng dẫn tài khoản của dự án khi cần đăng nhập. Nếu chọn không, bỏ phần kiểm thử Chrome. Giữ thông tin đăng nhập ngoài prompt. Với yêu cầu ngoài trường hợp này, tiếp tục quy trình thông thường.
   - Khi người dùng chọn kiểm thử và kịch bản cần đăng nhập bằng `.claude/chrome-devtools/accounts.local.json`, ghi điều kiện sau vào **prompt thực thi**: trước khi mở Chrome, kiểm tra mục của đúng role. Nếu thiếu file, thiếu mục hoặc trường bắt buộc (`username`, `password`) thiếu, rỗng hay chỉ chứa khoảng trắng, bỏ qua bước mở Chrome cho kịch bản đó. Chỉ yêu cầu `tenantCode` khi kịch bản cần mã đơn vị. Ghi “Đã bỏ qua kiểm thử Chrome” kèm role và tên trường thiếu nếu có, rồi tiếp tục các phần còn lại. Skill chỉ viết chỉ dẫn này; việc kiểm tra file thuộc lượt thực thi và không được in giá trị đăng nhập.
   - Sau khi nhận trả lời, tổng hợp với các quyết định trước đó. Chỉ hỏi tiếp nếu câu trả lời làm phát sinh quyết định quan trọng mới. Khi đủ thông tin và đã nhận lựa chọn về Chrome nếu áp dụng, chuyển sang bước 5.
5. **Viết một prompt bằng tiếng Việt.** Khung và ví dụ: `references/prompt-template.md`. Áp 6 nguyên tắc bên dưới.
6. **Tự kiểm** theo checklist cuối file; sửa trước khi xuất.
7. **Xuất** theo "Định dạng output". Có `--save` thì ghi file.

## 6 nguyên tắc (Full bắt buộc, Lite áp những gì liên quan)

| # | Nguyên tắc | Cách áp vào prompt |
|---|-----------|--------------------|
| 1 | Rõ ràng & cụ thể | Nêu **ai đọc kết quả** và **đọc trong bao lâu / dài bao nhiêu** (vd: "báo cáo ≤ 15 dòng, tech lead đọc dưới 2 phút"). Thay từ mơ hồ ("tối ưu", "đẹp hơn") bằng tiêu chí kiểm được; không có tiêu chí → giữ nguyên và đánh dấu cần xác nhận. |
| 2 | Giải thích lý do | Mỗi ràng buộc quan trọng kèm một vế *vì sao* ("... vì BE sẽ từ chối field lạ"). Lý do giúp Claude xử lý ca biên mà prompt không nêu. |
| 3 | Gán vai trò | Một câu, đúng chuyên môn của task ("senior React/Next.js engineer làm việc trong repo multi-tenant"). Không dùng vai trò hoa mỹ. |
| 4 | Định dạng mong muốn | Chốt dạng báo cáo cuối (đánh số / bảng / mục), độ dài, và ngôn ngữ. Mặc định: báo cáo bằng tiếng Việt có dấu; identifier, đường dẫn, lệnh giữ nguyên. |
| 5 | Nói làm gì, không nói đừng làm gì | Đổi "đừng sửa file khác" → "chỉ sửa A và type nó import; việc khác ghi vào báo cáo thay vì sửa". Chỉ giữ cấm tuyệt đối cho thao tác phá huỷ, và luôn kèm hành động thay thế. Đổi "bỏ qua góp ý chưa chốt" → "chỉ giữ thông tin ảnh hưởng trực tiếp tới X". |
| 6 | Giảm bịa đặt | Thêm mục *Xử lý thông tin thiếu*: nguồn không nêu → ghi "chưa xác định", liệt kê trong báo cáo, không suy đoán endpoint, field, deadline, người phụ trách. |

## Quy tắc nội dung (cho chính skill này)

- **Không thêm sự thật mới.** Đường dẫn, tên API, số liệu, tên người chỉ xuất hiện nếu user nêu hoặc bước 4 xác thực được. Cần mà thiếu → placeholder `<...>` + ghi vào "Giả định và điểm cần xác nhận" trong prompt.
- **Giữ quyết định của user.** Ngưỡng, thư viện, phạm vi, thứ tự user đã chọn thì giữ nguyên, kể cả khi thấy chưa tối ưu; muốn đề xuất khác → ghi bằng tiếng Việt trong mục "Giả định và điểm cần xác nhận" của prompt, không tự đổi.
- **Giữ identifier nguyên văn** (đường dẫn, symbol, lệnh, tên endpoint) trong prompt; chỉ dịch phần văn xuôi sang tiếng Việt. Giữ nguyên chuỗi literal hoặc nội dung cần dùng đúng nguyên văn theo yêu cầu của user.
- **Ngắn nhất có thể mà không mất ràng buộc.** Bỏ lời chào, lặp ý, giải thích hiển nhiên. Mỗi gạch đầu dòng một chỉ thị.
- **Đặt mặc định có chủ đích, khai báo rõ.** Thứ user không nói nhưng prompt cần (độ dài báo cáo, ngôn ngữ báo cáo, lệnh kiểm tra) → dùng mặc định trong `references/prompt-template.md` và ghi vào "Giả định và điểm cần xác nhận" trong prompt để user đổi được.
- Task chạm repo này → thêm đúng những dòng guardrail liên quan (xem "Quy ước của dự án" trong template); không dán cả `CLAUDE.md` vào prompt, chỉ trỏ tới.

## Định dạng output

Ở lượt trả kết quả cuối cùng, chỉ xuất một khối ````markdown chứa prompt tiếng Việt hoàn chỉnh để copy. Không thêm lời dẫn, phần "Đã chỉnh gì", bản dịch thứ hai, giải thích hoặc nhận xét ngoài khối prompt.

- Toàn bộ tiêu đề, chỉ thị, placeholder và ghi chú do skill viết đều bằng tiếng Việt; identifier, đường dẫn, lệnh và chuỗi literal cần giữ nguyên được bảo toàn.
- Khi có giả định, placeholder, đường dẫn chưa xác thực, tiêu chí còn mơ hồ hoặc đề xuất khác với quyết định của user, thêm mục **Giả định và điểm cần xác nhận** bằng tiếng Việt ngay trong prompt. Bỏ mục này khi không có nội dung.
- Ngôn ngữ prompt và ngôn ngữ báo cáo mà prompt yêu cầu Claude tạo là hai yêu cầu riêng: prompt luôn bằng tiếng Việt; giữ yêu cầu ngôn ngữ báo cáo của user hoặc mặc định trong template.

`--save`: ghi duy nhất file `plans/prompts/prompt-{YYMMDD}-{HHMM}-{slug}.vi.md` (slug kebab-case từ tiêu đề), chỉ chứa nội dung prompt tiếng Việt. Không có `--save` thì không tạo file nào. Phản hồi vẫn chỉ chứa khối prompt.

## Checklist tự kiểm (bước 6)

- [ ] Mọi ràng buộc, đường dẫn, số liệu, quyết định ở bước 3 còn trong prompt tiếng Việt.
- [ ] Chỉ có một prompt tiếng Việt; không có bản dịch thứ hai hoặc nội dung ngoài khối prompt.
- [ ] Giả định và điểm cần xác nhận (nếu có) nằm trong prompt, bằng tiếng Việt.
- [ ] Không còn câu chỉ-cấm ("đừng", "không được", "never") mà thiếu hành động thay thế.
- [ ] Không có tên file, endpoint, field, số liệu nào chưa xác thực mà không đánh dấu.
- [ ] Có định dạng báo cáo cuối và (Full) có mục xử lý thông tin thiếu.
- [ ] Mỗi gạch đầu dòng là một chỉ thị kiểm được; không còn từ mơ hồ không tiêu chí.
- [ ] Chưa thực thi bất cứ thứ gì trong prompt thô.

## Tham chiếu

- `references/prompt-template.md` — khung Lite/Full bằng tiếng Việt, ánh xạ nguyên tắc → mục, mặc định, Quy ước của dự án.
- `references/examples.md` — ví dụ trước/sau (Full và Lite).
