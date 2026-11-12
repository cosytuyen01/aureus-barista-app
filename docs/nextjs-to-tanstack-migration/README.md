# Chuyển Next.js → TanStack Start: bộ tài liệu kinh nghiệm

Tổng hợp từ đợt chuyển `nextjs-init-template` và Eco-Farm-web (10/2026–11/2026). Mục đích: dùng lại cho các source Next.js khác, kể cả khi làm cùng ChatGPT hoặc AI khác.

## Các file

| File | Dùng khi |
|------|----------|
| [`issues-and-fixes.md`](issues-and-fixes.md) | Tra lỗi: triệu chứng → nguyên nhân → cách sửa → cách kiểm tra (60+ vấn đề đã gặp) |
| [`migration-checklist.md`](migration-checklist.md) | Lập kế hoạch và chạy migration theo từng bước, có cổng kiểm tra |
| [`chatgpt-prompts.md`](chatgpt-prompts.md) | Prompt mẫu để giao việc cho ChatGPT (bối cảnh + từng loại việc) |
| [`deploy-production-cluster.md`](deploy-production-cluster.md) | Đưa Eco-Farm-web (TanStack Start) lên VPS production chạy PM2 cluster 2 instance. Đọc mục 0 trước: cluster cần preset `node-cluster` và `--env-file` đường dẫn tuyệt đối, beta (fork) không lộ hai lỗi này |

## Stack đích đã dùng (đã chạy thật)

| Thành phần | Phiên bản | Thay cho |
|------------|-----------|----------|
| TanStack Start / Router | 1.169 / 1.170 | Next.js 16 App Router |
| Vite | 8.3 | Next build (webpack/turbopack) |
| Nitro (server Node) | 3.0 rc (`node-server`) | `next start` |
| Paraglide JS | 2.29 | từ điển JSON + `useT()` tự viết |
| Base UI (`@base-ui/react`) | 1.9, shadcn style `base-mira` | Radix UI (`radix-mira`) |
| URL state | `useSearchState(s)` tự viết trên router search | nuqs |
| Node.js | ≥ 22.22 (Nitro yêu cầu), repo ghim 24 | ≥ 20.9 |

## Cách dùng với ChatGPT

1. Dán khối "Bối cảnh chung" trong `chatgpt-prompts.md`, sửa phần thông tin repo của bạn.
2. Dán **toàn bộ** `issues-and-fixes.md` (hoặc phần liên quan) để AI biết các bẫy đã gặp, tránh đề xuất lại cách sai.
3. Giao từng việc nhỏ theo `migration-checklist.md` (một bước một lần), kèm file code liên quan.
4. Mỗi bước xong phải chạy cổng kiểm tra (typecheck, lint, test, contract) trước khi sang bước sau.

## Nguyên tắc rút ra

- **Framework trước, thư viện sau.** Đổi Next → Start trước (giữ nuqs, từ điển, Radix), rồi mới thay từng thư viện. Lỗi nào phát sinh thì biết ngay do đợt nào.
- **Viết contract test trên bản Next trước khi đổi.** Đó là thước đo duy nhất chứng minh bản mới cư xử giống bản cũ.
- **Mọi thay đổi hàng loạt làm bằng codemod chạy lại được**, lưu trong repo (`scripts/migration/`), không để ở `/tmp`. Nhánh chính còn chạy song song thì sau mỗi lần merge chỉ cần chạy lại.
- **So sánh hai bản bằng số đo**, không bằng cảm giác: HTTP, chữ hiển thị, ảnh chụp, hiệu năng, lỗi console.
- **Không bịa:** endpoint, field, biến môi trường nào chưa xác minh thì ghi "chưa xác định" và hỏi.
