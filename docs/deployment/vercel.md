# Deploy lên Vercel

TanStack Start + Nitro: Vercel tự nhận preset `vercel` (zero-config). Không cần `vercel.json` riêng.

## Repo

https://github.com/vanphamtrungtuyen/aureus-barista

## Cách deploy (Git — khuyến nghị)

1. Mở [vercel.com/new](https://vercel.com/new) → Import `vanphamtrungtuyen/aureus-barista`.
2. Framework Preset: **TanStack Start** (hoặc để Auto).
3. Build Command / Output: để mặc định Vercel điền.
4. Thêm Environment Variables (Production + Preview):

| Name | Value (ví dụ) |
| --- | --- |
| `VITE_APP_ENV` | `production` |
| `VITE_USE_MOCK_AUTH` | `true` |
| `VITE_USE_MOCK` | `true` |
| `VITE_SITE_URL` | `https://<project>.vercel.app/` (có `/` cuối; cập nhật sau lần deploy đầu) |
| `VITE_API_BASE_URL` | `/api/proxy` |
| `JWT_SECRET` | chuỗi ngẫu nhiên ≥ 32 ký tự (`openssl rand -base64 32`) |
| `REFRESH_TOKEN_MAX_AGE_DAYS` | `7` |

5. Deploy. Mỗi push `main` → production; PR → preview.

## CLI (tuỳ chọn)

```bash
npx vercel login
npx vercel link
npx vercel env add JWT_SECRET
npx vercel --prod
```

## Lưu ý

- Biến `VITE_*` được nhúng lúc **build** — đổi env rồi phải redeploy.
- Khi nối backend thật: `VITE_USE_MOCK_AUTH=false`, `VITE_USE_MOCK=false`, đặt `API_PROXY_TARGET`.
- Domain riêng: Project → Settings → Domains; cập nhật `VITE_SITE_URL` cho khớp rồi redeploy.
