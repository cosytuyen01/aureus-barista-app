# Prompt mẫu cho ChatGPT

Cách dùng: mở hội thoại mới → dán **Khối bối cảnh chung** → dán `issues-and-fixes.md` (hoặc các mục liên quan) → dán một prompt việc bên dưới kèm file code. Một hội thoại một việc; hội thoại dài thì AI quên quy tắc.

**Không bao giờ dán:** file `.env` thật, token, mật khẩu, cookie, key. Chỉ dán `.env.example` hoặc tên biến.

---

## Khối bối cảnh chung

```text
Bạn là kỹ sư frontend senior, đang chuyển một dự án từ Next.js (App Router) sang TanStack Start.

Thông tin dự án (tôi điền):
- Tên repo: <...>
- Next.js <phiên bản>, React <phiên bản>, package manager: pnpm
- UI: <shadcn + Radix | ...>, URL state: <nuqs | ...>, i18n: <...>
- Backend: <API thật qua proxy | mock>
- Deploy: VPS, PM2 (<fork | cluster N instance>), Nginx reverse proxy

Stack đích (đã chạy thật ở dự án khác, giữ đúng các phiên bản này trừ khi tôi nói khác):
- @tanstack/react-start 1.169, @tanstack/react-router 1.170, Vite 8, Nitro 3 (preset node-server; prod PM2 cluster dùng node-cluster)
- Paraglide JS 2.29 cho i18n, Base UI (@base-ui/react) 1.9 thay Radix, URL state tự viết trên router search
- Node >= 22.22 (repo ghim 24)

Quy tắc bắt buộc:
1. Không bịa API, option, endpoint, tên biến môi trường. Không chắc phiên bản nào có API nào thì nói rõ "cần kiểm tra" và chỉ cách kiểm tra (đọc file .d.ts trong node_modules, docs chính thức).
2. Đổi framework trước, thư viện sau. Không trộn hai việc trong một thay đổi.
3. Giữ hành vi cũ (URL, cookie, redirect, chữ hiển thị). Khác biệt nào cũng phải nêu ra và giải thích.
4. Thay đổi hàng loạt thì viết codemod Node (ESM, chạy lại được, có --dry), không sửa tay hàng trăm file.
5. Tên biến, hàm, comment trong code bằng tiếng Anh; giải thích cho tôi bằng tiếng Việt.
6. Không đặt secret vào biến VITE_* (Vite đóng gói chúng vào JS trình duyệt).

Định dạng trả lời:
- Danh sách file sửa/thêm/xoá.
- Code đầy đủ của từng file (hoặc diff rõ ràng).
- Lệnh kiểm tra phải chạy (typecheck, lint, test, build, curl...).
- Rủi ro và cách rollback.
- Câu hỏi còn mở (nếu có), thay vì tự đoán.

Tôi dán kèm danh sách lỗi đã gặp ở lần migration trước. Trước khi đề xuất, đối chiếu với danh sách này và tránh lặp lại cách sai đã ghi.
```

---

## 1. Kiểm kê trước khi chuyển

```text
Việc: lập bảng kiểm kê migration cho repo này.
Tôi dán: output của các lệnh sau (cây src/app, đếm import next/*, package.json, next.config, middleware/proxy.ts, .env.example).
Cần: bảng route (path → file → loại: page/layout/route handler → cần auth?), bảng API Next đang dùng (số lần, thay bằng gì), bảng biến môi trường (public/server, biến nào là secret đang lộ), danh sách rủi ro xếp theo mức độ. Không viết code ở bước này.
```

## 2. Contract test trên bản Next

```text
Việc: viết contract test Playwright chạy trên bản production build (không phải dev) để sau này chạy lại trên bản TanStack Start.
Phạm vi: <liệt kê luồng: login, cookie, gate vai trò, redirect, màn X có dữ liệu, URL state có dấu, sheet/dialog/select/accordion, theme>.
Yêu cầu: chờ hydrate trước khi thao tác form; helper đăng nhập chờ shell app (selector <...>) xuất hiện rồi mới trả về; không phụ thuộc thời gian cứng (sleep).
```

## 3. Dựng khung Vite + Start

```text
Việc: thêm TanStack Start chạy song song với Next trong cùng repo.
Tôi dán: package.json, tsconfig.json, eslint config, postcss/tailwind config, layout gốc của Next.
Cần: vite.config.ts (tanstackStart, nitro({ compressPublicAssets: true }), react, @tailwindcss/vite, svgr), src/router.tsx (QueryClient mới mỗi request trên server), src/routes/__root.tsx, src/start.ts (createCsrfMiddleware + redirect 308 thêm "/" cuối nếu Next đang trailingSlash: true), src/server.ts (bắt lỗi khi client huỷ request, trả 499), script package.json, tsconfig/eslint loại src/app trong giai đoạn song song.
```

## 4. Chuyển một nhóm route

```text
Việc: chuyển các route sau từ Next sang TanStack Router file-based: <danh sách file page.tsx/layout.tsx>.
Quy ước: layout nhóm → pathless route "_name"; [id] → $id; catch-all → $; dùng gateway src/lib/navigation.ts (API giống next/navigation) và AppLink thay next/link.
Giữ nguyên component màn hình; route file chỉ khai báo path, head(), beforeLoad/loader nếu cần.
Nêu rõ route nào trước đây redirect/notFound trong Server Component và giờ chuyển vào beforeLoad/loader thế nào.
```

## 5. Auth: route handler / middleware → server function + beforeLoad

```text
Việc: chuyển luồng auth.
Tôi dán: app/api/auth/**/route.ts, middleware.ts (hoặc proxy.ts), hook/service gọi login/refresh/logout, file đặt cookie.
Cần: server function cho login/refresh/logout/session; cookie giữ nguyên tên + HttpOnly + SameSite, path đổi sang "/_serverFn" và xoá bản cookie cũ ở path cũ; gate bằng beforeLoad ở layout pathless, 1 round trip; header Cache-Control: private, no-store cho trang cần đăng nhập; form login có method="post".
Liệt kê thay đổi hành vi người dùng thấy được (vd phải đăng nhập lại một lần).
```

## 6. Biến môi trường

```text
Việc: đổi biến môi trường cho Vite/Nitro.
Tôi dán: .env.example, file config đọc env (client và server).
Cần: bảng đổi tên NEXT_PUBLIC_X → VITE_X; code client đọc từng khoá import.meta.env.VITE_X (không đọc nguyên object); code server đọc process.env trong file *.server.ts; script start dùng node --env-file-if-exists; danh sách biến từng là secret trong NEXT_PUBLIC_* phải đổi giá trị.
```

## 7. nuqs → hook URL state trên router

```text
Việc: thay nuqs bằng hook useSearchState/useSearchStates trên TanStack Router search, giữ URL giống từng byte (bookmark cũ vẫn mở được).
Tôi dán: các chỗ dùng useQueryState/useQueryStates/parser, cấu hình router (trailingSlash).
Yêu cầu: parseSearch/stringifySearch tương thích format nuqs; percent-encode ký tự non-ASCII khi stringify (tránh vòng lặp redirect SSR); gộp nhiều lần set trong một tick thành một navigation; giá trị mặc định không ghi vào URL. Kèm unit test parser và contract test bookmark có dấu tiếng Việt.
```

## 8. Từ điển JSON → Paraglide

```text
Việc: viết converter từ điển vi/en (JSON lồng nhau) sang messages Paraglide và codemod đổi chỗ gọi.
Tôi dán: 1 file từ điển mẫu, hook i18n hiện tại, 3–5 component dùng nhiều kiểu (t("a.b"), dict.a.b, destructuring, khoá động).
Yêu cầu: xử lý mảng (khoá chỉ số), lá kiểu số, placeholder {x} phải khớp vi/en, chuỗi rỗng; test parity khoá; helper cho khoá động và subtree; codemod có --report liệt kê chỗ không tự đổi được (destructuring, dependency array của hook, import chỉ-type).
```

## 9. Radix → Base UI (một component một lần)

```text
Việc: chuyển component <tên> từ Radix sang Base UI qua lớp ui-compat, giữ API cũ cho code gọi.
Tôi dán: file wrapper Radix hiện tại, output shadcn style Base UI của component đó, 2–3 chỗ gọi.
Yêu cầu: asChild → render; onOpenChange(open) một tham số; data-[state=open|closed|checked] → data-open|data-closed|data-checked; --radix-* → biến của Base UI; nếu code tự đọc data-state hoặc animationend để biết đóng xong thì dùng onOpenChangeComplete. Liệt kê prop cũ không còn tương đương.
```

## 10. Gỡ lỗi

```text
Lỗi: <mô tả triệu chứng; môi trường dev hay build; trang/thao tác nào>.
Log: <dán log đã che token/cookie>.
Phiên bản: <output pnpm list @tanstack/react-start @tanstack/react-router vite nitro>.
Đã thử: <...>.
Trước khi đề xuất: đối chiếu danh sách lỗi đã gặp; nếu trùng mục nào thì nói mục đó. Đưa ra giả thuyết xếp theo khả năng, kèm cách kiểm chứng từng giả thuyết (lệnh/thao tác cụ thể) trước khi sửa.
```

## 11. Deploy VPS (PM2 + Nginx)

```text
Việc: viết các bước đưa bản TanStack Start lên VPS đang chạy Next bằng PM2.
Tôi dán: entry ecosystem hiện tại của app (đã che secret), scripts/deploy.sh, cấu hình Nginx của site, output "node -v", "pm2 -v", "pm2 ls".
Ràng buộc: PM2 chạy <fork | cluster N instance>; Nitro không tự đọc .env (dùng node_args --env-file với ĐƯỜNG DẪN TUYỆT ĐỐI vì worker cluster khởi động ở cwd của PM2 daemon); cluster thì build với NITRO_PRESET=node-cluster (preset node-server listen exclusive → instance thứ 2 lỗi EADDRINUSE); cluster worker chạy bằng Node của PM2 daemon, không phải Node của shell.
Cần: kiểm tra trước, backup, các lệnh cutover, cách xác minh (số instance thật sự nhận request), rollback về Next.
```

## 12. Review trước khi merge

```text
Việc: review diff migration này.
Tôi dán: git diff (hoặc danh sách file + nội dung).
Kiểm tra: còn import next/*; biến VITE_* chứa secret; code server import vào client; selector Radix chết; URL/cookie/redirect khác bản cũ; lỗi bị nuốt (catch rỗng); log lộ dữ liệu nhạy cảm. Xếp theo mức độ, mỗi mục kèm file:dòng và cách sửa.
```
