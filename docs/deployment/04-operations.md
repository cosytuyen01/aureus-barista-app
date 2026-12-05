# 4. Vận hành, cập nhật và rollback

[Mục lục](README.md) · [Thiết lập GitHub Actions](03-github-actions.md)

## 1. Kiểm sau deploy

Ví dụ cho production, thay tên app/domain khi kiểm beta:

```bash
pm2 status
pm2 logs aureus-barista --lines 100 --nostream
curl -fI https://app.example.com/
curl -I https://app.example.com/dashboard
curl -fI https://app.example.com/auth/login/
```

Kết quả mong đợi: process online, số restart không tăng liên tục, landing/login truy cập được, `/dashboard` trả 308 sang `/dashboard/`. Với app đã hoạt động, kiểm các luồng sau trên giao diện:

- `/` hiển thị landing, `/auth/login/` hiển thị form.
- Đăng nhập bằng mock account khi `VITE_USE_MOCK_AUTH=true`, hoặc tài khoản backend khi tắt mock; `/dashboard/` render và `/users/` hiển thị mock/API đúng với `VITE_USE_MOCK`.
- Tài khoản buộc đổi mật khẩu đi tới `/auth/change-password/`, đổi xong đăng nhập lại.
- Refresh trang vẫn giữ phiên; logout đưa về login.
- Dev Portal chỉ vào được bằng vai trò `Admin` của template.
- Chuyển ngôn ngữ và theme, kiểm không có lỗi Network/console.
- Response HTML khu vực được bảo vệ có `Cache-Control: private, no-store`.

Theo dõi PM2, 5xx và RAM trong 15 phút đầu. Smoke test trong script chỉ thử URL đã cấu hình bằng `curl -sf`; landing trả thành công chưa chứng minh login/backend hoạt động.

## 2. Cập nhật phiên bản

Trên máy dev, trước khi push:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Contract/E2E chạy riêng sau khi có server và tài khoản kiểm thử; xem [playwright.config.ts](../../playwright.config.ts) và [tests/contract/support.ts](../../tests/contract/support.ts). Base URL mặc định hiện là `http://localhost:3005`; dev Vite dùng `3005`, nên đặt `CONTRACT_BASE_URL` đúng server muốn kiểm. Không chạy bộ test có đăng nhập bằng tài khoản thật trên production nếu chưa xác định các thao tác của test.

Sau khi PR checks thành công và merge vào nhánh đích, chạy workflow tương ứng. Có thể deploy trực tiếp trên VPS bằng user `deploy`:

```bash
APP_NAME=aureus-barista ENV=beta BETA_URL=https://beta.example.com/ bash /var/www/aureus-barista-beta/scripts/deploy.sh
APP_NAME=aureus-barista ENV=prod PROD_URL=https://app.example.com/ bash /var/www/aureus-barista/scripts/deploy.sh
```

Chọn lệnh cho môi trường cần deploy; kiểm beta xong mới chạy production. Không cần `chmod +x` vì gọi qua `bash`.

Script hiện thực hiện:

1. `git fetch` và `git reset --hard origin/<branch>` (`main` cho prod, `staging` cho beta).
2. `pnpm install --frozen-lockfile`.
3. Xoá `.output`, chạy `pnpm typecheck`, rồi `pnpm build`.
4. `pm2 startOrReload <ecosystem> --only <app>`, sau đó `pm2 save`.
5. Smoke test: tối đa 6 lần, mỗi request timeout 10 giây, nghỉ 3 giây khi lỗi.
6. Ghi SHA vào `~/deploy-history.log` nếu smoke test thành công.

**Có thể gián đoạn từ lúc xoá `.output` tới khi build/reload xong.** Nếu typecheck/build thất bại sau khi xoá output, process cũ vẫn có thể chạy nhưng thiếu asset/chunk. Nếu smoke test thất bại, script báo lỗi nhưng **không tự rollback**.

### Các tham số script

Theo [scripts/lib.sh](../../scripts/lib.sh):

| Biến | Bắt buộc / mặc định |
| --- | --- |
| `ENV` | Bắt buộc: `prod` hoặc `beta` |
| `APP_NAME` | Bắt buộc, ví dụ `aureus-barista` |
| `URL` | URL smoke test; nếu không đặt thì lấy `PROD_URL` hoặc `BETA_URL` tương ứng, thiếu cả hai thì dừng |
| `APP_DIR` | Prod: `/var/www/$APP_NAME`; beta: `/var/www/$APP_NAME-beta` |
| `BRANCH` | Prod: `main`; beta: `staging` |
| `PM2_APP` | Prod: `$APP_NAME`; beta: `$APP_NAME-beta`; phải trùng entry trong ecosystem |
| `ECOSYSTEM` | `/var/www/ecosystem.config.cjs` |
| `HISTORY_LOG` | `$HOME/deploy-history.log` của user chạy lệnh |

Nếu dùng thư mục/process khác ví dụ, truyền `APP_DIR`/`PM2_APP` tương ứng. Workflow hiện chỉ truyền `APP_NAME`, `APP_DIR` và URL; muốn ghi đè branch/process/ecosystem qua CI cần cập nhật workflow.

## 3. Đổi env: khi nào build lại?

| Thay đổi | Cách áp dụng |
| --- | --- |
| `VITE_*` | Sửa `.env` trong đúng thư mục, deploy lại để build rồi reload |
| `API_PROXY_TARGET`, `DEV_SECRET`, `REFRESH_TOKEN_MAX_AGE_DAYS` | Sửa `.env`, reload đúng process để Node đọc lại file |
| Source, dependency | Deploy lại |
| `PORT`, `HOST`, `node_args`, `script`, mode PM2 | Sửa ecosystem, stop/start lại app có kiểm soát; đổi port phải sửa Nginx theo |

Reload sau khi chỉ sửa biến server trong `.env`:

```bash
pm2 reload /var/www/ecosystem.config.cjs --only aureus-barista
pm2 save
```

Fork một instance vẫn có gián đoạn ngắn khi reload. Nếu đổi cấu hình khởi động process, ví dụ port hoặc đường dẫn env:

```bash
pm2 delete aureus-barista
pm2 start /var/www/ecosystem.config.cjs --only aureus-barista
pm2 save
sudo nginx -t
sudo systemctl reload nginx
```

Chỉ xoá đúng process cần đổi. Sau thay đổi, làm lại checklist ở mục 1.

## 4. Rollback về commit đã chạy ổn

Dùng khi phiên bản mới gây lỗi nghiêm trọng và đã xác định cần quay lại bản cũ. Trên VPS:

```bash
tail -n 30 ~/deploy-history.log
```

Log dùng chung cho prod/beta, chọn đúng dòng môi trường và SHA. Rollback beta hoặc production bằng **một** lệnh tương ứng:

```bash
APP_NAME=aureus-barista ENV=beta BETA_URL=https://beta.example.com/ bash /var/www/aureus-barista-beta/scripts/rollback.sh <COMMIT_SHA>
APP_NAME=aureus-barista ENV=prod PROD_URL=https://app.example.com/ bash /var/www/aureus-barista/scripts/rollback.sh <COMMIT_SHA>
```

[rollback.sh](../../scripts/rollback.sh) reset checkout về SHA → install theo lockfile cũ → xoá `.output` → build → PM2 reload → smoke test → ghi history. Không chạy typecheck, không tự fetch SHA, không tự quay lại nếu rollback build lỗi. SHA phải có trong clone; nếu thiếu, fetch nhánh chứa commit trước khi thử lại.

Rollback chỉ đổi checkout trên VPS, không push ngược GitHub. `.env` ngoài git vẫn giữ giá trị hiện tại; nếu lỗi do đổi env thì khôi phục env phù hợp trước khi build/reload. Script không hoàn tác database hay cấu hình backend. Lần deploy tiếp theo sẽ lại lấy đầu nhánh từ GitHub, vì vậy sửa/revert commit lỗi trên nhánh trước khi deploy lại.

Sau rollback, chạy đầy đủ checklist mục 1 và ghi lại SHA đang phục vụ.

## 5. Đọc log và xử lý lỗi thường gặp

```bash
pm2 status
pm2 describe aureus-barista
pm2 logs aureus-barista --lines 100 --nostream
sudo tail -n 100 /var/log/nginx/error.log
sudo ss -tlnp | rg '3005|3006'
free -h
df -h /
```

| Dấu hiệu | Kiểm tra đầu tiên |
| --- | --- |
| Nginx 502 | Process online, đúng port, log app, cổng loopback; thử `curl -I http://127.0.0.1:3005/` |
| Login lỗi nhưng landing vẫn mở | `VITE_USE_MOCK_AUTH` có đúng ý định không; nếu dùng API, kiểm tra `API_PROXY_TARGET` theo backend contract, backend truy cập được, tài khoản hợp lệ, HTTPS và cookie; nếu dùng mock, kiểm `JWT_SECRET` |
| `node: ... .env: not found` | `node_args` trỏ file `.env` tuyệt đối, file tồn tại và user PM2 đọc được |
| PM2 restart liên tục | Stack trace app, thiếu env, port trùng, RAM vượt `max_memory_restart` |
| Build lỗi/OOM | Log build, dung lượng đĩa và RAM; không reload bản build thiếu |
| Đổi `VITE_*` nhưng vẫn giá trị cũ | Đã build lại chưa; có `.env.local` ghi đè trên VPS không |
| `Set APP_NAME` / `Set URL...` | Truyền đủ biến ở mục 2 hoặc kiểm GitHub variables |
| `curl` lỗi SSL nhưng browser mở được | Chain thiếu intermediate, sai domain hoặc hết hạn; xem lại file SSL đã chọn |
| SSH được nhưng Actions fetch repo lỗi | SSH key/PAT đọc repo đã hết hạn, chưa được duyệt hoặc thiếu quyền; kiểm `git ls-remote` dưới đúng user |

Khi cert thay đổi: [Let's Encrypt](ssl-letsencrypt.md#4-kiểm-tra-và-gia-hạn) hoặc [chứng chỉ công ty](ssl-company.md#6-kiểm-chứng-và-theo-dõi-gia-hạn). Giữ `pm2-logrotate` hoạt động và theo dõi dung lượng đĩa; không xoá output của app đang chạy để dọn đĩa.
