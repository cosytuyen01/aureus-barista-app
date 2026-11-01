# Deploy VPS Ubuntu 22.04 — PM2 + Nginx

> Runbook self-host, song song với [`deployment-guide.md`](deployment-guide.md).
>
> App chạy TanStack Start: SSR, server function (auth, dữ liệu), server route proxy `src/routes/api.proxy.$.ts`, ký token mock qua `jose` → **không static export được**. Bắt buộc chạy Node server của Nitro: `node .output/server/index.mjs` (sau `pnpm build`).
>
> Doc này viết từ thời Next.js; các gotcha chỉ đúng với Next được giữ làm lịch sử và ghi rõ "(thời Next.js)".
>
> Tên domain/thư mục/tên PM2 dưới đây là **ví dụ** (`app.example.com`, `beta.example.com`, `my-app`) — thay bằng giá trị thực của dự án, khai qua GitHub vars (xem 4.5 và [`deployment-guide.md`](deployment-guide.md) §10.1).

## Environments

Cả 2 environment chạy **chung 1 VPS**, khác thư mục/branch/port, tách domain bằng Nginx `server_name`.

| | Production | Beta |
|---|---|---|
| Domain | `app.example.com` | `beta.example.com` |
| Branch | `main` | `staging` |
| Thư mục | `/var/www/my-app` | `/var/www/my-app-beta` |
| Port nội bộ | `3005` | `3006` |
| PM2 app name | `my-app` | `my-app-beta` |
| PM2 mode | `cluster`, 2 instances | `fork`, 1 instance |
| Deploy trigger | `workflow_dispatch` (tay) | `workflow_dispatch` (tay) |
| SSL cert | Let's Encrypt (Kịch bản A) hoặc cert thương mại (Kịch bản B) — xem Phần 1.6 | Như prod |

**VPS user:** ví dụ `deploy` (sudo). VPS do 1 người quản lý có thể dùng luôn tài khoản cá nhân; team nhiều người nên tạo user `deploy` riêng chỉ có quyền cần thiết thay vì dùng tài khoản cá nhân.

## Trade-off đã chọn

| Quyết định | Chọn | Vì sao |
|---|---|---|
| VPS riêng cho beta vs chung VPS + port khác | **Chung VPS** | Rẻ hơn, đủ cách ly nếu cap resource đúng (`max_memory_restart` riêng từng app). Tách VPS riêng chỉ cần khi traffic/test load thật sự nặng. |
| Process manager | PM2 (cluster cho prod, fork cho beta) | Không có Dockerfile trong repo → bare-metal PM2 là đường đi ít lực cản nhất. Docker là upgrade path sau nếu cần reproducibility/multi-VPS. |
| Deploy layout | Pull tại chỗ (`git reset --hard`) trong 1 thư mục/env, không dùng releases/symlink kiểu Capistrano | PM2 cluster reload (prod) đã cho zero-downtime; symlink-releases là over-engineering cho quy mô này (YAGNI). |
| Reverse proxy | Nginx + certbot, 2 server block riêng theo domain | Chuẩn, nhẹ, TLS termination + static asset caching cho `_next/static`. |
| Redeploy trigger | Cả 2 env: manual `workflow_dispatch` | Ban đầu định để beta auto (`push staging`) cho nhanh, nhưng đổi qua manual để tránh code lỗi tự deploy đè lên bản đang chạy — bấm tay tốn thêm 10s nhưng an toàn hơn. Rollback thì **không** áp dụng gate này (xem 4.2) — deploy và rollback có mục đích ngược nhau. |
| Rollback | `scripts/rollback.sh` chạy tay qua SSH, không qua GitHub Actions | Rollback là hành động cứu hoả — ưu tiên tốc độ, thêm 1 layer CI (mở web, điền form, chờ runner) đi ngược mục đích. Deploy cần gate (an toàn), rollback cần nhanh — không nên đối xứng. |
| Git auth trên VPS | PAT (`~/.netrc`) thay vì Deploy Key | Deploy Key có thể bị tắt ở cấp tổ chức GitHub — PAT là fallback, scope `repo` read-only. |
| SSL cert | Certbot (Let's Encrypt) khi chưa có cert thương mại; chuyển sang cert thương mại khi tổ chức cấp | Let's Encrypt free + auto-renew nhưng chỉ DV; cert thương mại đến muộn hơn quy trình xin cấp — cần path B chạy được ngay trong lúc chờ. Xem Phần 1.6. |

**Gotcha quan trọng phải nhớ:** `VITE_*` env vars được **bake vào bundle lúc build**, không phải lúc runtime. Đổi `VITE_API_BASE_URL` hay `VITE_USE_MOCK_AUTH` → phải `pnpm build` lại, restart/reload không đủ. `JWT_SECRET`, `API_PROXY_TARGET`, `DEV_SECRET` (server-only) thì đọc lúc runtime, reload là đủ. Áp dụng cho **cả 2 env**.

**Gotcha — Nitro không tự đọc `.env` lúc chạy:** `next start` từng tự nạp `.env`; `node .output/server/index.mjs` thì không. Biến server phải đến từ môi trường của process: entry PM2 dùng `node_args: "--env-file=.env"` (xem 2.3) hoặc khai thẳng trong `env`. `pnpm start` ở local đã kèm `--env-file-if-exists=.env --env-file-if-exists=.env.local`.

**Gotcha (thời Next.js):** `node_modules/.bin/next` do pnpm tạo là **shell script wrapper**, PM2 parse như JS → `SyntaxError`. Không còn áp dụng: `script` giờ trỏ thẳng file JS `.output/server/index.mjs`.

**Gotcha SSL đã gặp thực tế:** "Web mở được trên browser" **không có nghĩa** cert đã cấu hình đúng — browser tự vá chain thiếu (AIA fetching), nhưng `curl`/API server-to-server/bot preview link thì không. Luôn test bằng `curl -sf` (không `-k`) để biết chắc. Chi tiết + cách ráp chain đúng ở Phần 1.6.

---

## Phần 1 — Setup VPS Ubuntu 22.04 (làm 1 lần, dùng chung cho cả 2 env)

### 1.1. User + hardening SSH

Dùng user sudo có sẵn, hoặc tạo user `deploy` riêng cho deploy (best practice cho team nhiều người):

```bash
# Nếu cần tạo user riêng (optional):
adduser deploy
usermod -aG sudo deploy
ssh-copy-id deploy@203.0.113.10
```

Sửa `/etc/ssh/sshd_config`:

```
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
```

```bash
sudo systemctl restart ssh
```

### 1.2. Firewall + fail2ban

```bash
sudo apt update && sudo apt install -y ufw fail2ban
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

sudo systemctl enable --now fail2ban
```

### 1.3. Node.js 24 + pnpm (corepack) + PM2

Repo pin Node 24 qua `.nvmrc`. Dùng NodeSource cho single-VPS (đơn giản hơn nvm khi chỉ chạy 1 Node version — lý do xem `vps-deploy-lessons-learned.md` §1):

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs build-essential git

node -v   # v24.x
corepack enable
corepack prepare pnpm@10.30.3 --activate   # khớp `packageManager` trong package.json
pnpm -v

sudo npm install -g pm2
pm2 --version
```

### 1.4. Nginx + Certbot

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
sudo systemctl enable --now nginx
```

### 1.5. Git auth cho repo private — PAT (khi Deploy Keys không dùng được)

Một số tổ chức GitHub tắt Deploy Keys ở cấp tổ chức → dùng **Personal Access Token (PAT)** thay thế:

1. GitHub → Settings (cá nhân) → Developer settings → Personal access tokens (classic) → Generate new token, scope `repo` (read-only đủ dùng)
2. Trên VPS, tạo `~/.netrc`:

```bash
cat > ~/.netrc << 'EOF'
machine github.com
login <your-github-username>
password <PAT>
EOF
chmod 600 ~/.netrc
```

3. Verify:

```bash
git clone https://github.com/<org>/<repo>.git /tmp/test-clone && rm -rf /tmp/test-clone
```

### 1.6. SSL Certificate — 2 kịch bản

Domain mới luôn rơi vào 1 trong 2 trường hợp: **chưa có cert thương mại** (dùng ngay Let's Encrypt để có HTTPS) hoặc **đã được cấp cert từ CA thương mại** — cần ráp thủ công. Áp dụng lệnh dưới cho domain cụ thể đang setup (thay `<domain>`).

#### Kịch bản A — Chưa có cert thương mại: Certbot (Let's Encrypt, miễn phí, tự renew)

Dùng khi domain mới cần HTTPS ngay, chưa xin được cert thương mại.

```bash
# Nginx site đã có (HTTP-only) → dùng plugin tự sửa config
sudo certbot --nginx -d <domain>
```

Nếu `--nginx` fail (site chưa tồn tại trong `sites-enabled`, hoặc server block `listen 443 ssl` chưa có `ssl_certificate` placeholder khiến Nginx không load được để plugin parse):

```bash
sudo systemctl stop nginx        # certonly --standalone cần tự chiếm port 80
sudo certbot certonly --standalone -d <domain>
sudo systemctl start nginx
```

Rồi tự thêm 2 dòng vào server block `listen 443 ssl`:
```nginx
ssl_certificate /etc/letsencrypt/live/<domain>/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/<domain>/privkey.pem;
```

```bash
sudo nginx -t && sudo systemctl reload nginx
sudo certbot renew --dry-run     # verify auto-renew (cron/systemd timer certbot tự cài) hoạt động
```

**Trade-off:** miễn phí + tự renew (không phải lo hết hạn), nhưng chỉ DV (Domain Validation — xác thực sở hữu domain, không xác thực danh tính tổ chức) và rate-limit theo domain/tuần từ Let's Encrypt.

#### Kịch bản B — Đã có cert thương mại: ráp thủ công từ `.pfx` + `.crt`

File cấp thường gồm: `star_<domain>.pfx` (leaf cert + private key, có password), có thể kèm `ChainCA1.crt`, `ChainCA2.crt`, `RootCA.crt` (intermediate/root rời), đôi khi có thêm `CHAIN_*.pfx` (bundle sẵn — **không mặc định tin**, luôn verify lại theo quy trình dưới).

**Bước 1 — Convert `.pfx` → PEM** (upload `.pfx` lên VPS qua `scp` trước):

```bash
# OpenSSL 3.x (Ubuntu 22.04) tắt cipher cũ RC2 mặc định trong .pfx đời cũ → cần -legacy
openssl pkcs12 -legacy -in star_domain.pfx -clcerts -nokeys -out leaf.pem
openssl pkcs12 -legacy -in star_domain.pfx -nocerts -nodes -out privkey.pem
```

**Bước 2 — Xác định đúng thứ tự chain** (không đoán theo tên file `ChainCA1`/`ChainCA2` — thứ tự trong tên **không đảm bảo** đúng thứ tự ký thật):

```bash
openssl x509 -in leaf.pem -noout -issuer
openssl x509 -in ChainCA1.crt -noout -subject -issuer
openssl x509 -in ChainCA2.crt -noout -subject -issuer
openssl x509 -in RootCA.crt -noout -subject -issuer
```

Nối chuỗi bằng cách khớp: cert nào có `subject` **trùng** `issuer` của cert trước thì đứng ngay sau nó. Dừng lại **trước** Root CA (self-signed, đã có sẵn trong trust store client — không cần gửi).

**Bước 3 — Ráp `fullchain.pem`** (leaf trước, theo đúng thứ tự vừa xác định ở bước 2):

```bash
cat leaf.pem <intermediate-gần-leaf-nhất>.crt <intermediate-tiếp-theo>.crt > fullchain.pem
grep -c "BEGIN CERTIFICATE" fullchain.pem   # phải khớp số lượng cert vừa nối (không tính root)
```

**Bước 4 — Deploy vào Nginx:**

```bash
sudo mkdir -p /etc/ssl/<company>-wildcard
sudo mv fullchain.pem privkey.pem /etc/ssl/<company>-wildcard/
sudo chmod 644 /etc/ssl/<company>-wildcard/fullchain.pem /etc/ssl/<company>-wildcard/privkey.pem   # 644, KHÔNG phải 600 — worker Nginx (user www-data) cần đọc được, xem gotcha bên dưới
```

Server block `listen 443 ssl`:
```nginx
ssl_certificate /etc/ssl/<company>-wildcard/fullchain.pem;
ssl_certificate_key /etc/ssl/<company>-wildcard/privkey.pem;
```

```bash
sudo nginx -t && sudo systemctl restart nginx   # restart, KHÔNG chỉ reload — xem gotcha bên dưới
```

**Bước 5 — Verify (2 lớp, cả 2 phải pass):**

```bash
# Đếm đủ cert server thực sự gửi (cần -showcerts, thiếu flag này luôn đếm ra 1)
echo | openssl s_client -connect <domain>:443 -servername <domain> -showcerts 2>/dev/null | grep -c "BEGIN CERTIFICATE"

# Test thực chiến — client thật gặp phải, phải pass KHÔNG cần -k
curl -sf https://<domain>/ > /dev/null && echo "✅ Chain OK"
```

**Bước 6 — Dọn file nhạy cảm khỏi VPS:**

```bash
shred -u /tmp/*.pfx /tmp/*.pem /tmp/*.crt 2>/dev/null
```

**⚠️ 6 gotcha đã gặp thực tế khi làm bước này — đọc trước khi làm để tránh lặp lại:**

1. **`openssl pkcs12 -clcerts` chỉ lấy leaf, cố tình bỏ qua CA cert** — dù `.pfx` gốc có đủ chain, dùng riêng `-clcerts` (không kèm `-cacerts`) sẽ mất intermediate. Có sẵn file `.crt` rời thì ráp thủ công (Bước 2-3) đáng tin hơn phụ thuộc `.pfx` bundle đúng/đủ.
2. **Tên file `.crt` không đảm bảo thứ tự** — `ChainCA1` có thể đứng SAU `ChainCA2` trong chain thật. Luôn verify bằng `-issuer`/`-subject` (Bước 2), không đoán theo số trong tên.
3. **`openssl s_client` mặc định chỉ in PEM của leaf** — thiếu `-showcerts` sẽ luôn đếm ra `1` dù chain đã đủ, gây hiểu lầm "vẫn lỗi" dù thực ra đã fix xong (Bước 5).
4. **Quyền file `privkey.pem` phải cho `www-data` đọc được** — để `600` (owner khác `www-data`) thì `nginx reload`/`restart` **fail âm thầm**, Nginx tự giữ nguyên cert cũ (behavior cố ý để tránh downtime khi reload lỗi), `nginx -t` không phát hiện được vì chỉ check syntax, không check quyền đọc lúc runtime. Luôn `chmod 644` + `restart` (không chỉ `reload`) sau khi đổi cert.
5. **Cert thương mại KHÔNG tự renew** (khác Let's Encrypt) — theo dõi ngày hết hạn thủ công: `openssl x509 -in /etc/ssl/<company>-wildcard/fullchain.pem -noout -enddate`, xin CA/tổ chức cấp lại trước khi hết hạn.
6. **Wildcard chỉ cover đúng domain gốc + subdomain của nó** — VD `*.example.com` **không** cover `app.example.org` (domain hoàn toàn khác). Domain khác domain gốc trên cert cần xin cert riêng.

---

## Phần 2 — First deploy: Production (`app.example.com`)

```bash
sudo mkdir -p /var/www/my-app
sudo chown deploy:deploy /var/www/my-app
git clone -b main https://github.com/<org>/<repo>.git /var/www/my-app
cd /var/www/my-app
```

### 2.1. `.env` production

Copy từ `.env.example`, điền giá trị thật — **không commit file này**. Nếu app đang chạy môi trường khác (staging/PaaS), đối chiếu env vars giữa các môi trường để giữ parity, đừng tự đoán giá trị:

```bash
cp .env.example .env
```

```dotenv
VITE_USE_MOCK_AUTH=true                 # đổi false khi đã nối backend thật (nhúng lúc build)
VITE_USE_MOCK=true
VITE_API_BASE_URL=/api/proxy
API_PROXY_TARGET=https://api.example.com/api/v1
JWT_SECRET=<chuỗi random ≥32 ký tự, openssl rand -base64 32 — RIÊNG cho prod>
PORT=3005
```

### 2.2. Install + typecheck + build

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
```

### 2.3. PM2 ecosystem file (dùng chung cho cả prod + beta, đặt ngoài repo)

`/var/www/ecosystem.config.cjs` — **không commit vào git** (mỗi VPS có thể khác cấu hình resource), tạo trực tiếp trên server. File này **dùng chung cho mọi app** trên cùng một VPS; tên PM2 app của mỗi entry phải khớp `PM2_APP` mà `scripts/lib.sh` dùng (mặc định `APP_NAME` / `APP_NAME-beta`) — sai tên thì `pm2 startOrReload` không tìm thấy process.

```js
// /var/www/ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: "my-app",                    // Production — app.example.com
      script: ".output/server/index.mjs", // Nitro Node server, sinh bởi `pnpm build`
      node_args: "--env-file=.env",      // Nitro không tự đọc .env (khác next start)
      cwd: "/var/www/my-app",
      instances: 2,
      exec_mode: "cluster",
      env: { NODE_ENV: "production", PORT: 3005 },
      max_memory_restart: "800M",        // tính riêng từng instance; đừng hạ dưới ~600M (xem gotcha bên dưới)
      error_file: "/var/log/pm2/my-app-error.log",
      out_file: "/var/log/pm2/my-app-out.log",
      merge_logs: true,
      time: true,
    },
    {
      name: "my-app-beta",               // Beta — beta.example.com
      script: ".output/server/index.mjs",
      node_args: "--env-file=.env",
      cwd: "/var/www/my-app-beta",
      instances: 1,
      exec_mode: "fork",
      env: { NODE_ENV: "production", PORT: 3006 },
      max_memory_restart: "800M",
      error_file: "/var/log/pm2/my-app-beta-error.log",
      out_file: "/var/log/pm2/my-app-beta-out.log",
      merge_logs: true,
      time: true,
    },
  ],
};
```

> `instances: 2` cluster mode (prod) → PM2 load-balance qua Node `cluster` module trên cùng port, cho phép `pm2 reload` zero-downtime. Beta dùng `fork` + 1 instance — không cần HA, tiết kiệm RAM. VPS RAM ≤1GB thì hạ prod về `instances: 1, exec_mode: "fork"` — chấp nhận downtime vài giây mỗi lần reload.

> **Gotcha đã gặp thực tế (thời Next.js; số RAM cần đo lại với Nitro) — `max_memory_restart` quá thấp gây 502 chập chờn:** ban đầu đặt beta `300M` và prod `500M`. Next.js 16 vừa khởi động đã ~190-270MB, chuyển trang vài lần là vượt 300MB nên PM2 tự restart app (mất vài giây), đúng lúc đó Nginx không gọi được app và trả `502 Bad Gateway`. F5 lại thì web bình thường vì app đã bật lại. Dấu hiệu: cột `↺` trong `pm2 status` tăng liên tục, và `~/.pm2/pm2.log` có dòng `restarted because it exceeds --max-memory-restart`. Đặt `800M` trở lên. Tính RAM: prod 2 instance + beta 1 instance ≈ 3 × 800M ≈ 2.4GB, nên VPS cần ≥ 4GB; VPS nhỏ hơn thì hạ theo, nhưng không dưới ~600M mỗi app.
>
> Đổi giá trị trong file ecosystem xong phải áp dụng lại, và `pm2 reload` không phải lúc nào cũng đọc lại giá trị mới. Beta: `pm2 delete my-app-beta && pm2 start /var/www/ecosystem.config.cjs --only my-app-beta && pm2 save`. Prod thử `pm2 reload /var/www/ecosystem.config.cjs --only my-app` rồi kiểm tra: `pm2 describe my-app | grep "max memory"` phải ra `838860800` (800M); nếu vẫn số cũ thì dùng `pm2 delete` + `pm2 start` như beta (prod gián đoạn vài giây).
>
> Cách kiểm tra đã hết lỗi: `↺` đứng yên sau khi bấm chuyển trang nhiều. Nếu `↺` vẫn tăng dù đã 800M thì app đang rò rỉ RAM chứ không chỉ do giới hạn thấp, cần đo RAM theo thời gian (`pm2 monit`).

```bash
sudo mkdir -p /var/log/pm2 && sudo chown deploy:deploy /var/log/pm2

pm2 start /var/www/ecosystem.config.cjs --only my-app
pm2 save
pm2 startup systemd   # chạy lệnh sudo nó in ra, để PM2 tự sống lại sau reboot VPS

pm2 install pm2-logrotate   # tránh log phình đĩa
```

### 2.4. Nginx site + SSL — Production

`/etc/nginx/sites-available/my-app.conf`:

```nginx
upstream my_app {
    server 127.0.0.1:3005;
    keepalive 64;
}

server {
    listen 80;
    server_name app.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name app.example.com;

    client_max_body_size 10m;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location /_next/static/ {
        proxy_pass http://my_app;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://my_app;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/my-app.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

**SSL cho `app.example.com`:** chưa có cert thương mại → dùng **Kịch bản A** (Phần 1.6): `sudo certbot --nginx -d app.example.com`. Khi được cấp cert thương mại (chỉ cover domain gốc + subdomain của nó — xem Phần 1.6 gotcha #6) → chuyển sang **Kịch bản B**.

Smoke test theo checklist trong [`deployment-guide.md`](deployment-guide.md#4-post-deploy-verification) (login, dashboard, LanguageSwitcher, proxy dữ liệu).

---

## Phần 3 — First deploy: Beta (`beta.example.com`)

```bash
sudo mkdir -p /var/www/my-app-beta
sudo chown deploy:deploy /var/www/my-app-beta
git clone -b staging https://github.com/<org>/<repo>.git /var/www/my-app-beta
cd /var/www/my-app-beta
```

### 3.1. `.env` beta

```bash
cp .env.example .env
```

```dotenv
VITE_USE_MOCK_AUTH=true
VITE_USE_MOCK=true
VITE_API_BASE_URL=/api/proxy
API_PROXY_TARGET=https://api.example.com/api/v1
JWT_SECRET=<chuỗi random ≥32 ký tự — RIÊNG, khác với prod>
PORT=3006
```

### 3.2. Install + build + PM2 start

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build

pm2 start /var/www/ecosystem.config.cjs --only my-app-beta
pm2 save
```

### 3.3. Nginx site + SSL — Beta

`/etc/nginx/sites-available/my-app-beta.conf`:

```nginx
upstream my_app_beta {
    server 127.0.0.1:3006;
    keepalive 32;
}

server {
    listen 80;
    server_name beta.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name beta.example.com;

    ssl_certificate /etc/ssl/example-wildcard/fullchain.pem;
    ssl_certificate_key /etc/ssl/example-wildcard/privkey.pem;

    client_max_body_size 10m;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location /_next/static/ {
        proxy_pass http://my_app_beta;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://my_app_beta;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

> Cert ví dụ ở trên: wildcard `*.example.com` do tổ chức cấp từ CA thương mại, ráp thủ công theo **Kịch bản B** (Phần 1.6) — path `/etc/ssl/example-wildcard/`. Lúc mới setup có thể chạy tạm Let's Encrypt (Kịch bản A; `certbot certonly --standalone` khi Nginx site chưa có cert để plugin `--nginx` parse), sau đó thay bằng cert thương mại khi được cấp.

```bash
sudo ln -s /etc/nginx/sites-available/my-app-beta.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### 3.4. Verify

```bash
curl -sf https://beta.example.com/ > /dev/null && echo "✅ OK"   # KHÔNG dùng -k — verify chain thật, không chỉ verify server sống
```

---

## Phần 4 — Redeploy (mỗi lần update sau)

### 4.0. PR checks blocking merge (gate trước deploy)

**Nguyên tắc:** Chỉ code đã pass checks mới được merge → deploy chỉ lấy code clean. Áp dụng cho cả PR vào `main` (prod) lẫn `staging` (beta).

`.github/workflows/pr-check.yml`:

```yaml
name: PR Checks

on:
  pull_request:
    branches: [main, staging]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v5
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint

  typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v5
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck

  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v5
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
```

Repo → Settings → Branches → thêm rule cho `main` **và** `staging` → bật **Require status checks to pass before merging**, pick `typecheck`, `build`, `lint`.

> **Gotcha:** action version cũ (`checkout@v4`, `setup-node@v4`, `action-setup@v2`) chạy trên runtime `node20` — GitHub đang deprecate, log sẽ warning "Node 20 is being deprecated". Version trên (`v5`/`v6`/`v5`) đã chạy `node24`, verify lại bằng cách check `action.yml` của action đó (`runs.using`) nếu bump version khác trong tương lai.

### 4.1. Scripts deploy: `scripts/lib.sh` + `scripts/deploy.sh`

Commit vào repo, dùng chung cho cả 2 branch. Code thật nằm trong repo, doc không chép lại để khỏi lệch.

| File | Việc |
|---|---|
| `scripts/lib.sh` | Bảng môi trường `prod`/`beta`: suy ra `APP_DIR`, `BRANCH`, tên PM2, URL smoke test từ `APP_NAME` + biến môi trường. `APP_NAME` **bắt buộc** — thiếu thì dừng. `APP_DIR`/`BRANCH`/`PM2_APP`/`PROD_URL`/`BETA_URL` tuỳ chọn, ghi đè default. Thêm môi trường = thêm 1 nhánh `case` ở đây |
| `scripts/deploy.sh` | Luồng deploy (bên dưới) |
| `scripts/rollback.sh` | Luồng rollback (4.2) |

`deploy.sh` chạy theo thứ tự:

1. `git fetch` rồi `git reset --hard origin/<branch>`
2. `pnpm install --frozen-lockfile`
3. `rm -rf .output` (build lại từ đầu; xem gotcha bên dưới)
4. `pnpm typecheck`: chặn deploy nếu fail
5. `pnpm build`
6. `pm2 startOrReload` rồi `pm2 save`: lần đầu tự `start`, các lần sau tự `reload` (prod cluster: không downtime lúc đổi process)
7. Smoke test `curl -sf` (không `-k`), thử tối đa 6 lần cách nhau 3 giây
8. Ghi một dòng vào `~/deploy-history.log`

```bash
chmod +x scripts/*.sh
```

Redeploy tay (truyền đủ `APP_NAME` và URL smoke test):

```bash
ssh deploy@203.0.113.10 'APP_NAME=my-app ENV=prod URL=https://app.example.com/ /var/www/my-app/scripts/deploy.sh'
ssh deploy@203.0.113.10 'APP_NAME=my-app ENV=beta URL=https://beta.example.com/ /var/www/my-app-beta/scripts/deploy.sh'
```

Đổi domain hoặc dùng VPS khác không cần sửa script — truyền URL qua biến (`URL=...`, hoặc `PROD_URL=`/`BETA_URL=` như workflow ở 4.3/4.4):

```bash
APP_NAME=my-app ENV=prod URL=https://<host-mới>/ /var/www/my-app/scripts/deploy.sh
```

> **Gotcha — xoá output khi PM2 vẫn đang chạy từ nó:** `rm -rf .output` + build diễn ra trong lúc process cũ còn phục vụ từ `.output`, nên trang có thể lỗi trong vài chục giây build (cách cũ với Next cũng vậy). Muốn không gián đoạn: build vào thư mục khác rồi đổi — chưa làm trong `scripts/`.

> **Gotcha (thời Next.js) — thứ tự xoá build cũ PHẢI đứng trước `typecheck`:** `.next/types/validator.ts` do `next build` tự sinh, khớp cấu trúc route **tại thời điểm build đó**. Nếu route đổi giữa 2 lần deploy mà chưa xoá `.next` cũ, `tsc` (bước typecheck) đọc phải file stale, báo lỗi giả `Cannot find module '...page.js'` dù code không sai. Chỉ VPS bị (vì `.next` tồn tại xuyên suốt nhiều lần deploy) — PR check trên GitHub Actions không bị (checkout mới hoàn toàn mỗi lần).

> **Gotcha — log nằm ở `$HOME`, không phải `/var/www`:** `/var/www` thường do root sở hữu, user deploy không ghi được. Nếu ghi vào đó, dòng cuối script lỗi và Actions báo đỏ dù web đã lên. Ghi log lỗi cũng không làm deploy đỏ (`|| true`). Muốn đổi chỗ: `HISTORY_LOG=/đường/dẫn APP_NAME=my-app ENV=prod scripts/deploy.sh`. Default `$HOME/deploy-history.log` xem trong `scripts/lib.sh`.

> **Gotcha — toàn bộ logic bọc trong `main()`:** `git reset --hard` có thể ghi đè chính file `deploy.sh` khi bash đang đọc dở. Bọc trong hàm thì bash đọc hết file trước rồi mới chạy.

### 4.2. Rollback — `scripts/rollback.sh`

Không có cơ chế rollback built-in — về bản chất là `git reset` về commit cũ rồi build + reload lại, y hệt deploy nhưng lùi thay vì tiến. Không dùng release/symlink (Capistrano-style) vì over-engineering cho quy mô 1 VPS hiện tại — trade-off là rollback chậm hơn (~1-3 phút, phải rebuild) nhưng luôn đảm bảo source/deps/build khớp nhau.

**Tìm SHA cần rollback về** — `deploy.sh`/`rollback.sh` tự ghi log mỗi lần chạy:

```bash
cat ~/deploy-history.log
# 2026-08-26 11:20:03 deploy    prod  a1b2c3d  a1b2c3d4e5f6...
# 2026-08-26 14:05:11 deploy    beta  9f8e7d6  9f8e7d6c5b4a...
```

`rollback.sh` dùng chung `lib.sh` với `deploy.sh`, chạy: `git reset --hard <sha>` → `pnpm install --frozen-lockfile` (đúng lockfile tại SHA đó) → `rm -rf .output` → `pnpm build` → `pm2 startOrReload` → smoke test → ghi log (không chạy typecheck — rollback ưu tiên tốc độ, code đã qua PR checks).

**Chạy rollback:**

```bash
APP_NAME=my-app ENV=prod scripts/rollback.sh a1b2c3d
APP_NAME=my-app ENV=beta scripts/rollback.sh 9f8e7d6
```

Hoặc từ máy local qua SSH:

```bash
ssh deploy@203.0.113.10 'cd /var/www/my-app && APP_NAME=my-app ENV=prod scripts/rollback.sh a1b2c3d'
```

**Vì sao rollback trên VPS an toàn, không mất code ở GitHub/máy dev:** `git reset --hard` chỉ tác động lên bản checkout cục bộ nơi nó chạy (thư mục trên VPS) — không push, không đụng GitHub, không đụng máy dev khác. Deploy lại lần sau (`git fetch` + `git reset --hard origin/branch`) tự động kéo lại đúng bản mới nhất, bất kể VPS đang ở trạng thái nào trước đó.

### 4.3. GitHub Actions — Production (manual)

`.github/workflows/deploy-vps-prod.yml`:

```yaml
name: Deploy Production to VPS

on:
  workflow_dispatch:    # Trigger tay từ GitHub Actions tab — không auto từ push

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: SSH and deploy
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: ENV=prod APP_NAME='${{ vars.APP_NAME }}' APP_DIR='${{ vars.APP_DIR_PROD }}' PROD_URL='${{ vars.PROD_URL }}' bash '${{ vars.APP_DIR_PROD }}/scripts/deploy.sh'
```

Deploy flow: merge PR vào `main` (đã pass PR checks) → Actions tab → **Run workflow** → SSH deploy + typecheck/build lại + smoke test → live (~2 phút).

### 4.4. GitHub Actions — Beta (manual)

`.github/workflows/deploy-vps-beta.yml`:

```yaml
name: Deploy Beta to VPS

on:
  workflow_dispatch:    # ban đầu định để auto (push staging), đổi qua manual — xem Trade-off đã chọn ở đầu doc

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: SSH and deploy
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: ENV=beta APP_NAME='${{ vars.APP_NAME }}' APP_DIR='${{ vars.APP_DIR_BETA }}' BETA_URL='${{ vars.BETA_URL }}' bash '${{ vars.APP_DIR_BETA }}/scripts/deploy.sh'
```

> **Gotcha:** file workflow dùng `workflow_dispatch` chỉ hiện nút "Run workflow" trong Actions tab nếu file `.yml` đó tồn tại trên **default branch** (`main`) — dù push vào `staging` bao nhiêu lần, GitHub không list ra nếu `main` chưa có. Merge file workflow vào `main` sớm, tách biệt với code app (có thể chờ ở nhánh feature/staging).

### 4.5. Setup GitHub Secrets + Vars (bắt buộc trước khi 2 workflow trên chạy được)

**Bước 1 — Tạo SSH keypair riêng cho CI (trên VPS, không dùng key cá nhân):**

```bash
ssh-keygen -t ed25519 -C "github-actions-ci" -f ~/.ssh/ci_deploy_key -N ""
cat ~/.ssh/ci_deploy_key.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/ci_deploy_key       # copy toàn bộ private key này
```

**Bước 2 — GitHub repo → Settings → Secrets and variables → Actions:**

- Tab **Secrets** — add:

| Secret | Value |
|---|---|
| `VPS_HOST` | IP VPS (vd `203.0.113.10`) |
| `VPS_USER` | `deploy` (hoặc user sudo của VPS) |
| `VPS_SSH_KEY` | Nội dung **private key** `ci_deploy_key` (toàn bộ, kể cả `-----BEGIN...` / `-----END...`) |

- Tab **Variables** — add `APP_NAME`, `APP_DIR_PROD`, `APP_DIR_BETA`, `PROD_URL`, `BETA_URL` (bảng đầy đủ + ý nghĩa: [`deployment-guide.md`](deployment-guide.md) §10.1).

**Bước 3 — Verify:** vào tab Actions → chọn workflow "Deploy Beta to VPS" → **Run workflow** → chạy xong phải thấy step SSH thành công + smoke test pass trong log.

> Key CI này **tách biệt** khỏi PAT dùng để `git clone`/`git fetch` trên VPS (Phần 1.5) — 1 cái để GitHub Actions SSH **vào** VPS, 1 cái để VPS git-auth **ra** GitHub. Không dùng chung.

---

## Phần 5 — DNS setup

Thêm A record trỏ domain → IP VPS (vd `203.0.113.10`) cho cả prod lẫn beta **trước khi** chạy certbot/cấu hình SSL:

| Domain | Việc cần làm |
|---|---|
| `app.example.com` (prod) | A record → IP VPS. |
| `beta.example.com` (beta) | A record → IP VPS (có thể trỏ cùng IP, khác domain). |

Nếu domain trước đây trỏ về hosting/dịch vụ khác: không bắt buộc gỡ ngay, có thể giữ 1-2 tuần làm backup rồi xoá files/huỷ dịch vụ khi VPS đã ổn định.

---

## Operational concerns

### Monitoring + Debugging

| Việc | Lệnh |
|---|---|
| Xem log realtime (prod) | `pm2 logs my-app` |
| Xem log realtime (beta) | `pm2 logs my-app-beta` |
| Xem trạng thái/CPU/RAM tất cả | `pm2 monit` |
| Xem status tổng | `pm2 status` |
| Restart cứng | `pm2 restart my-app` (hoặc `my-app-beta`) |
| Reload mềm (zero-downtime, cần cluster mode) | `pm2 reload my-app` |
| Nginx access/error log | `/var/log/nginx/access.log`, `/var/log/nginx/error.log` |
| Kiểm tra port đang nghe | `sudo ss -tlnp \| grep -E "3005\|3006"` |

**Alerting tối thiểu:** `pm2 install pm2-logrotate` đã setup ở trên; cân nhắc thêm `pm2-server-monit` hoặc dịch vụ uptime monitoring (vd UptimeRobot) ping cả 2 domain nếu cần cảnh báo khi site down — không có sẵn trong repo, phải setup ngoài.

### Disk usage — thư mục build

(Thời Next.js, `next build` giữ cache webpack tích luỹ vô thời hạn trong thư mục build.) Vite/Nitro build lại `.output` từ đầu mỗi lần và `scripts/deploy.sh` xoá `.output` trước khi build (xem 4.1) — không cần thao tác tay. Thư mục build cũ của Next (nếu còn trên VPS) xoá được an toàn. Chỉ cần check định kỳ nếu nghi ngờ:

```bash
df -h /                              # % disk đã dùng
du -sh /var/www/my-app/.output       # size output hiện tại (prod)
du -sh /var/www/my-app-beta/.output  # size output hiện tại (beta)
```

### Khi nào rebuild vs reload?

**Rebuild + reload** (lâu ~2 phút, downtime nếu fork mode):
- Đổi `VITE_*` (API_BASE_URL, USE_MOCK_AUTH, ...) — **bake vào bundle lúc build**
- Đổi code, routes, components
- Cách nhanh: chạy `scripts/deploy.sh` (đã handle typecheck + build + reload)

**Chỉ reload** (nhanh ~1 giây, zero-downtime cho prod cluster mode):
- Đổi `JWT_SECRET`, `API_PROXY_TARGET`, `PORT` — **đọc lúc runtime**
- Sửa `.env`, không thay đổi code
- Lệnh: `pm2 reload /var/www/ecosystem.config.cjs --only my-app`

⚠️ **Gotcha:** Nếu đổi `VITE_*` rồi chỉ reload, app dùng giá trị cũ (cached bundle) → phải rebuild bắt buộc.

## Security checklist

- [ ] SSH: key-only, root login disabled
- [ ] UFW: chỉ mở 22/80/443
- [ ] fail2ban active cho sshd
- [ ] `JWT_SECRET` **khác nhau** giữa prod/beta/mọi môi trường khác — tránh token 1 env valid ở env khác
- [ ] `.env` KHÔNG trong git (cả 2 thư mục), quyền file `600`
- [ ] PAT git-auth trên VPS: scope tối thiểu (`repo` read-only), `~/.netrc` quyền `600`
- [ ] CI SSH key (`ci_deploy_key`) tách biệt PAT, chỉ dùng cho GitHub Actions SSH vào VPS
- [ ] `unattended-upgrades` bật cho security patches OS: `sudo apt install unattended-upgrades && sudo dpkg-reconfigure -plow unattended-upgrades`
- [ ] Certbot auto-renew: `sudo certbot renew --dry-run` (cron/systemd timer certbot tự cài sẵn) — check cho cả 2 domain
