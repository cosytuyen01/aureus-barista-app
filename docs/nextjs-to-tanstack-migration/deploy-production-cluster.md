# Deploy Eco-Farm-web (TanStack Start) lên VPS production — PM2 cluster 2 instance

Hướng dẫn chuyển production từ Next.js sang bản TanStack Start đã chạy ổn trên beta. Production khác beta ở chỗ chạy **PM2 cluster mode, 2 instance**, và chính chỗ khác này sinh ra 2 lỗi beta không bao giờ gặp (mục 0).

| | Production | Beta (đã chạy) |
|---|---|---|
| Thư mục | `/var/www/eco-farm-web` | `/var/www/eco-farm-web-beta` |
| Nhánh | `main` | `staging` |
| PM2 app | `eco-farm-web` — `cluster`, 2 instance | `eco-farm-web-beta` — `fork`, 1 instance |
| Cổng | 3005 | 3006 |
| URL | https://eco.vimefarm.vn/ | https://eco-farm.aureus.vn/ |
| Ecosystem | `/var/www/ecosystem.config.cjs` (dùng chung) | như prod |
| Workflow | `Deploy Production to VPS` (`deploy-vps-prod.yml`, chạy tay) | `deploy-vps-beta.yml` |

Mọi lệnh dưới đây chạy trên VPS bằng user deploy (user đang chạy PM2), trừ khi ghi khác.

---

## 0. Ba điểm phải xử lý vì prod chạy cluster

Đã kiểm chứng bằng Node `cluster` (cơ chế PM2 cluster dùng) trên chính bản build Eco và đọc mã nguồn PM2 (`lib/God.js`, `lib/God/ClusterMode.js`, `lib/ProcessContainer.js`).

| # | Vấn đề | Nếu bỏ qua | Xử lý |
|---|--------|-----------|-------|
| 1 | Preset Nitro mặc định `node-server` listen với `exclusive: true` | Instance thứ 2 lỗi `EADDRINUSE` nhưng `pm2 ls` vẫn báo online → thực chất chỉ 1 instance phục vụ. `pm2 reload` mất luôn tính zero-downtime: worker mới không phát `listening`, PM2 chờ 3 s mỗi instance, đo được ~4 s rớt request | Build prod với `NITRO_PRESET=node-cluster` (mục 1) |
| 2 | Worker cluster khởi động ở thư mục của PM2 daemon, chỉ `chdir` sang `cwd` của app sau khi Node đã đọc `--env-file` | `node: .env: not found`, worker restart liên tục | `node_args` dùng **đường dẫn tuyệt đối** tới `.env` (mục 5) |
| 3 | Worker cluster chạy bằng Node của **PM2 daemon**, không phải Node của shell hay interpreter mà fork mode dùng | Daemon còn Node cũ (thời Next) → app chạy Node < 22.22, Nitro lỗi | Kiểm tra Node của daemon (mục 2), nâng nếu cần |

> Tài liệu `docs/deployment-vps-ubuntu.md` trong repo Eco đang ghi entry prod `node_args: "--env-file=.env"` (tương đối) và chưa có preset cluster → sửa cùng PR ở mục 1.

---

## 1. Việc trong repo (trước khi merge `main`)

### 1.1 Build prod bằng preset `node-cluster`

`scripts/lib.sh`, nhánh `prod`:

```bash
  prod)
    APP_DIR="/var/www/eco-farm-web"; BRANCH="main"; PM2_APP="eco-farm-web"
    DEFAULT_URL="https://eco.vimefarm.vn/"
    # Prod runs in PM2 cluster mode. The default node-server preset listens with
    # exclusive: true, so every worker after the first fails with EADDRINUSE;
    # the node-cluster worker shares the cluster handle instead.
    export NITRO_PRESET="node-cluster"
    ;;
```

Vì sao đặt ở `lib.sh` mà không đặt trong `vite.config.ts`:

| Cách | Ưu | Nhược |
|------|----|-------|
| `lib.sh` (khuyên dùng) | Chỉ prod đổi; beta, `pnpm start` ở local giữ nguyên như đã kiểm chứng; `rollback.sh` cũng source `lib.sh` nên rollback cũng build đúng preset | Beta không chạy đúng bản build của prod (chỉ khác lớp `index.mjs` → `worker.mjs`) |
| `nitro({ preset: "node-cluster" })` | Một nguồn cấu hình | Mọi nơi chạy ngoài PM2 cluster (beta fork, `pnpm start`) sẽ tự fork số worker = số CPU, phải đặt thêm `NITRO_CLUSTER_WORKERS` khắp nơi |

Kiểm tra ở local:

```bash
NITRO_PRESET=node-cluster pnpm build
head -3 .output/server/index.mjs     # phải có: import cluster from "node:cluster";
ls .output/server/worker.mjs
pnpm build                           # build lại bản thường cho local
```

### 1.2 Cập nhật tài liệu/mẫu trong repo

- `scripts/ecosystem.config.example.cjs`: thêm ví dụ entry cluster theo mục 5.
- `docs/deployment-vps-ubuntu.md`: sửa `node_args` của prod thành đường dẫn tuyệt đối; ghi chú preset `node-cluster`.

### 1.3 Đưa lên `main`

PR `staging` → `main`, CI xanh. Deploy beta lại không đổi gì (preset chỉ áp dụng cho `ENV=prod`).

---

## 2. Kiểm tra trên VPS (chỉ đọc, làm trước ngày deploy)

```bash
node -v && pnpm -v && pm2 -v

# Node của PM2 daemon — đây là Node mà worker cluster sẽ chạy
PM2_PID=$(pgrep -f 'PM2 v.*God Daemon' | head -1)
"$(readlink -f /proc/$PM2_PID/exe)" -v

# Node mà systemd sẽ dùng để dựng lại daemon sau reboot
systemctl cat "pm2-$USER" 2>/dev/null | grep -i 'PATH='

# File env hiện có của prod (Next đọc cả .env.production, .env.local)
ls -la /var/www/eco-farm-web/.env*

# Commit Next đang chạy
git -C /var/www/eco-farm-web rev-parse HEAD

# Nginx trỏ tới đâu
grep -rn 'proxy_pass\|:3005' /etc/nginx/sites-enabled/

free -m && df -h /var/www
```

| Mục | Yêu cầu |
|-----|---------|
| `node -v` (shell deploy) | ≥ 22.22 (repo ghim 24) |
| Node của daemon | ≥ 22.22. Nếu thấp hơn → mục 2.1 |
| `pm2 -v` | ≥ 5.3 (nạp entry ESM `.mjs` trong cluster) |
| `.env*` | Chỉ nên còn **một** file `.env` (mục 4) |
| Nginx | Upstream `127.0.0.1:3005` (nếu là `localhost:3005` xem ghi chú `HOST` ở mục 5) |
| RAM trống | Đủ cho 2 instance (Next hiện ~360–400 MB/instance) cộng phần `pnpm build` dùng thêm lúc deploy |

### 2.1 Nếu Node của daemon < 22.22

Làm ngoài giờ cao điểm: `pm2 update` dựng lại daemon nên **mọi app** (cả beta và prod Next đang chạy) restart vài giây.

```bash
nvm alias default 24          # hoặc cách bạn đang quản lý Node trên VPS
node -v                       # 24.x
pm2 update                    # save → kill daemon → dựng lại bằng Node hiện tại → resurrect
pm2 startup                   # in ra 1 lệnh sudo: chạy lệnh đó để systemd dùng Node mới khi reboot
pm2 save
```

Lặp lại lệnh kiểm tra Node của daemon ở trên để xác nhận.

---

## 3. Backup (ngay trước cutover)

```bash
cp -p /var/www/ecosystem.config.cjs /var/www/ecosystem.config.cjs.bak-next
cp -p /var/www/eco-farm-web/.env /var/www/eco-farm-web/.env.bak-next
chmod 600 /var/www/eco-farm-web/.env.bak-next
git -C /var/www/eco-farm-web rev-parse HEAD | tee ~/eco-farm-web-next-sha
pm2 save
```

File `.env.bak-next` chứa secret: không copy ra ngoài server, xoá sau khi prod ổn định.

---

## 4. `.env` production

Sửa trực tiếp trên server (`nano /var/www/eco-farm-web/.env`); không dán giá trị vào chat, ticket hay log.

| Biến cũ (Next) | Biến mới | Giá trị prod |
|----------------|----------|--------------|
| `NEXT_PUBLIC_APP_ENV` | `VITE_APP_ENV` | `production` hoặc bỏ trống (bỏ trống = production; **không** đặt `staging`) |
| `NEXT_PUBLIC_USE_MOCK_AUTH` | `VITE_USE_MOCK_AUTH` | **`false`** — thiếu biến này code mặc định bật mock |
| `NEXT_PUBLIC_API_BASE_URL` | `VITE_API_BASE_URL` | giữ giá trị |
| `NEXT_PUBLIC_DEMO_COOPERATIVE_ID` | `VITE_DEMO_COOPERATIVE_ID` | giữ giá trị |
| `NEXT_PUBLIC_ARCGIS_API_KEY` | `VITE_ARCGIS_API_KEY` | giữ; khoá loại public nên nằm trong JS — Referrers trên ArcGIS phải có `https://eco.vimefarm.vn` |
| `NEXT_PUBLIC_DEV_SECRET` (nếu có) | `DEV_SECRET` | chỉ server đọc. Giá trị cũ đã nằm trong JS trình duyệt → tạo giá trị mới, đổi đồng bộ với backend |
| `NEXT_PUBLIC_USE_MOCK_ORG`, `NEXT_PUBLIC_USE_MOCK_FARMERS` | — | xoá (code không còn đọc) |
| `API_PROXY_TARGET`, `JWT_SECRET`, `PLATFORM_TENANT_ID`, `REFRESH_TOKEN_MAX_AGE_DAYS` | giữ nguyên tên | giữ giá trị |

Lưu ý:

- Biến `VITE_*` được **nhúng lúc build** → đổi phải deploy lại. Biến server đọc lúc process khởi động → `pm2 reload eco-farm-web` là đủ.
- Lúc chạy, Node chỉ đọc đúng file trong `node_args`. Nếu prod còn `.env.production`/`.env.local` thì gộp vào `.env` rồi đổi tên file cũ (vd `.env.local.bak-next`) để build và runtime đọc cùng một nguồn.
- `PORT`, `HOST`, `NODE_ENV` đặt trong ecosystem; PM2 ghi đè giá trị cùng tên trong `.env`.
- Kiểm tra tên biến, không in giá trị:
  ```bash
  grep -oE '^[A-Z_]+=' /var/www/eco-farm-web/.env | sort
  grep -c '^NEXT_PUBLIC_' /var/www/eco-farm-web/.env    # phải là 0
  ```

---

## 5. Entry PM2 production

Trong `/var/www/ecosystem.config.cjs`, **chỉ thay** mục `eco-farm-web`; giữ nguyên mục `eco-farm-web-beta`.

```js
{
  name: "eco-farm-web",
  cwd: "/var/www/eco-farm-web",
  script: ".output/server/index.mjs",
  // Absolute path: cluster workers start in the PM2 daemon's directory and
  // only chdir to cwd after Node has read --env-file.
  node_args: "--env-file=/var/www/eco-farm-web/.env",
  instances: 2,
  exec_mode: "cluster",
  env: { NODE_ENV: "production", PORT: 3005, HOST: "127.0.0.1" },
  // srvx drains in-flight requests for up to 5 s on SIGINT/SIGTERM; PM2's
  // default 1.6 s would SIGKILL a worker mid-request during reload.
  kill_timeout: 6000,
  max_memory_restart: "800M",
  error_file: "/var/log/pm2/eco-farm-web-error.log",
  out_file: "/var/log/pm2/eco-farm-web-out.log",
  merge_logs: true,
  time: true,
},
```

So với entry Next: bỏ `args: "start"`, đổi `script`, thêm `node_args`, `HOST`, `kill_timeout`.

- `HOST: "127.0.0.1"`: cổng 3005 chỉ nghe nội bộ, chỉ đi vào qua Nginx. Nếu Nginx đang `proxy_pass http://localhost:3005` thì đổi thành `127.0.0.1:3005` (tránh Nginx thử `::1` trước rồi log lỗi), hoặc bỏ `HOST` để giữ hành vi nghe mọi địa chỉ như Next.
- Kiểm tra cú pháp file trước khi dùng:
  ```bash
  node -e 'const c=require("/var/www/ecosystem.config.cjs"); console.log(c.apps.map(a=>[a.name,a.exec_mode,a.instances,a.script,a.node_args]))'
  ```

---

## 6. Cutover (khung bảo trì)

Downtime ≈ thời gian `pnpm install` + typecheck + build (khoảng 2–4 phút), tương đương một lần deploy Next hiện nay (deploy luôn xoá `.next` trước khi build). Chọn giờ ít người dùng và báo trước.

**Lần đầu chạy tay qua SSH, không bấm workflow:** `deploy.sh`/`lib.sh` đang nằm trên server là bản cũ (chưa có `NITRO_PRESET`). Bấm workflow lúc này sẽ build bằng preset mặc định → dính lỗi số 1 ở mục 0.

```bash
cd /var/www/eco-farm-web

# 6.1 Lấy code mới, để script deploy và lib.sh trên đĩa là bản có preset cluster
git fetch origin main
git reset --hard origin/main
grep -n 'NITRO_PRESET' scripts/lib.sh          # phải thấy dòng export

# 6.2 Sửa .env (mục 4) và ecosystem (mục 5) nếu chưa làm

# 6.3 Gỡ entry Next khỏi PM2: đổi script/exec args thì startOrReload không tự nhận
pm2 delete eco-farm-web

# 6.4 Install → typecheck → build (node-cluster) → pm2 startOrReload → smoke test → ghi lịch sử
ENV=prod scripts/deploy.sh
```

Nếu 6.4 dừng giữa chừng (typecheck/build lỗi), prod đang không chạy: sửa nhanh và chạy lại 6.4, hoặc rollback về Next ngay (mục 8B).

---

## 7. Kiểm tra sau cutover

```bash
pm2 ls                                   # eco-farm-web: 2 dòng, mode cluster, online, ↺ không tăng dần
pm2 describe eco-farm-web | grep -E 'script path|exec mode|node.js version|interpreter args'
head -3 /var/www/eco-farm-web/.output/server/index.mjs     # có import cluster → đúng preset

# Socket do PM2 daemon giữ (chia request cho worker), không phải một worker giữ riêng
ss -ltnp 'sport = :3005'

# Không có lỗi trùng cổng hay thiếu .env từ lúc start
pm2 logs eco-farm-web --err --lines 100 --nostream | grep -E 'EADDRINUSE|not found' || echo "sạch"

curl -sI http://127.0.0.1:3005/robots.txt | head -3
curl -sI https://eco.vimefarm.vn/ | head -5

# Asset có nén và cache dài
ASSET=$(curl -s https://eco.vimefarm.vn/ | grep -oE '/assets/[^"]+\.js' | head -1)
curl -sI -H 'Accept-Encoding: br' "https://eco.vimefarm.vn$ASSET" | grep -iE 'content-encoding|cache-control'
```

Thử reload cuốn chiếu không rớt request — chạy vòng `curl` ở terminal 1, `pm2 reload eco-farm-web` ở terminal 2:

```bash
for i in $(seq 1 60); do curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3005/robots.txt; sleep 0.5; done | sort | uniq -c
```

Kỳ vọng: toàn `200`.

Kiểm tra tay trên trình duyệt (cửa sổ ẩn danh):

- [ ] Đăng nhập bằng tài khoản thật; vào các màn có dữ liệu (nông hộ, vùng trồng, nhật ký…); đăng xuất.
- [ ] Bản đồ vệ tinh lên (ArcGIS key + Referrer đúng domain).
- [ ] Màn lỗi không hiện chi tiết kỹ thuật (đúng `VITE_APP_ENV` production).
- [ ] Bộ nhớ mỗi instance trong `pm2 ls` (Next: ~360–400 MB) — ghi lại để chỉnh `max_memory_restart` nếu cần.

Khi đã ổn: `pm2 save`.

---

## 8. Rollback

### 8A. Về một bản Start trước đó

```bash
tail -n 20 ~/deploy-history.log                       # chọn sha
ENV=prod /var/www/eco-farm-web/scripts/rollback.sh <sha>
```

`rollback.sh` source `lib.sh` hiện tại trước khi `git reset`, nên vẫn build bằng `node-cluster`.

### 8B. Về Next.js

```bash
pm2 delete eco-farm-web
cp -p /var/www/ecosystem.config.cjs.bak-next /var/www/ecosystem.config.cjs
cp -p /var/www/eco-farm-web/.env.bak-next /var/www/eco-farm-web/.env
ENV=prod /var/www/eco-farm-web/scripts/rollback.sh "$(cat ~/eco-farm-web-next-sha)"
```

- File ecosystem dùng chung: nếu sau lúc backup có sửa mục beta thì chỉ chép lại mục `eco-farm-web`, đừng ghi đè cả file.
- `rollback.sh` build lại Next (vài phút) rồi `startOrReload` theo entry Next đã khôi phục.
- Revert merge trên `main` ở GitHub, nếu không lần bấm workflow prod sau sẽ đưa Start lên lại.
- Người dùng đã đăng nhập trên bản Start phải đăng nhập lại (cookie refresh của Start nằm ở path `/_serverFn`, Next đọc ở `/api/auth`).

---

## 9. Các lần deploy sau

- Bấm workflow `Deploy Production to VPS`. `deploy.sh` dùng `pm2 startOrReload` → với cluster là reload cuốn chiếu từng instance.
- **Giới hạn hiện tại:** `deploy.sh` xoá `.output` rồi build tại chỗ. Trong lúc build, các worker đang chạy không đọc được chunk/asset trên đĩa → trang có thể lỗi khoảng thời gian build. Hành vi này giống thời Next (xoá `.next`). Muốn hết hẳn: build ra thư mục riêng rồi đổi chỗ (hoặc release dir + symlink) — nợ kỹ thuật, nên làm trước khi lưu lượng tăng.
- Đổi biến server trong `.env` → `pm2 reload eco-farm-web`. Đổi `VITE_*` → deploy lại.
- Sau mỗi deploy, tab mở từ bản cũ có thể lỗi tải chunk hoặc báo `Server function info not found` → người dùng tải lại trang.

---

## 10. Sự cố thường gặp

| Triệu chứng | Nguyên nhân | Xử lý |
|-------------|-------------|-------|
| Log lỗi có `EADDRINUSE … :3005`, `pm2 ls` vẫn 2 online | Build không có `NITRO_PRESET=node-cluster` (bấm workflow trước bước 6.1, hoặc `lib.sh` chưa có dòng export) | `head -3 .output/server/index.mjs` phải có `node:cluster`; chạy lại `ENV=prod scripts/deploy.sh` |
| Worker restart liên tục, log `node: … .env: not found` | `node_args` dùng đường dẫn tương đối hoặc sai | Sửa đường dẫn tuyệt đối, `pm2 delete eco-farm-web`, `pm2 start /var/www/ecosystem.config.cjs --only eco-farm-web` |
| `SyntaxError: Cannot use import statement…`, `ERR_REQUIRE_ESM` | PM2 cũ hoặc daemon chạy Node cũ | `pm2 -v` ≥ 5.3; mục 2.1 |
| `pm2 ls` báo `errored`, không có `.output/server/index.mjs` | Build lỗi | Xem output của `deploy.sh`; chạy `pnpm build` tay để xem lỗi |
| Nginx 502 | App không nghe 3005, hoặc Nginx gọi `localhost` (`::1`) trong khi app nghe `127.0.0.1` | `ss -ltnp 'sport = :3005'`; sửa upstream thành `127.0.0.1:3005` |
| Vào được nhưng dữ liệu giả / đăng nhập mock | `VITE_USE_MOCK_AUTH` không phải `false` lúc build | Sửa `.env`, deploy lại (biến build-time) |
| Đăng nhập lỗi 500 | Thiếu `API_PROXY_TARGET`/`JWT_SECRET` lúc chạy | `pm2 describe` không hiện biến nạp qua `--env-file`; xem `pm2 logs eco-farm-web --err`, kiểm tra đường dẫn `.env` |
| Số lần restart (↺) tăng dần | Vượt `max_memory_restart` hoặc crash | `pm2 logs eco-farm-web --err`; không hạ ngưỡng dưới ~600M |
