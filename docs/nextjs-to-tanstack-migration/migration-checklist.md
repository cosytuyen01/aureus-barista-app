# Checklist chuyển Next.js → TanStack Start

Làm theo thứ tự. Mỗi giai đoạn có **cổng kiểm tra**; chưa qua cổng thì không sang giai đoạn sau. Mã lỗi `A1`, `C5`… trỏ tới [`issues-and-fixes.md`](issues-and-fixes.md).

## Giai đoạn 0 — Khảo sát và đặt thước đo

- [ ] Kiểm kê route thật (không tin sidebar/nav config):
  ```bash
  find src/app -name 'page.tsx' -o -name 'layout.tsx' -o -name 'route.ts' | sort
  ```
- [ ] Đếm chỗ dùng API của Next, ghi vào bảng kiểm kê:
  ```bash
  grep -rhoE 'from "next/[a-z/]+"' src | sort | uniq -c | sort -rn
  grep -rln '"use client"' src | wc -l
  grep -rln 'export default async function' src/app src/components | head
  ```
- [ ] Liệt kê middleware/`proxy.ts`, route handler `app/api/**`, `next.config` (redirects, rewrites, headers, `trailingSlash`, images).
- [ ] Liệt kê biến môi trường: `NEXT_PUBLIC_*` (sẽ thành `VITE_*`) và biến server. Đánh dấu biến **bí mật** đang nằm trong `NEXT_PUBLIC_*` (A3) → phải đổi giá trị sau migration.
- [ ] Liệt kê thư viện phụ thuộc Next: `next-themes`, `nextjs-toploader`, `next/font`, nuqs adapter, Radix/shadcn style, i18n.
- [ ] Ghim Node: `.nvmrc` = 24 (Nitro cần ≥ 22.22 — J1). CI đọc `.nvmrc`.
- [ ] **Viết contract test Playwright chạy trên bản build của Next** (H1): đăng nhập/đăng xuất, tên và thuộc tính cookie, gate theo vai trò, redirect, 1–2 màn danh sách có dữ liệu, URL state (bookmark có dấu tiếng Việt), primitive UI (menu, sheet, dialog, select, accordion, sidebar), theme.
- [ ] Không có backend ổn định → dựng mock API dùng chung cho cả hai bản.
- [ ] Ghi số đo nền của bản Next (H2): status/redirect, `<head>`, ảnh chụp, JS tải lần đầu, TTFB, Lighthouse.

**Cổng 0:** contract test xanh trên bản Next; có báo cáo số đo nền.

## Giai đoạn 1 — Dựng khung Start chạy song song

- [ ] Cài `@tanstack/react-start`, `@tanstack/react-router`, `vite`, `nitro`, `@vitejs/plugin-react`, `@tailwindcss/vite` (A1), `vite-plugin-svgr` (A6).
- [ ] `vite.config.ts`: `tanstackStart()`, `nitro({ compressPublicAssets: true })` (G2), React, Tailwind, alias `@/`.
- [ ] `src/router.tsx` (QueryClient mới mỗi request trên server — A9), `src/routes/__root.tsx` (head, font, script theme, `theme-color` — A11, A14).
- [ ] `src/start.ts`: `createCsrfMiddleware()` (A12) + middleware 308 cho path thiếu `/` nếu bản cũ dùng `trailingSlash` (A13).
- [ ] `src/server.ts` theo mẫu ở C5 (bắt lỗi client huỷ request; bọc middleware i18n nếu có).
- [ ] `tsconfig`/ESLint loại cây Next trong lúc song song; loại `.claude` khỏi typecheck (A10, I6).
- [ ] Script `package.json`: `dev` (compile i18n trước — E3), `build`, `start` với `--env-file-if-exists` (A5), `typecheck`.

**Cổng 1:** `pnpm dev` render được trang gốc; `pnpm typecheck` sạch.

## Giai đoạn 2 — Đổi framework, **giữ nguyên thư viện**

Giữ nuqs, từ điển cũ, Radix ở giai đoạn này để lỗi nào phát sinh cũng biết do framework.

- [ ] Tạo lớp tương thích trước, rồi codemod import sang đó:
  - `src/lib/navigation.ts` thay `next/navigation` (B2)
  - `AppLink` thay `next/link` (B1), `AppImage` thay `next/image` (B3), `clientOnly()` thay `next/dynamic`
  - Fontsource, ThemeProvider, RouterProgressBar (A14)
- [ ] Codemod: xoá `"use client"` (A7), đổi import Next sang lớp tương thích, đổi import SVG `?react`. Codemod lưu ở `scripts/migration/`, chạy lại được, có chế độ `--dry`.
- [ ] Async Server Component → component đồng bộ + `loader`/server function (A8).
- [ ] Map route: `app/(group)/x/page.tsx` → `src/routes/_group.x.tsx`; `[id]` → `$id`; catch-all → `$`; layout → layout route/pathless.
- [ ] Auth: route handler BFF → server function; cookie path `/_serverFn` + xoá cookie path cũ (C1); middleware → `beforeLoad` + `Cache-Control: private, no-store` (C2); form login `method="post"` (C3).
- [ ] Proxy API → server route `api.proxy.$.ts`, chuyển `request.signal` cho GET/HEAD (C5).
- [ ] Env: `NEXT_PUBLIC_*` → `VITE_*` từng biến; code đọc `process.env` vào `*.server.ts` (A2–A4).
- [ ] SEO: `head()` từng route, thẻ `twitter:*` ở root (G1), `robots.txt`/`sitemap.xml` server route.
- [ ] Gỡ `next`, `eslint-config-next`, `next-env.d.ts`, `src/app/**`, `middleware.ts`/`proxy.ts`.

**Cổng 2:**
```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
grep -rn 'from "next' src            # phải rỗng
grep -rn 'NEXT_PUBLIC_' src .env.example   # phải rỗng
```
Contract test chạy trên bản build Start cho cùng kết quả như bản Next (khác biệt nào cũng phải được ghi lý do).

## Giai đoạn 3 — Thay từng thư viện (mỗi bước một nhánh/commit riêng)

### 3a. nuqs → `useSearchState`
- [ ] Hook trên router search, port parser + `renderQueryString` của nuqs để URL giữ nguyên từng byte (D1).
- [ ] Percent-encode non-ASCII khi stringify (D2). Gộp nhiều lần ghi trong một tick.
- [ ] `grep -rn nuqs src package.json` rỗng.

### 3b. Từ điển → Paraglide
- [ ] Converter JSON lồng → message phẳng (mảng, số, placeholder, chuỗi rỗng) + test parity (E1).
- [ ] Codemod `t("a.b")`/`dict.a.b` → `m["a.b"]()` với chế độ `--report` cho ca không tự đổi được.
- [ ] `src/paraglide` vào `.gitignore`; compile trước `dev`/`typecheck`/`test` (E3); ghim plugin (E4).

### 3c. Radix → Base UI
- [ ] Sinh `src/components/ui` bằng shadcn CLI style Base UI; viết `ui-compat` giữ API cũ (F1).
- [ ] Đổi selector `data-[state=…]`, biến `--radix-*` (F2).
- [ ] Tìm code tự đọc trạng thái Radix: `grep -rn 'data-state\|dataset.state\|animationend' src` → sửa theo F3.
- [ ] Rà khác biệt API ở F4.

**Cổng 3 (sau mỗi bước con):** cổng 2 + contract test + thử tay các màn có overlay (sheet, dialog lồng nhau, popover trong sheet).
```bash
grep -rn 'data-\[state=' src/components   # chỉ còn data-state tự đặt
grep -rn '\-\-radix-' src                  # rỗng
grep -n 'radix' package.json               # rỗng
```

## Giai đoạn 4 — So sánh và tối ưu

- [ ] Chạy bộ so sánh trên hai bản build (H2–H4): HTTP, cookie, `<head>`, chữ hiển thị, ảnh chụp 1440/375, lỗi console, JS, TTFB, Lighthouse (cả `simulate` lẫn `devtools` — G3).
- [ ] Ảnh: WebP nhiều cỡ lúc build nếu bản Next dùng `next/image` (B3).
- [ ] Kiểm tra bundle client không chứa secret:
  ```bash
  grep -ho 'VITE_[A-Z0-9_]*' .output/public/assets/*.js | sort -u   # chỉ biến public
  ```
- [ ] Viết báo cáo: tiêu chí đạt/không đạt, khác biệt có chủ đích, quyết định chấp nhận.

**Cổng 4:** người phụ trách duyệt báo cáo so sánh.

## Giai đoạn 5 — Deploy

- [ ] Server: Node ≥ 22.22 cho cả shell deploy **và PM2 daemon** (J1, J10); PM2 ≥ 5.3.
- [ ] `.env` trên server: đổi tên biến, `VITE_USE_MOCK_AUTH=false`, đổi secret từng lộ (J2).
- [ ] Ecosystem: `script: .output/server/index.mjs`, bỏ `args`, `node_args` với **đường dẫn tuyệt đối** tới `.env` (J9), `pm2 delete` một lần (J3).
- [ ] Prod chạy PM2 cluster → build với `NITRO_PRESET=node-cluster` (J8).
- [ ] Beta trước, production sau: [`deploy-production-cluster.md`](deploy-production-cluster.md).

**Cổng 5:** smoke test HTTPS, đăng nhập thật, `pm2 logs` sạch, số instance đúng và đều nhận request.
