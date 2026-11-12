# Ví dụ trước/sau

Đường dẫn trong ví dụ chỉ để minh hoạ. Khi chạy thật, skill xác thực bằng `Glob`/`ls` rồi mới dùng (bước 4 của `SKILL.md`).

## Ví dụ 1 — Full (task có phân tích rồi mới sửa)

### Prompt thô

```
đọc docs/api/api-users.md rồi sửa
user-create-sheet.tsx cho khớp request fields của CreateAsync.
đừng sửa linh tinh ngoài phạm vi, đừng bịa field, nhớ chạy tsc. báo cáo ngắn thôi
```

### Đã chỉnh gì

- Thêm vai trò và lý do (BE từ chối/bỏ field lạ) để Claude xử lý được ca biên.
- Thêm bước phân tích bắt buộc: đối chiếu và phân loại field trước khi sửa code.
- Đổi "đừng sửa linh tinh", "đừng bịa field" thành chỉ thị làm gì: chỉ sửa trong phạm vi, ghi phần ngoài phạm vi vào báo cáo, field thiếu ghi "chưa xác định".
- Chốt định dạng báo cáo: 4 mục, đọc dưới 2 phút, tiếng Việt.

### Bản tiếng Việt (để đọc)

````markdown
# Đồng bộ request fields của `user-create-sheet.tsx` với API contract mới nhất

## Vai trò
Bạn là senior engineer React/TypeScript, chuyên giữ payload frontend khớp chính xác với API contract của backend.

## 1. Mục tiêu
Làm cho request types, form fields, validation và payload mapping trong `user-create-sheet.tsx` khớp với `Request Fields` của `POST /api/v1/auth/users`. Điều này quan trọng vì backend từ chối hoặc âm thầm bỏ qua field không có trong contract.
Kết quả được đọc bởi developer đã giao việc; báo cáo phải đọc xong dưới 2 phút.

## 2. Phạm vi
**Đọc:** `docs/api/api-users.md`
**Chỉ được sửa:** `src/features/app/users/components/user-create-sheet.tsx` cùng các type, schema, mapper mà nó phụ thuộc trực tiếp cho các request field này.
**Ghi vào báo cáo thay vì sửa:** mọi file hoặc hành vi khác có vẻ chưa nhất quán.

## 3. Phân tích trước khi sửa code
1. Đối chiếu Request Fields của API: tên, kiểu, bắt buộc/tùy chọn, nullable, cấu trúc lồng nhau.
2. Phân loại từng field: dùng chung; chỉ Individual; chỉ Business; cùng tên nhưng khác kiểu/tính bắt buộc/cấu trúc.
3. So kết quả với implementation hiện tại và ghi lại từng điểm khác.

## 4. Yêu cầu triển khai
### 4.1 Types
- Tách type Individual và Business ở nơi cấu trúc khác nhau; chỉ dùng chung các field cùng nghĩa và cùng kiểu, để sự lệch không bị che bởi type quá rộng.
- Dùng type chính xác theo contract thay cho `any` hoặc ép kiểu không an toàn.
### 4.2 Form và payload
- Cập nhật form fields, giá trị mặc định, validation và mapping để mỗi loại khách hàng gửi đúng các field mà API của nó định nghĩa.
- Giữ nguyên hành vi tạo/cập nhật/hiển thị hiện có nếu vẫn tương thích với contract.

## 5. Quy trình
1. Đọc hai tài liệu. 2. Kiểm tra implementation hiện tại. 3. Lập bảng đối chiếu. 4. Áp thay đổi trong phạm vi. 5. Chạy typecheck và lint của dự án; sửa lỗi do thay đổi của bạn gây ra.

## 6. Tiêu chí nghiệm thu
Chỉ xem là xong khi đủ các điều kiện:
- Đã đối chiếu và phân loại field của cả hai API.
- Types, form, validation, payload mapping khớp contract; mỗi loại gửi đúng field và kiểu của nó.
- Typecheck và lint đã chạy, kết quả báo cáo trung thực.
- Không có thay đổi ngoài phạm vi.

## 7. Báo cáo
Viết báo cáo cuối bằng tiếng Việt có dấu, trong một màn hình, theo thứ tự:
1. Khác biệt quan trọng giữa hai request.
2. File đã sửa và thay đổi chính.
3. Kết quả typecheck/lint/test; nêu lệnh nào không chạy được.
4. Điểm chưa xác định hoặc không nhất quán giữa tài liệu và code.

## Xử lý thông tin còn thiếu
Nếu tài liệu nguồn hoặc code không nêu rõ một điều gì (field, kiểu, tính bắt buộc, hành vi), ghi "chưa xác định" cho điều đó, liệt kê trong báo cáo, và tiếp tục với phần đã rõ. Không suy đoán hay tự thêm endpoint, field, đường dẫn, quy tắc nghiệp vụ.
````

### Bản tiếng Anh (để chạy)

````markdown
# Sync `user-create-sheet.tsx` request fields with the latest API contract

## Role
You are a senior React/TypeScript engineer who keeps frontend payloads in exact agreement with backend API contracts.

## 1. Goal
Make the request types, form fields, validation and payload mapping in `user-create-sheet.tsx` match the `Request Fields` of `POST /api/v1/auth/users`. This matters because the backend rejects or silently drops fields that are not in its contract.
The result is read by the developer who assigned the work; the report must be readable in under 2 minutes.

## 2. Scope
**Read:** `docs/api/api-users.md`
**Modify only:** `src/features/app/users/components/user-create-sheet.tsx` and the types, schemas and mappers it directly depends on for these request fields.
**Report instead of changing:** any other file or behaviour that looks inconsistent.

## 3. Analysis before changing code
1. Compare the Request Fields of the API: name, type, required/optional, nullable, nested structure.
2. Classify each field: shared; Individual-only; Business-only; same name but different type/requirement/structure.
3. Compare the result with the current implementation and record each difference.

## 4. Implementation requirements
### 4.1 Types
- Define separate Individual and Business types where the structures differ; share only fields with identical meaning and type, so a mismatch cannot hide behind a wide type.
- Use precise contract types in place of `any` or unsafe casts.
### 4.2 Form and payload
- Update form fields, defaults, validation and mapping so each customer kind sends exactly the fields its API defines.
- Keep existing create/update/display behaviour that is compatible with the contract.

## 5. Process
1. Read both documents. 2. Inspect the current implementation. 3. Produce the comparison table. 4. Apply changes within scope. 5. Run the project's typecheck and lint; fix failures your change caused.

## 6. Acceptance criteria
Done only when all hold:
- Fields of both APIs are compared and classified.
- Types, form, validation and payload mapping match the contract; each kind sends its own fields and types.
- Typecheck and lint have run and results are reported honestly.
- No changes outside the scope.

## 7. Report
Write the final report in Vietnamese with full diacritics, within one screen, as:
1. Key differences between the two requests.
2. Files changed and the main change in each.
3. Typecheck/lint/test results; name any command that could not run.
4. Items not determined or inconsistent between docs and code.

## Handling missing information
If the source documents or code do not state something (a field, type, requirement, behaviour), write "not determined" for it, list it in the report, and continue with the parts that are clear. Do not infer or invent endpoints, fields, paths or business rules.
````

### Cần xác nhận

- Bạn chỉ nói "báo cáo ngắn": tôi đặt người đọc là bạn, đọc dưới 2 phút, một màn hình. Đổi nếu cần.
- Đường dẫn `docs/api/...` giữ đúng chữ bạn viết; ví dụ chỉ minh hoạ, chạy thật sẽ xác thực bằng `Glob`/`ls` (bước 4 của `SKILL.md`).
- "Chạy tsc" được mở rộng thành typecheck + lint của dự án. Bỏ lint nếu bạn không muốn.

## Ví dụ 2 — Lite (một hành động rõ)

### Prompt thô

```
thêm text vi/en cho nút Xuất Excel ở trang danh sách người dùng, chạy lint
```

### Đã chỉnh gì

- Chỉ ra nơi đặt chuỗi (`@/lib/i18n`, cả vi và en) vì repo bắt buộc.
- Thêm phạm vi sửa và điều kiện xong có lệnh kiểm tra.

### Bản tiếng Việt (để đọc)

````markdown
# Thêm bản dịch vi/en cho nút "Xuất Excel" ở danh sách người dùng

**Việc cần làm:** Thêm nhãn "Xuất Excel" vào từ điển VI và EN rồi dùng nó cho nút ở danh sách người dùng. Lý do: chuỗi hiển thị cho người dùng phải đi qua `@/lib/i18n`.
**Bối cảnh:** Màn hình danh sách người dùng trong `src/features/app/users`; từ điển ở `src/lib/i18n/dictionaries/`.
**Phạm vi:** Chỉ sửa component nút ở danh sách người dùng và hai file từ điển. Điều khác ghi vào báo cáo.
**Xong khi:** nút đọc cả hai key qua `@/lib/i18n`, không còn chuỗi hardcode, `pnpm lint` và `pnpm tsc --noEmit` đều qua.
**Báo cáo:** Tối đa 5 dòng, bằng tiếng Việt. Điều nguồn không nêu thì ghi "chưa xác định".
````

### Bản tiếng Anh (để chạy)

````markdown
# Add vi/en copy for the "Export Excel" button on the users list

**Task:** Add the "Export Excel" label to the VI and EN dictionaries and use it on the users list button. Reason: user-facing strings must go through `@/lib/i18n`.
**Context:** Users list screen under `src/features/app/users`; dictionaries in `src/lib/i18n/dictionaries/`.
**Scope:** Modify only the users list button component and the two dictionary files. Mention anything else in the report.
**Done when:** the button reads both keys via `@/lib/i18n`, no hardcoded string remains, and `pnpm lint` and `pnpm tsc --noEmit` pass.
**Report:** At most 5 lines, in Vietnamese. Write "not determined" for anything the sources do not state.
````

### Cần xác nhận

- Bạn chưa nêu câu chữ tiếng Anh cho nhãn; bản chạy dùng "Export Excel". Ghi sẵn câu chữ nếu muốn khác.
- Bạn chỉ nói "chạy lint"; tôi thêm `pnpm tsc --noEmit` theo mặc định của repo. Bỏ nếu không cần.
