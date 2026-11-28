# Quy trình làm việc với AI — mọi trường hợp

Một trang để biết **gõ lệnh gì, theo thứ tự nào** cho từng việc. Chi tiết từng skill: [skill-usage-guide.md](skill-usage-guide.md); danh sách skill: [skill-catalog.md](skill-catalog.md).

**Luật chung cho mọi trường hợp**

- AI kiểm bằng `tsc` + `lint` + test liên quan. **Không tự mở trình duyệt** — muốn kiểm giao diện thì AI hỏi trước (trường hợp 9).
- AI **không tự commit**. Chỉ commit khi bạn nói.
- `code-reviewer` chỉ chạy khi thay đổi > 400 dòng hoặc > 8 file, hoặc khi bạn yêu cầu.
- Trước khi hỏi "làm bước tiếp?", AI mô tả bước đó gồm gì.

| # | Trường hợp | Lệnh chính |
|---|---|---|
| 1 | Dựng dự án mới từ template | `/an-blueprint init` (gọi kèm `/an-docs init`) |
| 2 | Mở phiên chat mới | `/an-context` |
| 3 | Trao đổi tính năng trước khi build | `/an-context "<tính năng>"` → `brainstorm` / `an-ask` / `ba` |
| 4 | Build màn mới | `/an-context "<màn>"` → `ui-builder` → `/an-docs sync` |
| 5 | Sửa màn có sẵn | `/an-context "<màn>"` → sửa → `/an-docs sync` |
| 6 | Tính năng lớn (nhiều file) | `/an-plan` → `/cook` từng phase |
| 7 | Sửa lỗi | `/an-fix` |
| 8 | Ghi thay đổi vào tài liệu | `/an-docs sync` |
| 9 | Kiểm trên trình duyệt | chỉ khi bạn đồng ý |
| 10 | Review code | tự động theo ngưỡng / `/code-review` |
| 11 | Commit, ship | `/an-git cm`, `/ship` |
| 12 | Kéo kit mới từ template xuống dự án | `sync-kit push` |
| 13 | Đưa cải tiến của dự án về template | `sync-kit status` → `pull` |

---

## 1. Dựng dự án mới từ template

```mermaid
flowchart TD
  A[Clone template + pnpm install] --> B[Chép tài liệu nghiệp vụ thô vào source<br/>vd docs/raw/]
  B --> C["/an-blueprint init"]
  C --> D{AI hỏi 1 lượt:<br/>tên, slug, công ty, URL,<br/>vai trò, chia phạm vi?,<br/>tài liệu thô ở đâu?}
  D --> E[blueprint.py init<br/>package.json, siteConfig,<br/>AGENTS.md, commit hồ sơ]
  E --> F["/an-docs init<br/>đọc source + tài liệu thô"]
  F --> G[Xác nhận SELECTIVE:<br/>chỉ project-overview-pdr<br/>+ roadmap]
  G --> H[blueprint.py business<br/>tóm tắt + link nguồn →<br/>business map §1, AGENTS.md]
  H --> I[Việc tay: vai trò,<br/>phạm vi dữ liệu, logo]
  I --> J["/an-blueprint verify"]
  J -->|VERIFY OK| K["/an-context → màn đầu tiên"]
  J -->|FAIL| I
```

Chạy **một lần** ngay sau khi clone. Bạn không gõ nghiệp vụ: AI đọc tài liệu thô bằng `/an-docs init`, sinh `docs/project-overview-pdr.md`, rồi tự viết tóm tắt + mô tả site từ đó. Ở bước xác nhận của `/an-docs init` chỉ chọn `project-overview-pdr` (và `roadmap` nếu có) — các file kiến trúc của template đã chuẩn, chọn "YES all" là bị ghi đè. Vai trò khác `Admin/User` và chia phạm vi dữ liệu là việc tay (chia phạm vi nên lập plan riêng). `verify` báo chữ template còn sót, tài liệu nghiệp vụ chưa nối, và chạy `tsc`.

---

## 2. Mở phiên chat mới

```mermaid
flowchart LR
  A[Phiên mới] --> B[session-init in 1 dòng:<br/>brief sẵn sàng / đã cũ / chưa có]
  B --> C["/an-context [việc]"]
  C --> D{Cache brief?}
  D -->|fresh| E[In brief từ cache<br/>không đọc lại tài liệu]
  D -->|stale / missing| F[AI viết brief từ material<br/>rồi lưu cache]
  E --> G[Có việc? → màn chuẩn ⭐<br/>+ dòng catalog khớp]
  F --> G
```

Brief ≤ 25 dòng: sản phẩm, stack, phạm vi, họ màn → màn chuẩn, ranh giới, điều không làm. Cache chỉ cũ khi 5 tài liệu gốc đổi (`AGENTS.md`, `CLAUDE.md`, `docs/screens/README.md`, `screen-business-map.md`, `reuse-catalog.md`) — commit chỉ đổi code không làm mất cache. Mô tả việc nên có chữ chỉ họ màn ("bảng", "chi tiết", "dashboard") để chọn đúng màn chuẩn.

---

## 3. Trao đổi tính năng trước khi build

```mermaid
flowchart TD
  A["/an-context 'tính năng mới'"] --> B[AI biết dự án +<br/>màn gần giống đã có]
  B --> C["Trao đổi: brainstorm · an-ask · ba"]
  C --> D{Đã chốt phạm vi,<br/>quyền, dữ liệu, API?}
  D -->|Chưa| C
  D -->|Rồi| E["an-scenario: ca biên<br/>(tuỳ chọn)"]
  E --> F{Lớn hoặc nhiều<br/>quyết định?}
  F -->|Có| G["/an-plan → /cook<br/>(trường hợp 6)"]
  F -->|Không| H["ui-builder<br/>(trường hợp 4)"]
  D -.->|Thiếu API| I["be-request-report<br/>soạn yêu cầu cho BE"]
```

Bàn trên nền hồ sơ màn thật, không bàn suông: mở đầu bằng `/an-context` để AI chỉ ra màn tương tự đã có, vai trò nào vào được, họ màn nào để bắt chước.

| Việc | Skill |
|---|---|
| Bàn hướng, so sánh phương án, nghe phản biện | `brainstorm` |
| Hỏi về code hiện tại ("màn X đang làm gì, ai được thao tác?") | `an-ask` |
| Làm rõ yêu cầu nghiệp vụ, user story, tiêu chí chấp nhận | `ba` |
| Liệt kê tình huống biên, ca lỗi | `an-scenario` |
| 5 góc nhìn phản biện đề xuất lớn / rủi ro | `an-predict` |

**Chốt trước khi build:** vai trò nào xem / tạo / sửa / xoá / duyệt; có chia phạm vi dữ liệu không; thuộc họ màn nào (list bảng, chi tiết, dashboard…); API đã có hay cần BE. Quyết định đã chốt ghi vào hồ sơ màn (mục "Bẫy và quyết định" hoặc "Còn thiếu / chờ BE") bằng `/an-docs sync` để phiên sau không bàn lại.

---

## 4. Build màn mới

```mermaid
flowchart TD
  A["/an-context 'màn danh sách X có bảng'"] --> B[Brief + màn chuẩn ⭐ cùng họ<br/>+ dòng reuse-catalog]
  B --> C[Đọc mục 2 tái dùng + mục 6 bẫy<br/>của hồ sơ ⭐]
  C --> D{> 3 file / có quyết định thiết kế?}
  D -->|Có| P[Trường hợp 6: /an-plan]
  D -->|Không| E[ui-builder: code theo khuôn ⭐]
  E --> F[tsc + lint + test]
  F --> G["/an-docs sync → tạo hồ sơ màn mới"]
  G --> H[Báo 'chưa kiểm runtime'<br/>+ route nên xem]
```

Làm theo màn chuẩn cùng họ, không tự nghĩ khuôn mới. Component cần mà catalog không có → báo ra, không tự tạo trùng chức năng. Xong luôn chạy `/an-docs sync` để màn có hồ sơ.

---

## 5. Sửa màn có sẵn

```mermaid
flowchart LR
  A["/an-context 'sửa màn Y'"] --> B[Đọc hồ sơ docs/screens/y.md]
  B --> C{Hồ sơ đủ?}
  C -->|Có| D[Sửa đúng chỗ]
  C -->|Không| E[Mở code chỗ cần sửa]
  E --> D
  D --> F[tsc + lint + test]
  F --> G["/an-docs sync → cập nhật mục bị ảnh hưởng"]
```

Hồ sơ lệch code → **code đúng**, sửa hồ sơ. Dòng "Đối chiếu code tới commit" cho biết hồ sơ mới tới đâu.

---

## 6. Tính năng lớn: plan rồi chạy từng phase

```mermaid
flowchart TD
  A["/an-plan 'tính năng'"] --> B[an-context brief<br/>+ hồ sơ màn liên quan]
  B --> C[plans/YYMMDD-HHMM-slug/<br/>plan.md + phase-XX.md]
  C --> D[Bạn duyệt plan / chốt câu hỏi]
  D --> E[AI mô tả phase kế → bạn bấm chạy]
  E --> F["/cook phase N"]
  F --> G[tsc + lint + test inline]
  G --> H{> 400 dòng / > 8 file?}
  H -->|Có| I[code-reviewer]
  H -->|Không| J[Tự review]
  I --> K[Tick plan + /an-docs sync]
  J --> K
  K --> L{Còn phase?}
  L -->|Có| E
  L -->|Không| M[Báo tổng kết · chưa commit]
```

Mỗi phase theo khuôn `docs/design-patterns/cli-phase-template.md` (file được sửa, tái dùng, verify, điều kiện dừng). `/cook` không gọi tester / docs-manager / git-manager mặc định và không tự commit. Phase có câu hỏi mở thì dừng chờ bạn.

---

## 7. Sửa lỗi

```mermaid
flowchart LR
  A["/an-fix 'mô tả lỗi'"] --> B[Tìm nguyên nhân gốc]
  B --> C[Sửa nhỏ nhất]
  C --> D[tsc + lint + test<br/>thêm test tái hiện nếu được]
  D --> E{2 lần sửa vẫn hỏng?}
  E -->|Có| F[debugger agent]
  E -->|Không| G[Báo nguyên nhân + bằng chứng]
  F --> G
  G --> H{Đổi hành vi màn?}
  H -->|Có| I["/an-docs sync"]
```

Lỗi giao diện cần xem thật → AI hỏi trước khi mở trình duyệt (trường hợp 9).

---

## 8. Ghi thay đổi vào tài liệu

```mermaid
flowchart LR
  H[Hook nhắc: src đổi<br/>mà docs chưa đổi] -.-> A
  A["/an-docs sync"] --> B[docs-sync-map.py:<br/>file đổi → tài liệu cần xem]
  B --> C{Có dòng nào?}
  C -->|Không| Z[Không có gì cần cập nhật]
  C -->|Có| D[Sửa đúng mục bị ảnh hưởng:<br/>hồ sơ màn, README, business map,<br/>source-inventory, catalog, API index]
  D --> E[check-screen-specs.py<br/>path · line · export · link · commit]
  E -->|lỗi| D
  E -->|0 lỗi| F[Báo ≤ 10 dòng · chưa commit]
```

Chạy inline, không subagent, không commit. Hook nhắc 1 lần cho mỗi bộ thay đổi, không chặn. `/an-docs update` dành cho làm mới tài liệu kiến trúc rộng.

---

## 9. Kiểm trên trình duyệt (chỉ khi đồng ý)

```mermaid
flowchart LR
  A[Sửa xong] --> B[AI ghi 'chưa kiểm runtime'<br/>+ route / luồng nên xem]
  B --> C{Bạn muốn AI kiểm?}
  C -->|Không| D[Bạn tự kiểm]
  C -->|Có| E[AI mở trình duyệt / preview]
  E --> F[Báo kết quả + ảnh chụp]
```

Mặc định cờ `verify.requireRuntimeUi = false` trong `.claude/.ck.json`. Bật `true` (hoặc env `CK_VERIFY_REQUIRE_RUNTIME_UI=1`) nếu muốn bắt buộc bằng chứng trình duyệt cho một việc.

---

## 10. Review code

```mermaid
flowchart LR
  A[Thay đổi xong] --> B{> 400 dòng hoặc > 8 file?}
  B -->|Có| C[code-reviewer agent]
  B -->|Không| D[AI tự review theo tiêu chí phase]
  E["Bạn gõ /code-review"] --> C
  C --> F{Lỗi nghiêm trọng?}
  F -->|Có| G[Sửa → kiểm lại<br/>tối đa 2 vòng]
  F -->|Không| H[Xong]
```

Ngưỡng lấy từ `.ck.json` → `simplify-gate.threshold`.

---

## 11. Commit và ship

```mermaid
flowchart LR
  A[Bạn: 'commit'] --> B["/an-git cm"]
  B --> C[Tách commit theo nhóm<br/>Conventional Commits<br/>scope từ scope-mappings]
  C --> D[Quét secret]
  D --> E[Commit]
  F["/ship"] --> G[Merge target → test inline<br/>→ review theo ngưỡng<br/>→ docs sync → commit → push → PR]
```

Scope tự nhận theo `.claude/skills/an-git/scope-mappings.project.json` (module của dự án) rồi `scope-mappings.base.json`. `/ship` chỉ ghi journal khi có `--journal`. Không commit `plans/`, `.env`, `.claude/session-state/`.

---

## 12. Kéo kit mới từ template xuống dự án

```mermaid
flowchart TD
  A[Template có kit mới] --> B["node .claude/scripts/sync-kit.mjs status dự-án"]
  B --> C{Cột M có file<br/>dự án tự cải tiến?}
  C -->|Có| D[Trường hợp 13 trước]
  C -->|Không| E["sync-kit push dự-án (chạy thử)"]
  D --> E
  E --> F[Xem danh sách A / M / S]
  F --> G["sync-kit push dự-án --write"]
  G --> H[Chạy test hook ở dự án<br/>node --test .claude/hooks/__tests__/*.test.cjs]
  H --> I[status = 0 lệch · chưa commit]
```

Chạy từ template; từ dự án con thêm `--template "<đường dẫn template>"`. Danh sách file ở `.claude/kit-manifest.json`:

- **kit** — template là nguồn, push ghi đè.
- **seed** — chỉ chép khi dự án chưa có.
- **projectOwned** — không bao giờ ghi đè (`CLAUDE.md`, `.ck.json`, `anti-ai-look.md`, `be-request-report`, `ui-builder/resources/`, `docs/api/templates/`, `docs/screens/`…).

Không xoá file chỉ dự án có, không commit.

---

## 13. Đưa cải tiến của dự án về template

```mermaid
flowchart TD
  A["sync-kit status dự-án"] --> B[Với mỗi file M: so 3 phía<br/>base = template cũ · template · dự án]
  B --> C{Ai đã sửa?}
  C -->|Chỉ dự án| D{Có nội dung riêng<br/>dự án?}
  D -->|Không| E["sync-kit pull dự-án --only file --write"]
  D -->|Có| F[Đưa phần chung vào template bằng tay<br/>hoặc chuyển file sang projectOwned]
  C -->|Chỉ template| G[Để push ở trường hợp 12]
  C -->|Cả hai| H[Gộp tay: lấy phần đúng của mỗi bên]
  E --> I[Push lại xuống mọi dự án]
  F --> I
  H --> I
```

`pull` chỉ chép đúng file bạn duyệt (`--only`). File chứa tên / nghiệp vụ riêng (vd tên dự án khác sót lại, ví dụ theo nghiệp vụ) không kéo nguyên vẹn. Sau khi template đổi, push lại để các dự án cùng mốc.

---

## Cấu hình hay đổi

| Muốn | Sửa |
|---|---|
| Bắt buộc kiểm trình duyệt | `.claude/.ck.json` → `verify.requireRuntimeUi: true` |
| Tắt hook nhắc ghi tài liệu | `.claude/.ck.json` → `hooks.docs-sync-reminder: false` |
| Đổi ngưỡng gọi code-reviewer | `.claude/.ck.json` → `simplify-gate.threshold` |
| Scope commit theo module | `.claude/skills/an-git/scope-mappings.project.json` |
| File nào là kit / riêng dự án | `.claude/kit-manifest.json` (ở template) |
