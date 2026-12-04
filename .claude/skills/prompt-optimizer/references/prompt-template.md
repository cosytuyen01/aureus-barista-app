# Mẫu prompt tiếng Việt

Dùng sau khi đã đủ thông tin. Chọn những mục phù hợp với yêu cầu. Giữ nguyên tên file, lệnh, định danh và chuỗi mà người dùng yêu cầu dùng nguyên văn.

## Mẫu Full

````markdown
# <Hành động và kết quả cần đạt>

## Vai trò
Bạn là <vai trò phù hợp> đang làm việc trong <dự án hoặc lĩnh vực>.

## 1. Mục tiêu
<Kết quả cần đạt và lý do>. Kết quả dành cho <người đọc>.

## 2. Phạm vi
- Đọc <nguồn cần đối chiếu>.
- Chỉ cập nhật <phạm vi đã thống nhất>. Ghi nhận các vấn đề ngoài phạm vi trong báo cáo.

## 3. Phân tích trước khi thực hiện
<Đối chiếu những nguồn nào, theo tiêu chí nào, cần làm rõ khác biệt gì>.

## 4. Yêu cầu thực hiện
<Liệt kê từng yêu cầu, giữ nguyên các quyết định đã chốt và lý do quan trọng>.

## 5. Trình tự
<Nêu thứ tự các bước có phụ thuộc, lệnh kiểm tra phù hợp và cách xử lý lỗi do thay đổi gây ra>.

## 6. Tiêu chí hoàn thành
<Liệt kê các kết quả có thể kiểm tra>.

## 7. Báo cáo
<Ngôn ngữ, độ dài và nội dung cần bàn giao>.

## Xử lý thông tin thiếu
Nếu tài liệu và code chưa xác định một chi tiết, ghi “chưa xác định” trong báo cáo và tiếp tục phần đã rõ.
````

Bỏ mục phân tích và đánh số lại nếu công việc không cần bước này.

## Mẫu Lite

````markdown
# <Hành động và đối tượng>

**Yêu cầu:** <Việc cần làm và lý do>.
**Phạm vi:** <Nguồn liên quan và giới hạn thay đổi>.
**Hoàn thành khi:** <Một đến ba điều kiện kiểm tra được>.
**Báo cáo:** <Nội dung và độ dài>. Ghi “chưa xác định” nếu nguồn thiếu thông tin.
````

## Mặc định cho cả hai mẫu

- Người đọc là người giao việc. Báo cáo ngắn trong một màn hình, tối đa bảy mục với mẫu Full.
- Báo cáo mặc định bằng tiếng Việt. Nếu người dùng yêu cầu sản phẩm hoặc báo cáo bằng ngôn ngữ khác, ghi rõ yêu cầu đó trong prompt tiếng Việt.
- Dùng lệnh kiểm tra của dự án phù hợp với thay đổi. Ghi nhận lỗi ngoài phạm vi trong báo cáo.
- Khi áp dụng mặc định cần nêu rõ hoặc còn chi tiết nhỏ chưa kiểm chứng, thêm mục **Giả định và điểm cần xác nhận** cuối prompt.

## Quy ước của dự án

Áp cho repo dựng từ template chung (TanStack Start + kit `.claude`). Chỉ đưa quy ước liên quan vào prompt; điều riêng của dự án lấy từ `CLAUDE.md` / `AGENTS.md` của repo đó.

| Khi công việc liên quan tới | Chỉ dẫn có thể dùng |
|---|---|
| Sửa code | Tuân thủ `CLAUDE.md` và `.claude/rules/*`. |
| Kiểm tra kiểu và lint | Chạy `pnpm exec tsc --noEmit` và `pnpm lint`. Báo cáo kết quả và lệnh chưa chạy được. |
| Nội dung hiển thị | Dùng `@/lib/i18n`, cập nhật mọi `messages/{locale}.json` trong `project.inlang/settings.json`. |
| API | Tra cứu `docs/api-reference-index.md` để tìm nguồn đối chiếu endpoint. |
| Dữ liệu chia phạm vi (tenant) | Nếu `CLAUDE.md` của dự án có chia phạm vi, đưa khoá phạm vi vào query key; không có thì bỏ dòng này. |
| UI dùng chung | Kiểm tra component hiện có trong `src/components/` trước khi tạo mới. |
| State mới | Đối chiếu `docs/adr-001-state-boundary.md` để xác định nơi giữ state. |
| Build / sửa màn | Bắt đầu bằng `/an-context "<việc>"`; làm theo hồ sơ màn chuẩn ⭐ cùng họ trong `docs/screens/README.md`; xong chạy `/an-docs sync`. |
| Kiểm trên trình duyệt | Chỉ khi người dùng đồng ý; mặc định ghi "chưa kiểm runtime" + route nên xem. |
