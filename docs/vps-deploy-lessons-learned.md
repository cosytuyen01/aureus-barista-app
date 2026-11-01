# Kiến thức Deploy VPS — Ghi chú tổng hợp (dễ hiểu)

> Doc này giải thích **tại sao** các lỗi xảy ra trong quá trình setup VPS + SSL, không phải hướng dẫn thao tác (xem [`deployment-vps-ubuntu.md`](deployment-vps-ubuntu.md) cho runbook). Mục đích: hiểu bản chất để tự debug được lần sau, không cần hỏi lại.
>
> App đã chuyển từ Next.js sang TanStack Start (2026-11-01). Mục 2–4 ghi lại sự cố **thời Next.js** — giữ làm lịch sử, không còn xảy ra với `.output/server/index.mjs`. Mục 5 đã cập nhật cho `VITE_*`.

---

## 1. Vì sao `pnpm`/`pm2` chạy tay được nhưng GitHub Actions báo "command not found"?

**Hiện tượng:** SSH tay vào VPS, gõ `pnpm -v` chạy bình thường. Nhưng GitHub Actions SSH vào chạy script thì báo `pnpm: command not found`.

**Nguyên nhân:** Có 2 loại shell khác nhau:
- **Interactive shell** (khi bạn gõ `ssh user@vps` rồi ngồi gõ lệnh) → tự động load `~/.bashrc`, `~/.profile` → các PATH thêm bởi `nvm` được nạp vào.
- **Non-interactive shell** (khi 1 chương trình khác chạy lệnh qua SSH giùm bạn, như `ssh user@vps 'lệnh'` hoặc GitHub Actions `ssh-action`) → **KHÔNG** load `.bashrc`/`.profile` → chỉ thấy PATH mặc định hệ thống (`/usr/bin`, `/bin`, ...).

Node cài qua `nvm` nằm ở `~/.nvm/versions/node/vXX/bin/` — chỗ này chỉ vào PATH nhờ dòng lệnh trong `.bashrc`. Non-interactive shell không đọc file đó → không tìm thấy `node`/`npm`/`pnpm`/`pm2`.

**Bài học:** Bất cứ khi nào 1 chương trình tự động (CI/CD, cron job) cần chạy lệnh trên server, phải đảm bảo binary đó nằm trong **system PATH** (`/usr/bin`, `/usr/local/bin`), không phải PATH riêng của user.

**Cách phòng tránh lần sau:** Cài Node qua NodeSource (`apt install nodejs`) thay vì `nvm` — NodeSource cài thẳng vào `/usr/bin`, không bị vấn đề này. Nếu đã trót dùng `nvm`, symlink thủ công: `sudo ln -sf $(which node) /usr/bin/node`.

---

## 2. Vì sao PM2 chạy Next.js báo `SyntaxError: missing ) after argument list`?

**Hiện tượng:** PM2 log lỗi cú pháp ngay trong file `node_modules/.bin/next`.

**Nguyên nhân:** `pnpm` tạo file `.bin/next` là 1 **shell script** (bash), không phải file JavaScript thuần — nó chỉ có nhiệm vụ tìm rồi gọi file JS thật. PM2 mặc định lấy `node` làm interpreter để chạy `script` khai báo trong config → `node` cố đọc file shell script đó như JS → lỗi cú pháp ngay dòng `basedir=$(dirname ...)`.

**Bài học:** Khi khai báo `script` cho PM2, phải trỏ thẳng vào **file JS thật sự** (`node_modules/next/dist/bin/next`), không trỏ vào file shim trong `.bin/`.

---

## 3. Vì sao `.next` phình to theo thời gian (cả lúc code lẫn trên VPS)?

**Nguyên nhân:** `next build`/`next dev` giữ lại `.next/cache/webpack` để tăng tốc build lần sau (gọi là *incremental cache*). Cache này **không tự dọn**, cứ mỗi lần build/save file lại ghi thêm — dev máy cá nhân dễ lên hàng GB vì Fast Refresh ghi liên tục mỗi lần lưu file.

**Trên VPS ít nghiêm trọng hơn** (chỉ build mỗi lần deploy, không liên tục như dev) nhưng vẫn nguy hiểm hơn về hệ quả — disk VPS có hạn, đầy disk → build lần sau **fail hẳn** (không chỉ chậm).

**Bài học:** Coi `.next/cache` như rác tạm — an toàn để xoá bất cứ lúc nào (`rm -rf .next/cache`), không mất code, không mất data, chỉ mất tốc độ build (build lại từ đầu, chậm hơn 1 lần duy nhất).

---

## 4. Vì sao `pnpm typecheck` báo lỗi module not found dù code không sai?

**Hiện tượng:** `.next/types/validator.ts` báo `Cannot find module '../../src/app/page.js'`.

**Nguyên nhân:** File `.next/types/validator.ts` là do `next build` **tự sinh ra**, khớp với cấu trúc route **tại thời điểm build đó**. Nếu route đổi (thêm/xoá/sửa file trong `src/app/`) mà chưa build lại, file `validator.ts` cũ vẫn còn tồn tại và tham chiếu route **không còn khớp** với code hiện tại → `tsc` (chạy trong bước `pnpm typecheck`) báo lỗi giả.

**Vì sao chỉ VPS bị, PR check trên GitHub không bị?** Vì GitHub Actions checkout code **hoàn toàn mới** mỗi lần chạy — không có `.next` cũ nằm sẵn để bị lệch. VPS thì `.next` **tồn tại xuyên suốt** qua nhiều lần deploy.

**Bài học:** Luôn xoá `.next` **trước khi** chạy `pnpm typecheck`, không phải sau. Thứ tự đúng: `xoá .next → typecheck → build`.

---

## 5. `VITE_*` vs biến môi trường thường — khác nhau chỗ nào?

| Loại biến | Khi nào được đọc | Đổi giá trị cần làm gì |
|---|---|---|
| `VITE_*` (trước đây `NEXT_PUBLIC_*`) | **Lúc build** — giá trị bị "đóng cứng" (bake) vào file JS gửi cho trình duyệt | Phải `pnpm build` lại — chỉ restart/reload **không đủ**, code cũ vẫn chạy |
| Biến thường (`JWT_SECRET`, `API_PROXY_TARGET`, `PORT`, ...) | **Lúc chạy** (runtime), server đọc từ môi trường của process | Chỉ cần restart/reload process, không cần build lại |

Khác thời Next.js: Node server của Nitro **không tự đọc file `.env`**. Biến thường phải vào môi trường process — PM2 `node_args: "--env-file=.env"` hoặc khai trong `env` của ecosystem.

**Bài học:** Trước khi hỏi "sao đổi `.env` không thấy tác dụng", tự hỏi: biến đó có tiền tố `VITE_` không (phải build lại), và process có thật sự nạp file `.env` không (phải `--env-file`)?

---

## 6. SSL Certificate Chain — vì sao phải có "chain", không chỉ 1 file cert?

**Khái niệm cơ bản:** 1 chứng chỉ SSL không đứng một mình — nó được **ký bởi** 1 tổ chức khác (CA — Certificate Authority), và tổ chức đó lại được ký bởi 1 tổ chức cao hơn nữa, tới khi chạm **Root CA** (tự ký chính nó, được cài sẵn trong máy tính/trình duyệt như "nguồn tin cậy gốc").

```
Cert domain của bạn (leaf)
      ↓ được ký bởi
Intermediate CA (CA trung gian của CA thương mại đã cấp cert)
      ↓ được ký bởi
Root CA (tự ký chính nó) ← đã có sẵn trong máy/browser, không cần gửi
```

Khi cấu hình Nginx, phải gửi **leaf + toàn bộ intermediate** (gọi là "fullchain") để trình duyệt/client tự nối được chuỗi tới Root CA mà họ đã tin tưởng sẵn. **Thiếu intermediate** → client không nối được chuỗi → báo lỗi "unable to get local issuer certificate".

**Vì sao browser vẫn mở được web dù thiếu intermediate?** Browser hiện đại có tính năng tự tải intermediate cert còn thiếu (gọi là AIA fetching — đọc thông tin nhúng trong cert để tự tìm và tải bù). Nhưng **các công cụ dòng lệnh** (`curl`, `wget`), **API server gọi nhau**, **bot xem trước link** (Zalo/Facebook)... **không tự làm được việc này** → connection fail hẳn dù browser vẫn thấy web bình thường.

**Bài học:** "Web mở được trên browser" **không có nghĩa** là SSL cert đã cấu hình đúng. Phải test bằng công cụ nghiêm ngặt hơn (`curl` không có `-k`) để biết chắc.

### Cách xác định đúng thứ tự ráp chain (không đoán theo tên file)

Mỗi file cert có 2 thông tin: `subject` (nó là ai) và `issuer` (ai ký nó). Thứ tự đúng: file nào có `subject` **trùng** với `issuer` của cert trước nó thì đứng ngay sau:

```bash
openssl x509 -in file.crt -noout -subject -issuer
```

**Tên file đặt bởi người khác (VD "ChainCA1", "ChainCA2") có thể không phản ánh đúng thứ tự thật** — luôn kiểm chứng bằng lệnh trên, đừng đoán theo số thứ tự trong tên.

---

## 7. Vì sao convert `.pfx` báo lỗi `unsupported: RC2-40-CBC`?

**Nguyên nhân:** File `.pfx` cũ mã hoá bằng thuật toán RC2 (từ thời Windows cũ) — OpenSSL 3.x (mặc định Ubuntu 22.04) **tắt hẳn** thuật toán này vì không an toàn nữa.

**Fix:** thêm flag `-legacy` để OpenSSL 3.x tạm bật lại hỗ trợ thuật toán cũ chỉ để đọc file:
```bash
openssl pkcs12 -legacy -in file.pfx ...
```

---

## 8. Vì sao dùng `openssl pkcs12 -clcerts` lại làm mất intermediate cert?

**Nguyên nhân:** Flag `-clcerts` nghĩa là "chỉ lấy **client certificate** (leaf), **cố tình bỏ qua** mọi CA cert khác có trong file `.pfx`" — kể cả khi file gốc có đủ chain, lệnh này chủ động cắt bỏ phần đó.

**Bài học:** Muốn lấy toàn bộ chain từ `.pfx`, dùng `-cacerts` (lấy phần CA) riêng, rồi nối (`cat`) với leaf đã lấy bằng `-clcerts` — hoặc tốt hơn: nếu có sẵn file `.crt` riêng lẻ cho từng cert trong chain (như trường hợp thực tế), ráp thủ công từ các file đó, không phụ thuộc vào việc `.pfx` bundle đúng hay thiếu.

---

## 9. Vì sao check `openssl s_client` báo "chỉ có 1 cert" dù đã ráp đủ 3?

**Nguyên nhân:** `openssl s_client` **mặc định chỉ in nội dung PEM của leaf cert**, các intermediate cert chỉ được liệt kê tên (subject/issuer) chứ không in đầy đủ — trừ khi thêm flag `-showcerts`.

```bash
# Sai — luôn đếm ra 1 dù server gửi đủ chain
openssl s_client -connect domain:443 -servername domain | grep -c "BEGIN CERTIFICATE"

# Đúng — đếm đủ toàn bộ chain server gửi
openssl s_client -connect domain:443 -servername domain -showcerts | grep -c "BEGIN CERTIFICATE"
```

**Bài học:** Công cụ diagnostic cũng có thể tự nó dùng sai cách, gây hiểu lầm "vẫn lỗi" dù thực ra đã fix xong. Luôn có 1 phép test "thực chiến" độc lập để đối chiếu (ở đây là `curl -sf` không `-k` — đúng những gì user/API thật gặp phải).

---

## 10. Vì sao GitHub Actions `workflow_dispatch` không hiện nút "Run workflow"?

**Nguyên tắc GitHub:** Workflow dùng trigger `workflow_dispatch` chỉ hiện trong danh sách Actions (và cho phép bấm chạy) nếu file `.yml` đó tồn tại trên **default branch** của repo (thường là `main`) — dù bạn push file đó vào branch khác (`staging`) bao nhiêu lần, GitHub vẫn không list nó ra nếu `main` chưa có.

**Bài học:** File workflow (`.github/workflows/*.yml`) nên merge vào `main` sớm, khác với code app (có thể nằm ở nhánh feature/staging chờ review).

---

## 11. Git `reset --hard` trên VPS có làm mất code ở máy dev/GitHub không?

**Không.** `git reset --hard` chỉ tác động lên **bản checkout cục bộ** nơi nó chạy (ở đây là thư mục trên VPS) — không push, không đụng tới GitHub, không đụng tới máy dev khác.

```
GitHub (origin)     : featureA → featureB   ← không đổi
Máy dev             : featureA → featureB   ← không đổi
VPS (rollback)      : featureA → featureB   ← CHỈ VPS lùi lại featureA
```

Deploy lại lần sau (`git fetch` + `git reset --hard origin/branch`) sẽ tự động kéo lại đúng bản mới nhất từ GitHub, bất kể VPS đang ở trạng thái nào trước đó.

**Bài học:** Rollback trên VPS là hành động "tạm ẩn" bản mới khỏi việc được **phục vụ**, không phải "xoá" bản mới khỏi tồn tại. An toàn để rollback rồi sửa tiếp, không sợ mất code.

---

## 12. Tại sao Deploy và Rollback nên có cơ chế trigger khác nhau?

| | Deploy | Rollback |
|---|---|---|
| Mục đích | Đưa code mới lên — cần **chặn** lỗi trước khi ảnh hưởng user | Cứu hoả khi đã lỗi — cần **nhanh nhất có thể** |
| Nên có gate không? | Có — PR checks + bấm tay xác nhận | Không — thêm bước xác nhận chỉ làm chậm lúc cần tốc độ |

**Bài học:** Không phải mọi thao tác vận hành đều nên đối xứng nhau về quy trình — mục đích khác nhau thì cơ chế an toàn/tốc độ cũng nên khác nhau.
