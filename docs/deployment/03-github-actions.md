# 3. Thiết lập GitHub Actions

[Mục lục](README.md) · Trước đó: [Deploy lần đầu và SSL](02-first-deploy.md)

Chỉ cấu hình bước này sau khi VPS đã clone repo, có `.env`, PM2 chạy được và HTTPS hợp lệ. Workflow hiện tại SSH vào VPS để gọi script **đã có trên VPS**, không tự chuẩn bị máy chủ lần đầu.

## 1. Chuẩn bị branch và PR checks

Đảm bảo các file sau đã có trên default branch của GitHub để có thể chạy bằng nút **Run workflow**:

- [deploy-vps-prod.yml](../../.github/workflows/deploy-vps-prod.yml)
- [deploy-vps-beta.yml](../../.github/workflows/deploy-vps-beta.yml)

[pr-check.yml](../../.github/workflows/pr-check.yml) chạy trên PR vào `main` và `staging`, gồm bốn job: `lint`, `typecheck`, `build`, `test`. Job test chạy unit test, parity messages và kiểm manifest ảnh. **Chưa có contract/E2E trong CI.**

Trong Settings → Rules/Rulesets hoặc Branch protection của repo, tạo quy tắc cho `main` và `staging`: yêu cầu PR và cả bốn status check thành công trước khi merge. Chọn đúng tên check xuất hiện sau lần chạy PR đầu tiên.

Workflow deploy là thao tác thủ công, không tự chờ PR checks. Nó deploy đầu nhánh `main`/`staging` theo script, không dùng commit của nhánh bạn chọn trong dropdown Run workflow. Nên chọn default branch chứa workflow chuẩn; đảm bảo nhánh đích đã có commit cần triển khai.

## 2. Tạo SSH key riêng cho CI

Trên máy quản trị tin cậy hoặc VPS, bằng user `deploy`, tạo key mới; không ghi đè key đã tồn tại:

```bash
ssh-keygen -t ed25519 -C "aureus-barista-github-actions" -f ~/.ssh/aureus_barista_ci -N ""
```

Đưa nội dung file `aureus_barista_ci.pub` vào `~deploy/.ssh/authorized_keys` trên VPS. Nếu vừa tạo key ngay trên VPS bằng user `deploy`:

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
cat ~/.ssh/aureus_barista_ci.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

Thử SSH bằng key mới trước khi lưu vào GitHub:

```bash
ssh -i ~/.ssh/aureus_barista_ci deploy@<VPS_IP> 'whoami'
```

Kết quả phải là `deploy`. Dùng nội dung **private key** `aureus_barista_ci` cho secret bên dưới; không gửi vào chat, log hay commit. Đây là key riêng để CI SSH vào VPS, khác SSH key/PAT mà VPS dùng để đọc repo.

## 3. Khai báo GitHub secrets và variables

Repo → Settings → Secrets and variables → Actions → **Repository secrets**:

| Secret | Giá trị |
| --- | --- |
| `VPS_HOST` | IP hoặc hostname VPS, không có `https://` |
| `VPS_USER` | `deploy` |
| `VPS_SSH_KEY` | Toàn bộ private key, gồm dòng BEGIN/END và xuống dòng |

Trong tab **Variables**, thêm repository variables:

| Variable | Giá trị theo ví dụ |
| --- | --- |
| `APP_NAME` | `aureus-barista` |
| `APP_DIR_PROD` | `/var/www/aureus-barista` |
| `APP_DIR_BETA` | `/var/www/aureus-barista-beta` |
| `PROD_URL` | `https://app.example.com/` |
| `BETA_URL` | `https://beta.example.com/` |

Điền đủ cả năm variables khi dùng cả hai workflow. Dù script có default thư mục, workflow hiện ghép `APP_DIR_*` để tìm chính script nên **không được để trống**.

Các workflow hiện không khai báo GitHub Environment. Vì vậy đặt giá trị ở cấp repository; chỉ tạo environment secrets/variables sẽ không cung cấp chúng cho job hiện tại. Biến ứng dụng `VITE_*`, `API_PROXY_TARGET` nằm trong `.env` trên VPS; workflow không gửi chúng từ GitHub xuống.

Workflow dùng cổng SSH mặc định 22. Nếu hạ tầng dùng cổng khác, cần bổ sung input `port` cho SSH action trước khi chạy.

## 4. Chạy thử beta, rồi production

1. Merge code đã qua PR checks vào `staging`.
2. GitHub → Actions → **Deploy Beta to VPS** → **Run workflow**.
3. Đợi job thành công, kiểm log install/typecheck/build, PM2, smoke test.
4. Làm [checklist kiểm sau deploy](04-operations.md#1-kiểm-sau-deploy) cho beta.
5. Merge phiên bản đã kiểm sang `main`, chạy **Deploy Production to VPS**, kiểm lại production.

Không push lên `staging` rồi chờ auto deploy: cả hai workflow chỉ có `workflow_dispatch`. Không chạy hai lần deploy đồng thời vào cùng thư mục; workflow hiện chưa có khoá concurrency.

Nếu không thấy nút Run workflow, kiểm file workflow đã có trên default branch và quyền Actions của tài khoản. Nếu SSH lỗi, kiểm host/user/key, cổng 22 và `authorized_keys`. Nếu `git fetch` lỗi, kiểm PAT trên VPS — đổi CI SSH key không sửa được lỗi git-auth.

Các lần cập nhật sau xem [Vận hành và rollback](04-operations.md).
