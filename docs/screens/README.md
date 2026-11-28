# Hồ sơ màn hình

Mỗi màn đã build có một hồ sơ: màn làm gì, ai được thao tác, phạm vi dữ liệu, tái dùng được gì, gọi API nào, bẫy đã biết. Đọc ở đây trước khi build màn mới để tận dụng thứ đã có.

- **Tổng quan nghiệp vụ mọi màn** (theo bước quy trình, vai trò × màn, phần chưa có màn): [screen-business-map.md](./screen-business-map.md)
- Mẫu: [`../design-patterns/screen-spec-template.md`](../design-patterns/screen-spec-template.md)
- Quy tắc dùng / cập nhật: [`../../.claude/rules/screen-specs.md`](../../.claude/rules/screen-specs.md) — sau khi sửa màn chạy `/an-docs sync`
- Danh bạ component dùng chung: [`../design-patterns/reuse-catalog.md`](../design-patterns/reuse-catalog.md)

⭐ = màn chuẩn của họ; màn khác cùng họ làm theo hồ sơ này. Dự án mới: giữ các dòng mẫu cho tới khi có màn thật cùng họ, rồi chuyển ⭐ sang màn thật.

| Màn | Họ màn | Route | Hồ sơ | Đối chiếu tới |
|---|---|---|---|---|
| Người dùng ⭐ | list bảng (phân trang server, mobile cuộn vô hạn) | `/users` | [users-list.md](./users-list.md) | `89c2b7a` + plan 261128-1301 |
| Dashboard ⭐ | dashboard / trang tĩnh trong app | `/dashboard` | [dashboard.md](./dashboard.md) | `5b6c17e` |
| Đăng nhập ⭐ | auth | `/auth/login` | [login.md](./login.md) | `5b6c17e` |
| Trang landing ⭐ | landing | `/` | [landing-pages.md](./landing-pages.md) | `5b6c17e` |
| Dev Portal ⭐ | dev | `/monitoring`, `/feature-flags`, `/ui-kit/*` | [dev-portal.md](./dev-portal.md) | `5b6c17e` |
