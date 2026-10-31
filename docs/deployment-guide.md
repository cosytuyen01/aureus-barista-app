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

**Version:** 0.1.0 (khớp `package.json`) | **Last Updated:** 2026-10-22 | **Owner:** FE team

> Hai đường deploy: **PaaS (Vercel)** — nhanh nhất, hoặc **VPS tự vận hành** qua GitHub Actions + PM2 + Nginx. Runbook VPS chi tiết: `docs/deployment-vps-ubuntu.md`; kiến thức vận hành (vì sao lỗi xảy ra): `docs/vps-deploy-lessons-learned.md`.

---

## 1. Pre-deploy Checklist

- [ ] `pnpm install` không thay đổi lockfile ngoài change dự kiến
- [ ] `pnpm typecheck` pass 0 errors
- [ ] `pnpm lint` không có errors (warnings OK)
- [ ] `pnpm build` thành công locally
- [ ] Dictionary parity script pass: `node src/lib/i18n/verify-dictionary-parity.mjs`
- [ ] `.env` production: `NEXT_PUBLIC_USE_MOCK_AUTH=false` + `NEXT_PUBLIC_USE_MOCK=false` (khi đã nối backend thật; còn chạy mock thì giữ `true`)
- [ ] `API_PROXY_TARGET` trỏ đúng production backend (để trống khi còn mock)
- [ ] `JWT_SECRET` (server) + `DEV_SECRET`/`NEXT_PUBLIC_DEV_SECRET` (nếu dùng `/dev/*` portal qua BFF proxy) đã rotate
- [ ] Vercel environment variables đã sync từ `.env.production` (nếu đi đường Vercel)
- [ ] Backend migration đã apply — FE không có DB riêng (chỉ áp dụng khi đã nối backend)
- [ ] Rollback đã sẵn sàng: Vercel giữ deployment trước đó; VPS có `scripts/rollback.sh` + history log

## 2. Thứ tự deploy

### Step 1: Build & typecheck local

**Target:** local | **Expected time:** 2-3 phút

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
```

**Verify:**
- Output `.next/` không có error.
- `pnpm build` in "Compiled successfully".
- Type errors phải fix trước khi push (CI chặn).

### Step 2: Push branch + mở PR

**Target:** origin | **Expected time:** 1 phút

```bash
git push origin feat/<branch>
gh pr create --base main --title "<conventional commit subject>" --body "<description>"
```

**Verify:**
- CI chạy `pnpm lint` + `pnpm typecheck` + `pnpm build` (xem `.github/workflows/pr-check.yml`).
- Preview (nếu PaaS) accessible, smoke test vài trang chính.

### Step 3: Merge → production deploy

**Target:** production | **Expected time:** 3-5 phút

```bash
gh pr merge --squash --delete-branch
# Vercel: auto-detect main branch → build → deploy
# VPS:    tab Actions → chọn workflow deploy prod → Run workflow (workflow_dispatch)
```

**Verify:**
- PaaS: dashboard show "Build successful" + "Deployment ready". VPS: workflow chạy xanh, smoke test pass trong log.
- Production URL accessible, smoke test `/`, `/auth/login`, `/app/dashboard`.

### Step 4: Smoke test production

**Target:** production | **Expected time:** 5 phút

- [ ] `/` → render landing (không redirect về `/auth/login`).
- [ ] `/auth/login` → form render, submit credentials (mock khi `NEXT_PUBLIC_USE_MOCK_AUTH=true`).
- [ ] Sau login → `/app/dashboard` render.
- [ ] `/app/users` → list render (mock data khi `NEXT_PUBLIC_USE_MOCK=true`).
- [ ] LanguageSwitcher đổi ngôn ngữ không lỗi.
- [ ] Dev Portal: `/dev/monitoring`, `/dev/feature-flags`, `/dev/ui-kit/*` accessible.

### Step 5: Notify stakeholders

**Target:** team | **Expected time:** 2 phút

```bash
# Post vào team channel
"Deployed vX.Y.Z to production at <timestamp>."
```

## 3. Backend / Data

FE không có DB riêng — toàn bộ persistence thuộc backend. Template chạy được không cần backend: mock bám contract trong `docs/api/`.

Khi nối backend thật:
1. Tắt mock: `NEXT_PUBLIC_USE_MOCK_AUTH=false` + `NEXT_PUBLIC_USE_MOCK=false`.
2. Đổi nguồn dữ liệu ở barrel `services/index.ts` của từng module (`src/modules/<area>/`) — mock bám contract nên chỉ đổi nguồn, không đổi hình dạng dữ liệu.
3. Verify `pnpm typecheck` vẫn pass.

## 4. Post-deploy Verification

- [ ] Deployment status = "Ready" — `vercel ls`/dashboard (Vercel) hoặc `pm2 status` (VPS)
- [ ] Production URL response 200 — `curl -I https://app.example.com/`
- [ ] `/auth/login` không có console error — DevTools
- [ ] `/api/auth/me` returns 401 khi không có cookie — `curl https://app.example.com/api/auth/me`
- [ ] BFF proxy hoạt động (sau khi login) — Network tab

**Monitoring metrics to watch (15 phút đầu):**

| Metric | Expected | Alert if |
|---|---|---|
| Build time | < 5 phút | > 10 phút |
| TTFB `/` | < 500ms | > 1.5s |
| TTFB `/app/dashboard` | < 1s | > 2s |
| Error rate (5xx) | < 0.1% | > 1% |
| `/api/auth/refresh` success rate | > 99% | < 95% |
| Function/server errors | 0 | > 0 lần/phút |

## 5. Rollback Procedure

**Trigger điều kiện rollback:**
- Build fail hoặc TTFB tăng > 3x baseline.
- Auth flow broken (login/refresh).
- BFF proxy 5xx > 5%.
- Critical regression ở các list page.

### Step 1: Rollback về bản trước

```bash
# Vercel — cách 1: CLI
vercel rollback <deployment-id>

# Vercel — cách 2: dashboard
# Deployments → previous deployment → "Promote to Production"

# VPS
APP_NAME=<tên-app> ENV=prod scripts/rollback.sh <commit-sha>
# (sha tìm trong ~/deploy-history.log — chi tiết docs/deployment-vps-ubuntu.md §4.2)
```

**Estimated rollback time:** ~30 giây (Vercel edge cache propagation) / ~1-3 phút (VPS, phải rebuild).

### Step 2: Verify rollback

```bash
curl -I https://app.example.com/
# Confirm response từ previous build
```

### Step 3: Investigate

- Xem server/function logs.
- Check git log cho commit vừa merge.
- Tạo hotfix branch từ `main` (đã rollback về commit trước).

## 6. Incident Escalation

| Tình huống | Hành động | Liên hệ |
|---|---|---|
| Auth broken (login/refresh fail toàn bộ) | Rollback ngay, page on-call FE lead | FE lead (TBD) |
| BFF proxy 5xx > 5% | Check backend status; nếu backend OK → rollback FE | FE lead + BE lead |
| Build/deploy fail | Xem build logs; fix hoặc revert commit | FE dev on-call |
| Mock flag bypass (production dùng mock nhầm) | Rollback + audit env vars | SRE |

## 7. Environment Variables

| Variable | Required | Mô tả |
|---|---|---|
| `NEXT_PUBLIC_APP_ENV` | yes | `development` / `staging` / `production` — quyết định có hiện chi tiết lỗi kỹ thuật (status, endpoint, stack); không set thì coi là production |
| `NEXT_PUBLIC_USE_MOCK_AUTH` | yes (default `true`) | `true` = đăng nhập dùng mock; `false` khi đã nối backend |
| `NEXT_PUBLIC_USE_MOCK` | yes (default `true`) | `true` = dữ liệu module dùng mock |
| `NEXT_PUBLIC_API_BASE_URL` | yes (default `/api/proxy`) | Base URL cho axios client |
| `API_PROXY_TARGET` | optional (server) | Backend target của BFF proxy, vd `https://api.example.com/api/v1`; để trống khi còn mock |
| `JWT_SECRET` | yes khi mock auth (server) | Secret dùng để KÝ token mock (cổng phía app không kiểm chữ ký — token thật do backend ký) |
| `DEV_SECRET` hoặc `NEXT_PUBLIC_DEV_SECRET` | optional | Shared secret cho `/dev/*` đi qua BFF proxy (header `X-Dev-Secret`) |
| `REFRESH_TOKEN_MAX_AGE_DAYS` | yes (default 7) | Tuổi thọ cookie refresh token, khớp cấu hình backend |

Đọc tập trung tại `src/config/env.ts` — đây là single source of truth cho FE env access. KHÔNG đọc trực tiếp `process.env.*` ở nơi khác.

## 8. Known Issues / Gotchas

- **`NODE_TLS_REJECT_UNAUTHORIZED=0` chỉ dev**: `next.config.ts` set 0 khi `NODE_ENV !== "production"`. Production KHÔNG bypass; backend phải dùng cert hợp lệ.
- **Self-signed cert ở backend staging**: KHÔNG bật `NODE_TLS_REJECT_UNAUTHORIZED=1` ở production — trust CA theo chuẩn của môi trường chạy (PaaS/Docker/VPS).
- **Vercel trailing slash**: `next.config.ts` set `trailingSlash: true` — kiểm tra canonical URL khi audit SEO.
- **Production source maps**: `next.config.ts` set `productionBrowserSourceMaps: false` — nếu cần debug prod, bật tạm qua env.
- **Image remotePatterns**: template để `remotePatterns: []` (chỉ dùng ảnh trong `public/`). Khi cần ảnh từ host khác, thêm host cụ thể vào `next.config.ts` (không phải `.env`) — hẹp hơn là an toàn hơn, vì `next/image` sẽ proxy ảnh qua app.
- **SVG import**: `.svg` → `@svgr/webpack` (webpack + turbopack rules trong `next.config.ts`) — component import svg dùng `import Icon from "./x.svg"` thay vì `url()`.
- **i18n cookie cross-origin**: nếu deploy multi-domain, cookie phải set đúng `domain` để share session — xem `src/modules/auth/utils/auth-cookies.ts`.
- **TanStack Query SSR**: `createServerQueryClient()` (`src/lib/query/query-client.ts`) tạo instance mới mỗi request — KHÔNG dùng browser client ở server component.
- **Edge middleware `src/proxy.ts`**: matcher hiện loại `api/`, `_next/*`, `favicon.ico` — khi thêm loại trừ mới, tránh regex quá rộng ăn nhầm path hợp lệ (vd path chứa dấu chấm).
- **Log retention**: Vercel giữ log theo plan (tham khảo tại thời điểm viết: free ~7 ngày, paid ~30 ngày — kiểm tra lại theo plan đang dùng). VPS: log PM2 ở `/var/log/pm2/` + `pm2-logrotate`.

## 9. Local dev workflow

```bash
# Clone + setup
git clone <repo>
cd <repo-dir>
nvm use 24              # hoặc: nvm install 24 (khớp .nvmrc)
pnpm install

# Env
cp .env.example .env.local
# Edit .env.local nếu cần (mock flags, dev secret)

# Dev
pnpm dev                # localhost:3005

# Quality gates
pnpm typecheck
pnpm lint
pnpm format
```

Trỏ `API_PROXY_TARGET` ở `.env.local` về backend của dự án (vd `http://localhost:8080/api/v1`), hoặc để trống khi còn mock.

## 10. VPS path (GitHub Actions + PM2 + Nginx)

Runbook đầy đủ: `docs/deployment-vps-ubuntu.md` | Kiến thức vì-sao: `docs/vps-deploy-lessons-learned.md`. Tổng quan:
- Nginx reverse proxy + SSL (Let's Encrypt hoặc cert thương mại).
- PM2 ecosystem chạy `next start` (cluster cho prod, fork cho beta).
- Deploy qua GitHub Actions `workflow_dispatch` → SSH vào VPS chạy `scripts/deploy.sh`.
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

- 2026-09-09: docs:init tạo file canonical này (evidence từ `next.config.ts`, `.env.example`, `src/config/env.ts`, `src/proxy.ts`, `docs/deployment-vps-ubuntu.md`).
- 2026-10-10: docs:update — refresh Last Updated; đối chiếu version với `package.json` (khớp, không đổi nội dung khác).
- 2026-10-22: trung tính hoá cho template — bỏ tham chiếu sản phẩm gốc; checklist/env khớp `.env.example` + `src/config/env.ts`; bổ sung §10.1 bảng biến GitHub Actions và quy ước `APP_NAME`/`ECOSYSTEM` khớp `scripts/lib.sh`.
