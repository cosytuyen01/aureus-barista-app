---
report_type: deployment-guide
generated_at: "2026-10-10T07:10:00+07:00"
period: ""
status: draft
generated_by: "docs-manager"
triggered_by: "docs:update"
plan_ref: ""
---

# Deployment Guide

**Version:** 0.1.0 (khớp `package.json`) | **Last Updated:** 2026-11-01 | **Owner:** FE team

> Đường deploy chuẩn: **VPS tự vận hành** qua GitHub Actions + PM2 + Nginx, chạy Node server của Nitro (`node .output/server/index.mjs`). Runbook VPS chi tiết: `docs/deployment-vps-ubuntu.md`; kiến thức vận hành (vì sao lỗi xảy ra): `docs/vps-deploy-lessons-learned.md`.
>
> PaaS (Vercel, Netlify…) chưa được cấu hình: build hiện dùng preset Node của Nitro. Muốn đi PaaS phải đặt preset tương ứng (vd `NITRO_PRESET=vercel`) và kiểm lại — chưa kiểm trong repo này.

---

## 1. Pre-deploy Checklist

- [ ] `pnpm install` không thay đổi lockfile ngoài change dự kiến
- [ ] `pnpm typecheck` pass 0 errors
- [ ] `pnpm lint` không có errors (warnings OK)
- [ ] `pnpm test` pass; `pnpm build` thành công locally
- [ ] `pnpm start` + `CONTRACT_BASE_URL=http://localhost:3005 pnpm test:e2e` xanh (CI chạy lại ở chế độ mock)
- [ ] Messages parity pass (nằm trong `pnpm test`)
- [ ] Biến build (`VITE_*`) đúng môi trường: `VITE_USE_MOCK_AUTH=false` + `VITE_USE_MOCK=false` khi đã nối backend thật; còn chạy mock thì giữ `true`. **Biến `VITE_*` được nhúng lúc `pnpm build`** — đổi giá trị phải build lại.
- [ ] `API_PROXY_TARGET` trỏ đúng production backend (để trống khi còn mock)
- [ ] `JWT_SECRET` (server) + `DEV_SECRET` (server, nếu dùng `/dev/*` qua proxy) đã rotate
- [ ] Backend migration đã apply — FE không có DB riêng (chỉ áp dụng khi đã nối backend)
- [ ] Rollback đã sẵn sàng: VPS có `scripts/rollback.sh` + history log

### Lần deploy đầu sau khi bỏ Next.js

- [ ] Đổi tên biến `NEXT_PUBLIC_*` → `VITE_*` ở mọi nơi build đọc env: file `.env*` trên VPS và GitHub repository/environment variables. Thiếu `VITE_USE_MOCK` ⇒ mặc định `true` (mock bật lại âm thầm).
- [ ] Bỏ `NEXT_PUBLIC_DEV_SECRET`: dev secret giờ chỉ ở server (`DEV_SECRET`).
- [ ] Sửa entry PM2 trong `/var/www/ecosystem.config.cjs`: `script: ".output/server/index.mjs"`, giữ đúng `PORT` cũ (mẫu: `scripts/ecosystem.config.example.cjs`). Nginx không đổi nếu PORT giữ nguyên.
- [ ] Deploy beta trước; smoke test đăng nhập với backend thật.
- [ ] Người dùng có access token đã hết hạn sẽ phải đăng nhập lại một lần (cookie refresh chuyển path từ `/api/auth` sang `/_serverFn`).

## 2. Thứ tự deploy

### Step 1: Build & kiểm tra local

**Target:** local | **Expected time:** 2-3 phút

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

**Verify:**
- `pnpm build` chạy `pnpm images` (WebP nhiều cỡ cho `public/images`, `public/logo` vào `public/_img/`, cần `sharp`), rồi tạo `.output/server/index.mjs` và `.output/public/` (asset nén sẵn gzip/brotli) không lỗi.
- Không có lỗi import protection (file `*.server.ts` bị client import).
- Type errors phải fix trước khi push (CI chặn).

### Step 2: Push branch + mở PR

**Target:** origin | **Expected time:** 1 phút

```bash
git push origin feat/<branch>
gh pr create --base main --title "<conventional commit subject>" --body "<description>"
```

**Verify:**
- CI chạy lint, typecheck, build, unit test + parity, contract suite trên production build (xem `.github/workflows/pr-check.yml`).

### Step 3: Merge → deploy

**Target:** beta rồi production | **Expected time:** 3-5 phút

```bash
gh pr merge --squash --delete-branch
# VPS: tab Actions → chọn workflow deploy (beta trước, rồi prod) → Run workflow (workflow_dispatch)
```

**Verify:**
- Workflow chạy xanh, smoke test pass trong log.
- URL accessible, smoke test `/`, `/auth/login/`, `/dashboard/`.

### Step 4: Smoke test

**Target:** production | **Expected time:** 5 phút

- [ ] `/` → render landing (không redirect về `/auth/login/`).
- [ ] `/dashboard` → 308 sang `/dashboard/`.
- [ ] `/auth/login/` → form render, submit credentials (mock khi `VITE_USE_MOCK_AUTH=true`).
- [ ] Sau login → `/dashboard/` render.
- [ ] `/users/` → list render (mock data khi `VITE_USE_MOCK=true`).
- [ ] LanguageSwitcher đổi ngôn ngữ không lỗi; theme sáng/tối không nháy khi reload.
- [ ] Dev Portal (Admin): `/monitoring/`, `/feature-flags/`, `/ui-kit/*/` accessible.

### Step 5: Notify stakeholders

**Target:** team | **Expected time:** 2 phút

```bash
# Post vào team channel
"Deployed vX.Y.Z to production at <timestamp>."
```

## 3. Backend / Data

FE không có DB riêng — toàn bộ persistence thuộc backend. Template chạy được không cần backend: mock bám contract trong `docs/api/`.

Khi nối backend thật:
1. Tắt mock: `VITE_USE_MOCK_AUTH=false` + `VITE_USE_MOCK=false` (rồi build lại).
2. Đổi nguồn dữ liệu ở barrel `services/index.ts` của từng module (`src/features/<area>/`) — mock bám contract nên chỉ đổi nguồn, không đổi hình dạng dữ liệu.
3. Verify `pnpm typecheck` vẫn pass.

## 4. Post-deploy Verification

- [ ] `pm2 status` — process `online`, không restart liên tục
- [ ] Production URL response 200 — `curl -I https://app.example.com/`
- [ ] Trang portal trả `Cache-Control: private, no-store` (sau khi đăng nhập)
- [ ] `/auth/login/` không có console error — DevTools
- [ ] Server function auth chạy (Network tab: request `POST /_serverFn/…` khi đăng nhập trả 200)
- [ ] Proxy dữ liệu hoạt động cho module chưa chuyển (`/api/proxy/*`, sau khi login)

**Monitoring metrics to watch (15 phút đầu):**

| Metric | Expected | Alert if |
|---|---|---|
| Build time | < 5 phút | > 10 phút |
| TTFB `/` | < 500ms | > 1.5s |
| TTFB `/dashboard/` | < 1s | > 2s |
| Error rate (5xx) | < 0.1% | > 1% |
| Refresh (`refreshFn`) success rate | > 99% | < 95% |
| Function/server errors | 0 | > 0 lần/phút |

## 5. Rollback Procedure

**Trigger điều kiện rollback:**
- Build fail hoặc TTFB tăng > 3x baseline.
- Auth flow broken (login/refresh).
- Server function hoặc proxy 5xx > 5%.
- Critical regression ở các list page.

### Step 1: Rollback về bản trước

```bash
APP_NAME=<tên-app> ENV=prod scripts/rollback.sh <commit-sha>
# (sha tìm trong ~/deploy-history.log — chi tiết docs/deployment-vps-ubuntu.md §4.2)
```

Rollback về một commit còn chạy Next.js thì entry PM2 cũng phải quay về lệnh cũ (`next start`) và biến `NEXT_PUBLIC_*` phải còn trong env build.

**Estimated rollback time:** ~1-3 phút (phải rebuild).

### Step 2: Verify rollback

```bash
curl -I https://app.example.com/
# Confirm response từ previous build
```

### Step 3: Investigate

- Xem log PM2 (`pm2 logs <app>`).
- Check git log cho commit vừa merge.
- Tạo hotfix branch từ `main` (đã rollback về commit trước).

## 6. Incident Escalation

| Tình huống | Hành động | Liên hệ |
|---|---|---|
| Auth broken (login/refresh fail toàn bộ) | Rollback ngay, page on-call FE lead | FE lead (TBD) |
| Proxy/server function 5xx > 5% | Check backend status; nếu backend OK → rollback FE | FE lead + BE lead |
| Build/deploy fail | Xem build logs; fix hoặc revert commit | FE dev on-call |
| Mock flag bypass (production dùng mock nhầm) | Kiểm `VITE_USE_MOCK*` lúc build, build lại; rollback nếu cần | SRE |

## 7. Environment Variables

| Variable | Required | Mô tả |
|---|---|---|
| `VITE_APP_ENV` | yes (build) | `development` / `staging` / `production` — quyết định có hiện chi tiết lỗi kỹ thuật (status, endpoint, stack); không set thì coi là production |
| `VITE_USE_MOCK_AUTH` | yes (build, default `true`) | `true` = đăng nhập dùng mock; `false` khi đã nối backend |
| `VITE_USE_MOCK` | yes (build, default `true`) | `true` = dữ liệu module dùng mock |
| `VITE_SITE_URL` | yes (build, default `https://example.com/`) | Địa chỉ công khai của site (og:url, sitemap, robots); mỗi môi trường đặt riêng |
| `VITE_API_BASE_URL` | yes (build, default `/api/proxy`) | Base URL cho axios client (module chưa chuyển sang server function) |
| `API_PROXY_TARGET` | optional (server) | Backend mà server function và proxy route gọi tới, vd `https://api.example.com/api/v1`; để trống khi còn mock |
| `JWT_SECRET` | yes khi mock auth (server) | Secret dùng để KÝ token mock (cổng phía app không kiểm chữ ký — token thật do backend ký) |
| `DEV_SECRET` | optional (server) | Shared secret cho `/dev/*` (header `X-Dev-Secret`), chỉ server gửi |
| `REFRESH_TOKEN_MAX_AGE_DAYS` | yes (server, default 7) | Tuổi thọ cookie refresh token, khớp cấu hình backend |
| `PORT` / `HOST` | yes (server) | Cổng và địa chỉ Node server của Nitro lắng nghe |

Biến công khai đọc tại `src/config/env.ts`; biến server-only tại `src/config/env.server.ts` (import protection chặn client import). Biến `VITE_*` nhúng lúc build; biến server đọc lúc chạy.

## 8. Known Issues / Gotchas

- **`NODE_TLS_REJECT_UNAUTHORIZED=0` chỉ dev**: `src/lib/api/backend-client.server.ts` set 0 khi `NODE_ENV !== "production"`. Production KHÔNG bypass; backend phải dùng cert hợp lệ.
- **Self-signed cert ở backend staging**: KHÔNG bật `NODE_TLS_REJECT_UNAUTHORIZED=1` ở production — trust CA theo chuẩn của môi trường chạy (Docker/VPS).
- **Trailing slash**: trang có `/` cuối; URL thiếu `/` nhận 308 (`src/start.ts`). Kiểm canonical URL khi audit SEO.
- **Ảnh**: chỉ dùng ảnh trong `public/` qua `<img>`; không còn optimizer `next/image`.
- **SVG import**: `import Icon from "./x.svg?react"` (`vite-plugin-svgr`) cho component; import không hậu tố trả URL.
- **Cookie host-only**: app chạy một origin; cookie không đặt `domain`. Deploy nhiều domain phải xem lại `src/features/auth/utils/auth-cookies.server.ts`.
- **TanStack Query SSR**: router tạo QueryClient mới mỗi request trên server (`createServerQueryClient`); trình duyệt dùng singleton. Không gọi `createBrowserQueryClient()` ở code chạy trên server.
- **Build xoá output đang chạy**: `scripts/deploy.sh` xoá `.output` rồi build trong khi PM2 vẫn phục vụ từ thư mục đó — app lỗi trong lúc build (giống cách cũ với Next). Muốn không gián đoạn thì build vào thư mục khác rồi đổi.
- **Log retention**: log PM2 ở `/var/log/pm2/` + `pm2-logrotate`.

## 9. Local dev workflow

```bash
# Clone + setup
git clone <repo>
cd <repo-dir>
nvm use 24              # hoặc: nvm install 24 (khớp .nvmrc)
pnpm install
pnpm exec playwright install chromium   # một lần, cho pnpm test:e2e

# Env
cp .env.example .env.local
# Edit .env.local nếu cần (mock flags, JWT_SECRET)

# Dev
pnpm dev                # localhost:3005

# Quality gates
pnpm typecheck
pnpm lint
pnpm test
pnpm format
```

Trỏ `API_PROXY_TARGET` ở `.env.local` về backend của dự án (vd `http://localhost:8080/api/v1`), hoặc để trống khi còn mock.

## 10. VPS path (GitHub Actions + PM2 + Nginx)

Runbook đầy đủ: `docs/deployment-vps-ubuntu.md` | Kiến thức vì-sao: `docs/vps-deploy-lessons-learned.md`. Tổng quan:
- Nginx reverse proxy + SSL (Let's Encrypt hoặc cert thương mại).
- PM2 chạy `node .output/server/index.mjs` (Nitro Node server) với `PORT` như trước; mẫu entry: `scripts/ecosystem.config.example.cjs`.
- Deploy qua GitHub Actions `workflow_dispatch` → SSH vào VPS chạy `scripts/deploy.sh` (fetch → install → xoá `.output` → typecheck → build → `pm2 startOrReload` → smoke test).
- Log rotation: `pm2-logrotate`.

### 10.1. Biến GitHub repo bắt buộc (Settings → Secrets and variables → Actions)

| Kind | Name | Ví dụ |
|------|------|-------|
| secret | `VPS_HOST` | `203.0.113.10` |
| secret | `VPS_USER` | `deploy` |
| secret | `VPS_SSH_KEY` | khoá private, KHÔNG commit |
| var | `APP_NAME` | `my-app` |
| var | `APP_DIR_PROD` | `/var/www/my-app` |
| var | `APP_DIR_BETA` | `/var/www/my-app-beta` |
| var | `PROD_URL` | `https://app.example.com/` |
| var | `BETA_URL` | `https://beta.example.com/` |

Quy ước trong `scripts/lib.sh`:

- **`APP_NAME` bắt buộc** — thiếu thì script dừng ngay, không đoán. Nhằm tránh một clone template deploy nhầm vào thư mục của dự án khác trên cùng VPS.
- `APP_DIR`, `BRANCH`, `PM2_APP`, `PROD_URL`, `BETA_URL` **tuỳ chọn** — mỗi giá trị có default suy ra từ `APP_NAME` + `ENV` (prod → `/var/www/$APP_NAME`, branch `main`; beta → `/var/www/$APP_NAME-beta`, branch `staging`). Workflow truyền từ GitHub vars nên ghi đè được từng giá trị.
- `ECOSYSTEM` mặc định `/var/www/ecosystem.config.cjs` — **một file dùng chung cho mọi app trên một VPS**. Tên PM2 app (`PM2_APP`, mặc định `APP_NAME` cho prod và `APP_NAME-beta` cho beta) **phải khớp một entry `name` trong file đó**, nếu không `pm2 startOrReload` không tìm thấy process.

## Change Log

- 2026-09-09: docs:init tạo file canonical này.
- 2026-10-10: docs:update — refresh Last Updated; đối chiếu version với `package.json` (khớp, không đổi nội dung khác).
- 2026-10-22: trung tính hoá cho template — bỏ tham chiếu sản phẩm gốc; checklist/env khớp `.env.example` + `src/config/env.ts`; bổ sung §10.1 bảng biến GitHub Actions và quy ước `APP_NAME`/`ECOSYSTEM` khớp `scripts/lib.sh`.
- 2026-11-01: chuyển sang TanStack Start — env `VITE_*`, output `.output/`, PM2 chạy Nitro Node server, CI thêm unit + contract; bỏ đường Vercel (chưa cấu hình preset); checklist lần deploy đầu sau khi bỏ Next.js.
