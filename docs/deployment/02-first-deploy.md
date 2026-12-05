# 2. Deploy lần đầu: env, PM2 và Nginx

[Mục lục](README.md) · Trước đó: [Chuẩn bị VPS](01-vps-setup.md)

Chạy các bước bằng user `deploy`. Production và beta dùng cùng backend hay backend riêng là quyết định của dự án; điền URL đã được đội backend cung cấp.

## 1. Clone hai môi trường

Repo GitHub cần có nhánh `main` và `staging` trước khi chạy:

```bash
sudo install -d -o deploy -g deploy /var/www/aureus-barista /var/www/aureus-barista-beta
git clone -b main https://github.com/<OWNER>/<REPO>.git /var/www/aureus-barista
git clone -b staging https://github.com/<OWNER>/<REPO>.git /var/www/aureus-barista-beta
```

Nếu thư mục đã có ứng dụng, không clone đè; kiểm tra `git remote -v`, branch và thay đổi cục bộ trước. Script redeploy dùng `git reset --hard`, vì vậy không sửa source trực tiếp trên VPS.

## 2. Tạo `.env` cho từng môi trường

```bash
cd /var/www/aureus-barista
cp .env.example .env
chmod 600 .env
nano .env
```

Mẫu dưới đây chạy bằng mock, không cần backend. Tạo một `JWT_SECRET` riêng, ngẫu nhiên cho mỗi môi trường:

```dotenv
VITE_APP_ENV=production
VITE_SITE_URL=https://app.example.com/
VITE_API_BASE_URL=/api/proxy
VITE_USE_MOCK_AUTH=true
VITE_USE_MOCK=true
API_PROXY_TARGET=
JWT_SECRET=<secret-random-riêng-của-môi-trường>
REFRESH_TOKEN_MAX_AGE_DAYS=7
```

Lặp lại trong `/var/www/aureus-barista-beta`. Đặt `VITE_APP_ENV=staging`, `VITE_SITE_URL=https://beta.example.com/` và `JWT_SECRET` khác production.

Tạo secret trên VPS rồi chép giá trị vào `.env` bằng editor; không đưa secret vào `VITE_*`:

```bash
openssl rand -base64 32
```

Khi backend thật sẵn sàng, sửa **cả** `VITE_USE_MOCK_AUTH=false` và `VITE_USE_MOCK=false`, đặt `API_PROXY_TARGET` theo API contract (mẫu trong [.env.example](../../.env.example): `https://api.example.com/api/v1`), rồi build lại. Backend URL không có một hậu tố chung bắt buộc: phải khớp contract backend vì server gọi path auth tương đối như `/auth/login`.

| Biến | Ý nghĩa / cách thay đổi |
| --- | --- |
| `VITE_APP_ENV` | Build: `production` ẩn chi tiết lỗi, `staging` hiện chi tiết để kiểm thử; cả hai vẫn chạy `NODE_ENV=production` |
| `VITE_SITE_URL` | Build: URL công khai, có `/` cuối; dùng cho metadata, robots và sitemap |
| `VITE_API_BASE_URL` | Build: giữ `/api/proxy` để trình duyệt gọi cùng origin |
| `VITE_USE_MOCK_AUTH` | Build: `true` bật mock login; `false` dùng auth backend thật |
| `VITE_USE_MOCK` | Build: `true` dùng mock cho dữ liệu module `users`; `false` gọi service backend |
| `API_PROXY_TARGET` | Runtime: base URL backend; đặt theo contract, ví dụ `https://api.example.com/api/v1`; để trống khi chỉ dùng mock |
| `JWT_SECRET` | Runtime: secret ký token mock; bắt buộc và phải riêng cho từng môi trường khi `VITE_USE_MOCK_AUTH=true` |
| `REFRESH_TOKEN_MAX_AGE_DAYS` | Runtime: số ngày giữ cookie refresh; khớp TTL của backend |
| `DEV_SECRET` | Runtime, tuỳ chọn: chỉ cần nếu backend yêu cầu `X-Dev-Secret` cho API `/dev/*` |
| `NODE_ENV`, `PORT`, `HOST` | Runtime: đặt trong ecosystem ở bước 4 |

Không đặt secret vào `VITE_*`. `.env` được PM2 nạp lúc chạy; các biến `VITE_*` cũng được Vite đọc khi build, vì vậy phải có trước `pnpm build`.

Kiểm tra kết nối từ VPS tới backend:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://api.example.com/api/v1/profile/me
```

Chỉ chạy kiểm tra này khi đã bật backend thật; thường trả 401 khi chưa đăng nhập. Lỗi DNS/TLS/kết nối phải xử lý trước; 404 cần kiểm tra base URL. Không bỏ kiểm tra TLS để che lỗi chứng chỉ backend.

Vite tự đọc `.env` khi build. Nitro chạy trực tiếp bằng Node không tự nạp file này; PM2 sẽ nạp qua `--env-file` ở bước 4. Không tạo thêm `.env.local` trên VPS, vì giá trị cũ trong đó có thể ghi đè env lúc build.

## 3. Cài dependency, kiểm tra và build

Chạy lần lượt trong **mỗi** thư mục app:

```bash
cd /var/www/aureus-barista
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
test -f .output/server/index.mjs
test -d .output/public
```

Sau đó đổi `cd` sang `/var/www/aureus-barista-beta` và chạy lại các lệnh. `pnpm build` tạo ảnh WebP qua `sharp` rồi build Vite/Nitro. Không đặt `NITRO_PRESET=node-cluster` cho cấu hình fork dưới đây.

## 4. Tạo ecosystem PM2 ngoài repo

```bash
sudo nano /var/www/ecosystem.config.cjs
```

Nếu file đã quản lý app khác, thêm hai entry vào mảng `apps` hiện tại, không ghi đè toàn bộ file:

```js
module.exports = {
  apps: [
    {
      name: "aureus-barista",
      cwd: "/var/www/aureus-barista",
      script: ".output/server/index.mjs",
      node_args: "--env-file=/var/www/aureus-barista/.env",
      exec_mode: "fork",
      instances: 1,
      env: { NODE_ENV: "production", PORT: "3005", HOST: "127.0.0.1" },
      max_memory_restart: "800M",
      time: true,
    },
    {
      name: "aureus-barista-beta",
      cwd: "/var/www/aureus-barista-beta",
      script: ".output/server/index.mjs",
      node_args: "--env-file=/var/www/aureus-barista-beta/.env",
      exec_mode: "fork",
      instances: 1,
      env: { NODE_ENV: "production", PORT: "3006", HOST: "127.0.0.1" },
      max_memory_restart: "800M",
      time: true,
    },
  ],
}
```

`800M` là ngưỡng restart minh hoạ cho mỗi process, không phải lượng RAM được cấp sẵn. Chọn VPS đủ RAM cho cả backend nếu dùng chung, hai process FE và quá trình build; theo dõi RAM thực tế để điều chỉnh. Hai entry đặt `HOST=127.0.0.1` để chỉ Nginx truy cập được.

```bash
pm2 start /var/www/ecosystem.config.cjs --only aureus-barista
pm2 start /var/www/ecosystem.config.cjs --only aureus-barista-beta
pm2 save
pm2 startup systemd
```

Chạy đúng lệnh `sudo ...` mà `pm2 startup` in ra, rồi `pm2 save` lần nữa. Bật xoay log và kiểm tra:

```bash
pm2 install pm2-logrotate
pm2 status
curl -fI http://127.0.0.1:3005/
curl -fI http://127.0.0.1:3006/
sudo ss -tlnp | rg '3005|3006'
```

Cả hai process phải online, cổng chỉ nghe loopback. Log mặc định xem bằng `pm2 logs <tên-app>`; `pm2 describe <tên-app>` cho biết đường dẫn file log.

## 5. Tạo Nginx HTTP trước khi cấp SSL

Tạo `/etc/nginx/sites-available/aureus-barista.conf`:

```nginx
server {
    listen 80;
    server_name app.example.com;
    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Tạo file `/etc/nginx/sites-available/aureus-barista-beta.conf` với cùng nội dung, thay domain thành `beta.example.com` và port thành `3006`.

```bash
sudo ln -s /etc/nginx/sites-available/aureus-barista.conf /etc/nginx/sites-enabled/aureus-barista.conf
sudo ln -s /etc/nginx/sites-available/aureus-barista-beta.conf /etc/nginx/sites-enabled/aureus-barista-beta.conf
sudo nginx -t
sudo systemctl reload nginx
curl -fI http://app.example.com/
curl -fI http://beta.example.com/
```

Nếu symlink đã có thì bỏ qua lệnh tạo tương ứng. HTTP ở đây chỉ để kiểm kết nối và cấp SSL, chưa dùng để đăng nhập vì cookie production yêu cầu HTTPS.

## 6. Chọn cách cấp SSL rồi hoàn tất

- Chưa có chứng chỉ: làm theo [SSL Let's Encrypt](ssl-letsencrypt.md).
- Đã có chứng chỉ công ty: làm theo [SSL công ty cấp](ssl-company.md).

Thực hiện cho từng domain. Sau khi HTTPS hợp lệ, làm [checklist kiểm sau deploy](04-operations.md#1-kiểm-sau-deploy), rồi cấu hình [GitHub Actions](03-github-actions.md).
