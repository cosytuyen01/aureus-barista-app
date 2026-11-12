# Các vấn đề đã gặp khi chuyển Next.js → TanStack Start và cách khắc phục

Mỗi mục: **Triệu chứng** → **Nguyên nhân** → **Cách sửa** → **Kiểm tra**. Đã gặp thật trên `nextjs-init-template` và Eco-Farm-web (TanStack Start 1.169, Router 1.170, Vite 8, Nitro 3 rc, Paraglide 2.29, Base UI 1.9).

Mục lục: [A. Build & cấu hình](#a-build--cấu-hình) · [B. Thay API của Next](#b-thay-api-của-next) · [C. Auth & server](#c-auth--server) · [D. URL state (nuqs)](#d-url-state-nuqs) · [E. i18n (Paraglide)](#e-i18n-paraglide) · [F. UI (Radix → Base UI)](#f-ui-radix--base-ui) · [G. SEO & hiệu năng](#g-seo--hiệu-năng) · [H. Test & so sánh](#h-test--so-sánh) · [I. Môi trường dev & editor](#i-môi-trường-dev--editor) · [J. Deploy VPS (PM2 + Nginx)](#j-deploy-vps-pm2--nginx)

---

## A. Build & cấu hình

### A1. Tailwind v4 làm hỏng build SSR
- **Triệu chứng:** build SSR lỗi ở `@import "tailwindcss"` khi còn dùng `@tailwindcss/postcss`.
- **Nguyên nhân:** pipeline PostCSS của Next không còn; Vite cần plugin riêng.
- **Cách sửa:** dùng `@tailwindcss/vite` trong `vite.config.ts`, xoá `postcss.config.mjs` và gói `@tailwindcss/postcss`.
- **Kiểm tra:** `pnpm build` qua; trang có style đúng.

### A2. Biến `NEXT_PUBLIC_*` không còn tác dụng
- **Triệu chứng:** giá trị public đọc ra `undefined`.
- **Nguyên nhân:** Vite chỉ đưa biến có tiền tố `VITE_` vào client, đọc qua `import.meta.env`.
- **Cách sửa:** đổi tên từng biến (`NEXT_PUBLIC_X` → `VITE_X`) trong code, `.env.example`, CI, `.env` trên server. Đổi **từng biến**, không `sed` hàng loạt (xem A3).
- **Kiểm tra:** `grep -r "NEXT_PUBLIC_" src` rỗng; app đọc đúng giá trị.

### A3. Mọi biến `VITE_*` bị đóng gói vào JS trình duyệt (rò rỉ secret)
- **Triệu chứng:** file JS trong `.output/public/assets/` chứa đối tượng `{BASE_URL:…, VITE_…}` gồm mọi biến `VITE_*` lúc build.
- **Nguyên nhân:** code đọc **nguyên đối tượng** `import.meta.env` (vd `const publicEnv = import.meta.env ?? {}`), Vite thay bằng toàn bộ object. Next cũ còn có `NEXT_PUBLIC_DEV_SECRET` gửi từ trình duyệt.
- **Cách sửa:** không bao giờ đặt secret với tiền tố `VITE_`; secret để biến server (`DEV_SECRET`, `JWT_SECRET`…). Tốt nhất đọc từng khoá `import.meta.env.VITE_X` thay vì cả object. Secret từng nằm trong `NEXT_PUBLIC_*` coi như đã lộ → đổi giá trị mới.
- **Kiểm tra:** `grep -l "VITE_" .output/public/assets/*.js` rồi xem object có biến lạ không.

### A4. Biến server-only rò sang client
- **Cách sửa:** đặt code đọc `process.env` trong file `*.server.ts` (import protection của Start chặn client import), đọc lúc chạy chứ không inline (`APP_API_TARGET` đọc ở module scope của `env.server.ts`).
- **Kiểm tra:** `grep -r "JWT_SECRET\|jose" .output/public` rỗng.

### A5. Server production không đọc `.env`
- **Triệu chứng:** chạy `node .output/server/index.mjs` thiếu `JWT_SECRET`, `API_PROXY_TARGET`.
- **Nguyên nhân:** `next start` tự đọc `.env`; Nitro thì không.
- **Cách sửa:** script `start`: `node --env-file-if-exists=.env --env-file-if-exists=.env.local .output/server/index.mjs`; PM2: `node_args: "--env-file=/đường/dẫn/tuyệt/đối/.env"` (bắt buộc tuyệt đối khi chạy cluster — J9).
- **Kiểm tra:** đăng nhập được trên bản build.

### A6. Import SVG thành component
- **Cách sửa:** `vite-plugin-svgr`, import dạng `./icon.svg?react`, khai báo type `vite-plugin-svgr/client`; cấu hình `include: "**/*.svg"`. Có codemod đổi import mặc định `*.svg` → `*.svg?react`.

### A7. `"use client"` không còn ý nghĩa
- **Cách sửa:** codemod xoá directive ở đầu file (Eco: 509 file). Khi codemod chèn import, phải chèn **sau** directive còn sót, nếu không directive mất hiệu lực và lint báo.

### A8. Async Server Component không render
- **Triệu chứng:** component `async function` trả về Promise, màn trắng/lỗi.
- **Nguyên nhân:** Start không có React Server Components.
- **Cách sửa:** chuyển thành component đồng bộ (đọc chữ bằng hook i18n), dữ liệu server lấy qua route `loader` hoặc server function. Eco có codemod `codemod-async-dictionary.mjs` (12 component landing).

### A9. QueryClient dùng chung giữa các request trên server
- **Nguyên nhân:** `createBrowserQueryClient` là singleton của module; chạy SSR sẽ chia sẻ cache giữa người dùng.
- **Cách sửa:** router tạo QueryClient mới mỗi request trên server, singleton chỉ ở trình duyệt.

### A10. tsconfig / ESLint kéo code Next cũ vào
- **Triệu chứng:** typecheck lỗi ở `src/app/**` trong giai đoạn hai framework chạy song song; glob type sinh bởi Next kéo lại cây cũ.
- **Cách sửa:** trong giai đoạn chuyển, loại `src/app/**`, `src/proxy.ts` khỏi `tsconfig`/ESLint; bỏ plugin `next`, `next-env.d.ts`. ESLint thay `eslint-config-next` bằng `typescript-eslint` + `eslint-plugin-react` + `react-hooks` + `jsx-a11y` (+ `eslint-plugin-import` nếu cần `import/no-anonymous-default-export`).

### A11. Thẻ `<meta>` cùng `name` bị gộp
- **Triệu chứng:** hai `theme-color` (light/dark) chỉ còn một.
- **Nguyên nhân:** router dedupe meta theo `name`.
- **Cách sửa:** render trực tiếp trong `<head>` của root document.

### A12. Tên API của Start khác giữa các bản
- `createServerFn().validator()` (tài liệu nhánh main) vs `.inputValidator()` ở một số bản → kiểm tra bản đang cài.
- `src/start.ts` tuỳ biến phải thêm lại `createCsrfMiddleware()`.

### A13. Dấu `/` cuối URL
- **Nguyên nhân:** Next `trailingSlash: true` trả 308; router Start mặc định 307.
- **Cách sửa:** router `trailingSlash: "always"` + middleware trong `src/start.ts` trả **308** cho path không có `/`.
- **Kiểm tra:** `curl -sI /users` → `308` → `/users/`.

### A14. Thay các phần riêng của Next
| Next | Thay bằng |
|------|-----------|
| `next/font` | Fontsource (`@fontsource-variable/inter`…), biến `--font-sans` trên `<html>` |
| `next-themes` | ThemeProvider tự viết: key `theme`, mặc định `system`, script init trong `<head>` trước khi paint, tắt transition, đồng bộ tab |
| `nextjs-toploader` | `RouterProgressBar` theo trạng thái router |
| `app/robots.ts`, `app/sitemap.ts` | server route `robots[.]txt.ts`, `sitemap[.]xml.ts` |
| `next/dynamic` | `lazy` + `ClientOnly` (helper `clientOnly()` cùng chữ ký) |
| `middleware.ts`/`proxy.ts` | `beforeLoad` của layout pathless (C2) |
| Route handler `app/api/**` | server function hoặc server route (`src/routes/api.proxy.$.ts`) |

---

## B. Thay API của Next

### B1. `next/link`
- **Cách sửa:** wrapper `AppLink` (href chuỗi → `Link` của router; `prefetch={false}` → `preload={false}`).
- **Bẫy:** link ngoài (`https:`, `mailto:`, `tel:`, `//host`) không đi qua router → render `<a>` thường và bỏ các prop chỉ dành cho router; scheme lạ (`javascript:`) phải chặn.

### B2. `next/navigation`
- **Cách sửa:** một "gateway" `src/lib/navigation.ts` giữ API cũ (`useRouter().push/replace/refresh`, `usePathname`, `useSearchParams`, `useParams`) trên TanStack Router → code màn hình gần như không đổi.
- **Bẫy:** `usePathname` phải giữ dạng có `/` cuối như Next; `redirect()`/`notFound()` dùng trong component server cũ phải chuyển sang `beforeLoad`/`loader` (`throw redirect()`, `throw notFound()`).

### B3. `next/image` → mất tối ưu ảnh
- **Triệu chứng:** sau khi đổi sang `<img>`, trang chủ tải ảnh nền PNG gốc 2 MB (Next từng phục vụ WebP 44 KB qua `/_next/image`). LCP tệ hơn nhiều.
- **Cách sửa:** sinh WebP nhiều cỡ lúc build (`sharp`, cỡ giống `next/image`: 16…3840, q75) vào thư mục bị gitignore, manifest kích thước được commit; component `AppImage` tính `srcset`/`sizes` theo đúng luật của `next/image` và giữ `sizes` cũ ở từng chỗ gọi. Ảnh priority dùng `fetchPriority="high"` (React tự preload kèm `imageSrcSet`).
- **Bẫy đã gặp:** đặt tên bản WebP bỏ đuôi file → `logo.png` và `logo.jpg` ghi đè nhau → hiện sai logo. Tên bản sao phải giữ cả đuôi gốc (`logo.png.384.webp`).
- **Kiểm tra:** so ảnh chụp với bản Next (lệch ≤ 0,5 %), so dung lượng tải.

---

## C. Auth & server

### C1. Route handler BFF → server function, đường dẫn cookie refresh đổi
- **Nguyên nhân:** server function phục vụ dưới `/_serverFn`, cookie refresh/session cũ có `path=/api/auth` sẽ không được gửi tới.
- **Cách sửa:** đặt path mới `/_serverFn`; khi login/logout xoá luôn bản cookie cũ ở `/api/auth`. Ghi chú phát hành: người dùng có access token hết hạn phải đăng nhập lại một lần.
- **Kiểm tra:** contract test kiểm tra tên, `HttpOnly`, `SameSite`, `path` của từng cookie.

### C2. Middleware chặn quyền → `beforeLoad`
- **Cách sửa:** layout pathless (`_app`, `_dev`) gọi một server function trả trạng thái phiên (một round trip), `beforeLoad` redirect; route `headers` đặt `Cache-Control: private, no-store` cho trang cần đăng nhập.
- **Khác biệt chấp nhận được:** Start redirect thật (307/404) ở server, trong khi Next nhiều chỗ trả 200 rồi redirect/notFound trong trình duyệt (redirect bên trong RSC đang stream).

### C3. Form đăng nhập submit trước khi hydrate làm lộ mật khẩu trên URL
- **Triệu chứng:** bấm đăng nhập quá sớm → trình duyệt gửi GET `?username=…&password=…`.
- **Nguyên nhân:** `<form>` không có `method`, JS chưa gắn handler.
- **Cách sửa:** đặt `method="post"` (và `action` an toàn) hoặc chặn submit cho tới khi hydrate. Test phải chờ hydrate (`waitForLoadState("networkidle")`) trước khi điền form.

### C4. "Server function info not found for eyJ…"
- **Triệu chứng:** log production báo lỗi với ID base64 dạng `{"file":"/src/...","export":"…"}`.
- **Nguyên nhân:** ID dạng đó là của **dev server**; một tab trình duyệt mở từ `pnpm dev` vẫn gọi vào server production chạy cùng cổng. Bản build dùng ID băm hex.
- **Cách sửa:** tải lại cứng tab (Cmd+Shift+R); chạy dev và production khác cổng.

### C5. Log `Error: aborted … ECONNRESET` khi trình duyệt huỷ request
- **Triệu chứng:** stack `abortIncoming → socketOnClose` in ra terminal khi người dùng reload/chuyển trang lúc request (nhất là POST qua proxy) chưa xong.
- **Nguyên nhân:** Start chạy handler song song với `request.signal`; khi client ngắt, nó reject bằng lỗi của socket và tự `console.error` trong `handleStartError`. `try/catch` trong route **không** chặn được vì handler mặc định của `server-entry` đã bọc sẵn.
- **Cách sửa:** dựng lại entry giống mặc định và bắt lỗi do client huỷ ở lớp trong cùng:
  ```ts
  import { createServerEntry, createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server"
  const startFetch = createStartHandler(defaultStreamHandler)
  const startEntry = createServerEntry({
    async fetch(request, opts) {
      try {
        return await startFetch(request, opts)
      } catch (error) {
        if (request.signal.aborted) return new Response(null, { status: 499 })
        throw error
      }
    },
  })
  export default createServerEntry({
    fetch: (request, opts) => paraglideMiddleware(request, ({ request: r }) => startEntry.fetch(r, opts)),
  })
  ```
  Proxy: chỉ truyền `request.signal` cho GET/HEAD lên backend (request ghi phải đi trọn), và không log "Failed to reach backend" khi `request.signal.aborted`.
- **Kiểm tra:** mở socket gửi POST dở rồi đóng → log sạch; lỗi thật (backend sập) vẫn log.

### C6. Tự reload toàn trang sau khi đăng nhập
- **Triệu chứng:** sau login, URL đổi rồi trang tải lại lần nữa (chunk JS tải 2 lần).
- **Nguyên nhân:** gate chọn HTX (`switch-context`) gọi `window.location.reload()` — hành vi có sẵn từ bản Next, không phải lỗi migration.
- **Hệ quả cho test:** test kết thúc ngay khi URL đổi, đóng context giữa lúc reload → teardown treo 60 s (khoảng 4 %). **Cách sửa trong test:** helper đăng nhập chờ shell app hiện ra (`[data-slot="sidebar-wrapper"]`) rồi mới trả về.

---

## D. URL state (nuqs)

### D1. Adapter nuqs cho TanStack thêm `/` sau query
- **Triệu chứng:** URL thành `/farms/?farm=1/` khi router đặt `trailingSlash: "always"`.
- **Nguyên nhân:** adapter đưa query vào `to`, router nối `/` vào cuối.
- **Cách sửa (cuối cùng):** bỏ nuqs; hook `useSearchState(s)` tự viết trên router search, port nguyên parser và `renderQueryString` của nuqs làm `parseSearch`/`stringifySearch` của router → URL giữ **giống từng byte** bản cũ (bookmark cũ vẫn chạy). Gộp nhiều lần ghi trong một tick thành một navigation; không để giá trị mặc định đã validate lọt vào URL.

### D2. Query có dấu tiếng Việt gây vòng lặp 307 khi SSR
- **Triệu chứng:** `?keyword=điều` → server redirect 307 liên tục.
- **Nguyên nhân:** chuỗi search tự sinh để ký tự non-ASCII thô; URL server nhận đã percent-encode → hai bên không khớp, router "chuẩn hoá" bằng redirect.
- **Cách sửa:** trong `encodeSearch` percent-encode mọi đoạn non-ASCII: `s.replace(/[^\x00-\x7F]+/g, encodeURIComponent)`.
- **Kiểm tra:** contract test mở URL bookmark có dấu, đúng dữ liệu, search string giữ nguyên.

### D3. Giá trị không hợp lệ trong query
- Start bỏ giá trị sai khỏi URL (vd `pageNumber=abc`), Next giữ; cả hai đều hiển thị mặc định. Ghi nhận là khác biệt nhỏ chấp nhận được.

---

## E. i18n (Paraglide)

### E1. Chuyển từ điển JSON lồng nhau sang Paraglide
- **Bẫy:** từ điển có **mảng** và **lá kiểu số** → converter phải đổi mảng thành khoá chỉ số (`items.0.title`), số thành chuỗi; placeholder `{name}` phải khớp giữa vi/en (Eco có 2 khoá lệch, giữ nguyên theo quyết định); chuỗi rỗng có chủ đích.
- **Cách sửa:** script convert + test parity (khoá, placeholder, chuỗi rỗng) chạy trong `pnpm test`; helper `lookupMessage` (khoá động), `messageTree(prefix)` (dựng lại subtree/mảng cho component cần object).
- **Codemod** đổi `dict.a.b` / `t("a.b")` → `m["a.b"]()` gặp các ca: binding destructuring, alias trong type query, shorthand property, import chỉ-type, tham số `.map` mất kiểu, message call nằm trong dependency array của hook. Làm codemod chạy lại được và có chế độ `--report`.

### E2. Next luôn render tiếng Việt
- **Nguyên nhân:** `getLocaleFromCookie` bản Next luôn trả `vi` (dòng đọc cookie bị comment), switcher không được mount.
- **Hệ quả:** Start đọc cookie `PARAGLIDE_LOCALE` thật → khác hành vi khi có cookie `en`. Chỉ so sánh chữ tiếng Việt là đủ chứng minh tương đương.

### E3. Thư mục `src/paraglide` là code sinh ra, bị gitignore
- **Triệu chứng 1:** checkout mới chạy typecheck/test lỗi thiếu module.
- **Triệu chứng 2:** `pnpm dev` lần đầu: `Failed to load url ./paraglide/server.js … Does the file exist?` và mọi request trả 500 tới khi khởi động lại.
- **Nguyên nhân:** dev worker của Nitro nạp `src/server.ts` trước khi plugin Paraglide kịp ghi file.
- **Cách sửa:** chạy `paraglide-js compile` trước: `"dev": "pnpm i18n:compile && … && vite dev"`, tương tự cho `typecheck`, `test`. Script deploy chạy `pnpm typecheck` trước `pnpm build` nên an toàn.

### E4. Compile Paraglide cần mạng
- Plugin message-format tải từ jsdelivr (`project.inlang/settings.json`). Ghim phiên bản; máy build không có mạng sẽ lỗi.

### E5. Metadata trang theo ngôn ngữ
- Giữ `<title>`/description ở ngôn ngữ gốc (`DEFAULT_LOCALE`) như bản Next; `<html lang>` theo locale của request.

---

## F. UI (Radix → Base UI)

### F1. Tách lớp tương thích
- **Cách làm:** `src/components/ui` = output CLI shadcn style `base-mira` (không sửa tay, tạo lại được); `src/components/ui-compat` = wrapper giữ API kiểu Radix (`asChild`, `onOpenChange(open)` một tham số, `onSelect`, `onEscapeKeyDown`, `delayDuration`, `type="single|multiple"`, `collapsible`…).
- **Helper:** `Slot`/`asChildProps` (asChild → `render` của Base UI), `overlay-events` (dựng lại `onEscapeKeyDown`/`onInteractOutside`/`onOpenAutoFocus`/`onCloseAutoFocus`).

### F2. Selector `data-[state=…]` và biến `--radix-*` chết
- **Triệu chứng:** style/animation theo trạng thái không chạy.
- **Cách sửa:** `data-[state=open]` → `data-open`, `closed` → `data-closed`, `checked` → `data-checked`, `indeterminate`, `data-popup-open`, `data-pressed`; `--radix-popover-trigger-width` → `--anchor-width`, `--available-width`, `--transform-origin`, `--accordion-panel-height`.
- **Lưu ý:** thuộc tính `data-state` do chính code của bạn đặt (sidebar, table row, stepper) vẫn giữ.

### F3. **Overlay của sheet không tắt sau khi đóng**
- **Triệu chứng:** đóng sheet (Esc, nút X, click nền) nhưng lớp nền tối mờ vẫn phủ trang.
- **Nguyên nhân:** vòng đời đóng của `AppSheet` chờ `data-state="closed"` (thuộc tính Radix) và `animationend` → Base UI không đặt thuộc tính này → sheet không bao giờ rời stack → overlay dùng chung còn mãi.
- **Cách sửa:** hoàn tất khi Base UI báo xong: `<Sheet onOpenChangeComplete={(open) => { if (!open) completeClose() }}>`; giữ nhánh dự phòng khi popup chưa kịp mount.
- **Kiểm tra:** contract test đếm `[data-slot="app-sheet-overlay"]` = 0 sau cả 3 cách đóng và mở lại được.
- **Bài học:** grep toàn bộ code tìm `getAttribute("data-state")`, `dataset.state`, `animationend` gắn với trạng thái Radix.

### F4. Các khác biệt API khác
- `forceMount` → `keepMounted`; `SheetClose asChild` render link cần `nativeButton={false}`; Select cần `items` để hiện nhãn; `PopoverAnchor` cần state anchor; AlertDialog Action/Cancel đều phải đóng; slider giá trị mảng; toggle group giữ ngữ nghĩa radio.
- Lớp chồng (dialog/popover trong sheet): đặt z-index cao hơn (Eco: `z-100`) cho overlay/positioner.
- Thiếu wrapper nào thì thêm vào `ui-compat` (Eco thêm accordion, navigation-menu, breadcrumb, sidebar `layout="inline"`).

### F5. Class Radix thừa trong tooltip
- `data-[state=delayed-open]:*` nằm ngay trong output shadcn `base-mira`; vô hại vì `data-open:`/`data-closed:` đã có. Dọn ở lớp compat cho sạch, không cần sửa `ui/`.

---

## G. SEO & hiệu năng

### G1. Thiếu thẻ `twitter:*`
- **Nguyên nhân:** Next tự sinh `twitter:card/title/description/image` từ `openGraph` ở metadata gốc; Start chỉ có những gì bạn khai.
- **Cách sửa:** thêm thẻ twitter vào head gốc (`card` = `summary_large_image` nếu có ảnh og, `summary` nếu không); route tự khai sẽ ghi đè.
- **Kiểm tra:** so `<head>` thô (không JS) của các trang công khai với bản Next.

### G2. Server Node không nén asset
- **Triệu chứng:** JS trả về không có `content-encoding` (trang chủ 10 MB thay vì 2 MB) → LCP tệ gấp nhiều lần khi không có nginx gzip phía trước.
- **Cách sửa:** `nitro({ compressPublicAssets: true })` → bản gzip/brotli sinh lúc build, phục vụ theo `Accept-Encoding`.
- **Kiểm tra:** `curl -sI -H "Accept-Encoding: br" <asset>` có `content-encoding: br`.

### G3. Đo LCP: giả lập và thực tế khác nhau
- Start khai `modulepreload` cho toàn bộ chunk trong `<head>` → Lighthouse giả lập (Lantern) tính hết JS vào đường găng LCP, cho kết quả chậm hơn Next. Đo throttling thật (`--throttling-method=devtools`) thì Start nhanh hơn. Luôn đo cả hai cách trước khi kết luận.

### G4. Bundle icon
- Component icon tra tên chuỗi qua `import * as AllIcons` kéo cả bộ icon vào client (~1,6 MB gzip) — có sẵn từ bản Next, không phải hồi quy; muốn giảm phải đổi sang import từng icon.

---

## H. Test & so sánh

### H1. Viết contract test trước khi chuyển
- Playwright chạy trên **bản production** (không phải dev): đăng nhập, cookie, gate theo vai trò, redirect, màn module có dữ liệu, URL state, primitive (menu, sheet, accordion, select, sidebar), theme. Chạy trên cả bản Next và bản Start.
- Không có backend: stub API bằng file JSON (`mock-api/`) để cả hai bản dùng chung dữ liệu.

### H2. So sánh định lượng hai bản
- HTTP (status, đích redirect, `cache-control`), session cookie, SEO head, chữ `main` theo locale, ảnh chụp 1440/375 px (ngưỡng 0,5 % pixel), lỗi console, JS tải lần đầu, TTFB, Lighthouse. Lưu kết quả thô, viết báo cáo từ số liệu.

### H3. Next chạy với `-H 127.0.0.1` lặp 307 vô hạn
- **Nguyên nhân:** middleware rewrite sang `http://localhost:<port>/app/...`, Next coi là host ngoài, request đi vòng lại middleware rồi bị redirect về path sạch.
- **Cách sửa:** chạy `next start -p <port>` không có `-H` khi làm bản tham chiếu.

### H4. Lighthouse trang cần đăng nhập
- Gửi cookie qua `--extra-headers` **không đủ** (client đọc cookie trạng thái từ `document.cookie`). Mở Chrome riêng có `--remote-debugging-port`, đăng nhập thật bằng Playwright `connectOverCDP`, ngắt kết nối, rồi chạy `lighthouse --port … --disable-storage-reset` (xoá HTTP cache trước mỗi lượt). Đừng để Playwright giữ kết nối: nó đóng tab Lighthouse mở ("Target closed").

### H5. Môi trường test
- Thiếu browser của Playwright → `PLAYWRIGHT_CHANNEL=chrome` (config đọc `channel` từ env).
- Test node (`node --test`) mock module theo **chuỗi specifier** (`"@/modules/auth"`) → đổi tên thư mục phải sửa cả chuỗi này.
- Trước khi điền form phải chờ hydrate (C3).

---

## I. Môi trường dev & editor

### I1. Hai server cùng cổng
- Dev (`[::1]:3005`) và production (`*:3005`) có thể cùng tồn tại; `localhost` vào nhầm server. Đặt mỗi server một cổng; khi so sánh dùng `127.0.0.1:<port>`.

### I2. Editor báo lỗi mà `tsc` không lỗi
- **Triệu chứng:** VS Code: `Property 'persist' does not exist on type 'StoreApi<…>'` (zustand + middleware) trong khi `pnpm typecheck` và CI sạch.
- **Nguyên nhân:** TS server của editor giữ trạng thái cũ sau `pnpm install` (trong `.pnpm` còn hai bản sao zustand) và/hoặc dùng TypeScript đóng gói sẵn của VS Code (6.x) thay vì của dự án (5.9).
- **Cách sửa:** `TypeScript: Restart TS Server`; ghim TS dự án trong `.vscode/settings.json`:
  ```json
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true
  ```

### I3. Công cụ migration để ở `/tmp` bị mất
- Codemod/script để `/tmp` mất khi khởi động lại máy. Lưu trong repo (`scripts/migration/`) hoặc thư mục plan.

### I4. Script ghi log/plan tự viết
- Python `open(f, "w").write(open(f).read() + …)` **xoá file trước khi đọc** (mở "w" chạy trước). Luôn đọc vào biến trước rồi mới mở để ghi.

### I5. Worktree của công cụ AI chiếm dung lượng
- `.claude/worktrees/*` mỗi cái ~1 GB (chủ yếu `node_modules`), đã gitignore nên không lên GitHub/VPS. Dọn: lưu phần sửa dở thành patch (`git diff HEAD --binary`), `git worktree remove`, `git worktree prune`.

### I6. Typecheck quét cả thư mục công cụ
- `tsconfig` include `**/*.ts` quét luôn file TS trong `.claude/` → sửa skill có thể chặn deploy (deploy chạy typecheck). Thêm `.claude` vào `exclude`.

---

## J. Deploy VPS (PM2 + Nginx)

### J1. Node version
- Nitro 3 yêu cầu Node **≥ 22.22**, TanStack Start ≥ 22.12, Vite 8 ≥ 20.19/22.12. Next 16 chỉ cần ≥ 20.9 → VPS chạy được Next chưa chắc chạy được Start. Repo ghim `.nvmrc` = 24, CI dùng file đó.

### J2. File `.env` trên server
- Đổi tên từng biến `NEXT_PUBLIC_*` → `VITE_*` (A2, A3). **Bắt buộc** `VITE_USE_MOCK_AUTH=false` nếu code mặc định bật mock khi thiếu biến. `VITE_*` gắn lúc build → sửa phải deploy lại; biến server chỉ cần restart.
- `VITE_APP_ENV=staging` trên beta để màn lỗi hiện chi tiết kỹ thuật; prod để trống/`production`.

### J3. PM2 vẫn chạy `next start`
- **Triệu chứng:** sau deploy app chết vì `.next` đã xoá.
- **Nguyên nhân:** `pm2 startOrReload` với tiến trình đang chạy giữ `script` cũ; file ecosystem nằm ngoài repo (`/var/www/ecosystem.config.cjs`) dùng chung cho mọi app.
- **Cách sửa:** chỉ sửa mục của app cần chuyển: `script: ".output/server/index.mjs"`, **bỏ** `args: "start"`, thêm `node_args: "--env-file=<cwd>/.env"` (tuyệt đối — J9), `HOST: "127.0.0.1"`, giữ `PORT`; chạy `pm2 delete <app>` một lần rồi deploy.

### J4. Lần deploy đầu chạy script deploy cũ
- Workflow gọi `scripts/deploy.sh` đang nằm trên server (bản Next); script bọc trong hàm nên sau `git reset` vẫn chạy logic cũ. Logic cũ vẫn đủ (`install → typecheck → build → startOrReload`) nếu đã làm J3.

### J5. Cluster mode với file ESM
- PM2 cluster nạp script qua `ProcessContainer`; từ PM2 4.2.2 có hỗ trợ ESM (`.mjs` → `import()`), sửa thêm ở 5.3.0. Dùng PM2 ≥ 5.3. Xem `deploy-production-cluster.md`.

### J6. Rollback về bản Next
- Phải trả cả file ecosystem (script `next start`) và `.env` cũ, rồi `pm2 delete`; nếu không, `rollback.sh` build Next xong vẫn khởi động `.output/server/index.mjs` (không tồn tại).

### J7. Nginx
- Nginx chỉ `proxy_pass` tới Node, không phục vụ thư mục repo → `.claude/`, `docs/` có trên server cũng không lộ. Nên thêm cache dài cho `/assets/` (file có hash).

### J8. PM2 cluster: instance thứ 2 lỗi `EADDRINUSE` mà vẫn "online"
- **Triệu chứng:** `pm2 ls` báo đủ 2 instance online, nhưng log lỗi có `[srvx] Failed to start server: Error: listen EADDRINUSE … 127.0.0.1:3005`; thực tế chỉ 1 instance nhận request. Beta (fork, 1 instance) không bao giờ lộ lỗi này.
- **Nguyên nhân:** preset mặc định `node-server` của Nitro 3 gọi srvx với `exclusive: !reusePort` = `true`. Worker cluster listen `exclusive` thì tự bind cổng thay vì dùng chung socket của primary (PM2 daemon) → worker thứ 2 trùng cổng. Next không bị vì `next start` listen không `exclusive`.
- **Cách sửa:** build bản chạy cluster với `NITRO_PRESET=node-cluster`. Preset này sinh `index.mjs` (primary tự fork worker, còn khi đã là worker — như dưới PM2 cluster — thì import `worker.mjs`) và `worker.mjs` listen với `exclusive: false` → dùng chung socket, PM2 chia request. Không cần đổi `script` trong ecosystem. Nếu chạy bản build này **ngoài** PM2 cluster (fork, `node` trực tiếp), primary sẽ fork số worker = số CPU, trừ khi đặt `NITRO_CLUSTER_WORKERS`.
- **Kiểm tra:** đã thử bằng Node cluster 2 worker trên bản build Eco: preset mặc định → worker 2 `EADDRINUSE`; `node-cluster` → cả 2 worker listen, 20/20 request 200, tắt 1 worker vẫn phục vụ. Giả lập đúng trình tự `pm2 reload` của PM2 (dựng worker mới → chờ `listening` tối đa 3 s → SIGINT worker cũ): preset mặc định → cả 2 worker mới hết 3 s không `listening`, 39/111 request lỗi trong ~4 s; `node-cluster` → worker mới `listening` ngay, 0/43 request lỗi. Trên server: `ss -ltnp 'sport = :3005'` thấy tiến trình PM2 daemon giữ cổng (không phải worker), log không có `EADDRINUSE`.

### J9. PM2 cluster: `--env-file=.env` không tìm thấy file
- **Triệu chứng:** worker thoát ngay với `node: .env: not found`, PM2 restart liên tục. Cùng cấu hình chạy fork (beta) thì bình thường.
- **Nguyên nhân:** fork mode spawn process với `cwd` của app; cluster mode `cluster.fork()` không đặt `cwd`, worker khởi động ở thư mục làm việc của PM2 daemon và chỉ `chdir` sang `cwd` của app **sau khi** Node đã đọc `--env-file` (`lib/ProcessContainer.js`).
- **Cách sửa:** dùng đường dẫn tuyệt đối: `node_args: "--env-file=/var/www/<app>/.env"`.
- **Kiểm tra:** đã thử bằng Node cluster: đường dẫn tương đối → `.env: not found`; tuyệt đối → chạy.

### J10. PM2 cluster chạy bằng Node của daemon, không phải Node của shell
- **Nguyên nhân:** worker cluster là tiến trình con của PM2 daemon (`process.execPath` của daemon). Daemon khởi động lúc máy còn Node cũ (vd 20.x cho Next) thì app cluster vẫn chạy Node cũ dù `node -v` trong shell là 24. Fork mode dùng interpreter CLI tìm thấy nên beta chạy được không chứng minh gì cho cluster.
- **Cách sửa:** kiểm tra Node của daemon (`readlink -f /proc/<pid daemon>/exe`), nếu cũ thì chuyển Node mặc định sang 24 rồi `pm2 update`; chạy lại `pm2 startup` + `pm2 save` để sau reboot daemon cũng lên bằng Node 24.
- **Kiểm tra:** `pm2 describe <app>` dòng `node.js version`.
