# Triển khai

Cập nhật: 2026-12-05.

- **Vercel (nhanh):** [vercel.md](vercel.md) — TanStack Start + Nitro zero-config.
- **VPS (PM2 + Nginx):** các mục bên dưới.

Ứng dụng chạy **TanStack Start SSR + Nitro Node server**, không xuất thành website tĩnh. Luồng phục vụ request trên VPS:

```text
Người dùng → HTTPS/Nginx → PM2 → .output/server/index.mjs → Backend (tuỳ cấu hình)
```

## Đọc theo thứ tự

| Bước | Tài liệu | Kết quả cần có |
| --- | --- | --- |
| 1 | [Chuẩn bị VPS](01-vps-setup.md) | SSH, Node, pnpm, PM2, Nginx và quyền đọc repo hoạt động |
| 2 | [Deploy lần đầu](02-first-deploy.md) | Env, bản build, PM2 và Nginx HTTP sẵn sàng |
| 3A | [SSL Let's Encrypt](ssl-letsencrypt.md) | Chọn khi chưa có chứng chỉ, cần cấp và tự gia hạn |
| 3B | [SSL công ty cấp](ssl-company.md) | Chọn khi đã có chứng chỉ và private key hoặc file PFX |
| 4 | [GitHub Actions](03-github-actions.md) | Deploy thủ công bằng nút Run workflow |
| 5 | [Vận hành và rollback](04-operations.md) | Kiểm sau deploy, cập nhật env, đọc log và khôi phục bản cũ |

Ở bước 3 chỉ chọn **một** cách SSL cho mỗi domain, rồi quay lại bước 4.

## Giá trị dùng xuyên suốt ví dụ

Đây là **giá trị minh hoạ**, không xác nhận cấu hình VPS/domain đã tồn tại. Thay domain, URL backend, GitHub owner/repo và địa chỉ VPS bằng thông tin thật trước khi chạy. Giữ tên thư mục, process PM2 và GitHub variables nhất quán.

| Giá trị | Production | Beta |
| --- | --- | --- |
| `APP_NAME` | `aureus-barista` | `aureus-barista` (cùng tên gốc) |
| `ENV` | `prod` | `beta` |
| Nhánh deploy mặc định | `main` | `staging` |
| Thư mục | `/var/www/aureus-barista` | `/var/www/aureus-barista-beta` |
| Process PM2 | `aureus-barista` | `aureus-barista-beta` |
| Cổng Node | `3005` | `3006` |
| Domain ví dụ | `app.example.com` | `beta.example.com` |
| URL smoke test | `https://app.example.com/` | `https://beta.example.com/` |

Cổng production do cấu hình PM2 quyết định; `3005` trong [vite.config.ts](../../vite.config.ts) chỉ là cổng dev. Không mở các cổng Node ra Internet; Nginx gọi qua `127.0.0.1`.

## Những điều cần hiểu trước khi làm

- Node **24**, pnpm **10.30.3**, theo [.nvmrc](../../.nvmrc) và [package.json](../../package.json).
- Template mặc định dùng mock cho auth và dữ liệu `users`, nên có thể chạy chưa cần backend. Khi chuyển sang API thật, đặt cả `VITE_USE_MOCK_AUTH=false` và `VITE_USE_MOCK=false`; `API_PROXY_TARGET` theo backend contract, thường có dạng `https://backend.example.com/api/v1` như [.env.example](../../.env.example).
- `VITE_*` được nhúng lúc build: đổi giá trị phải build lại. Biến server được nạp lúc process khởi động.
- Hướng dẫn dùng **PM2 fork, một instance mỗi môi trường**, theo [mẫu trong repo](../../scripts/ecosystem.config.example.cjs). `scripts/lib.sh` không tự đặt preset cluster.
- Deploy và rollback build tại chỗ, có thể gián đoạn vì xoá `.output` đang được process cũ dùng. Chọn thời điểm phù hợp; repo chưa có cơ chế đổi release để tránh gián đoạn.
- Repo chứa script triển khai; `.env`, ecosystem PM2 thực tế và cấu hình Nginx được quản lý trên VPS, không commit secrets.

## Nguồn đối chiếu

| Nội dung | Source |
| --- | --- |
| Lệnh build/start, phiên bản pnpm | [package.json](../../package.json) |
| Build Vite/Nitro | [vite.config.ts](../../vite.config.ts) |
| Env công khai/server | [env.ts](../../src/config/env.ts), [env.server.ts](../../src/config/env.server.ts), [.env.example](../../.env.example) |
| Tham số, smoke test, log history | [scripts/lib.sh](../../scripts/lib.sh) |
| Deploy / rollback | [deploy.sh](../../scripts/deploy.sh), [rollback.sh](../../scripts/rollback.sh) |
| Workflow | [Production](../../.github/workflows/deploy-vps-prod.yml), [Beta](../../.github/workflows/deploy-vps-beta.yml), [PR checks](../../.github/workflows/pr-check.yml) |
