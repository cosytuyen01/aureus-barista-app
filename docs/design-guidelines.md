---
report_type: design-guidelines
status: current
last_updated: 2026-10-22
---

# Design Guidelines

> **Nguồn sự thật:**
>
> - `src/styles/globals.css` — Tailwind v4 + token oklch, `--radius: 0.625rem`
> - `src/lib/configs/admin-grid-tokens.ts`, `admin-page-styles.ts`, `admin-typography.ts` — token list admin
> - `src/config/appearance.ts` + `src/store/appearance-store.ts` — cấu hình giao diện (kiểu sidebar, brand)
> - `components.json` — cấu hình shadcn
> - `.claude/rules/anti-ai-look.md` — quy tắc chống "AI look"

## 1. Nguyên tắc

- **Human-first, không "AI default"** — tránh `rounded-lg` everywhere, spacing
  đều đặn, shadow layered. Chi tiết rule: `.claude/rules/anti-ai-look.md`.
- **Dense cho power users** — list admin dùng token compact; vùng nội dung khác
  spacing thoáng hơn.
- **Border over shadow cho admin** — card/toolbar admin dùng border + ring, không
  shadow; shadow chỉ cho elevation thật (dialog/sheet/popover).
- **Màu qua CSS var** — mọi màu đi qua token ở `globals.css`; không hardcode màu
  trong JS để dark mode không vỡ.
- **Conversational copy** — câu chữ tự nhiên, lỗi đọc được bằng tiếng người.

## 2. Brand & token

- Token màu + radius nằm ở `src/styles/globals.css` (oklch, `--radius: 0.625rem`).
- Đổi brand không cần sửa component: `src/config/appearance.ts` định nghĩa
  `BRAND_COLORS` (`primary`/`amber`/`terracotta`/`ocean`) và `SIDEBAR_STYLES`
  (`default`/`solid`/`gradient`/`tint`); store ghi `data-brand` /
  `data-sidebar-style` lên `<html>`, CSS biến thể theo attribute.
- Giá trị appearance khởi tạo trước hydrate bằng `APPEARANCE_INIT_SCRIPT` (chống
  nháy FOUC), lưu localStorage qua `APPEARANCE_STORAGE_KEY`.
- Typography: font Inter variable; headings thêm `tracking-tight`; vary
  `leading-5`/`leading-6` và weight (`font-normal`/`font-medium`/`font-semibold`),
  không mọi text đều `font-medium`.

## 3. Radius & spacing

Base scale từ `--radius: 0.625rem` (~10px):

| Token          | Ước lượng | Dùng cho                      |
| -------------- | --------- | ----------------------------- |
| `rounded-sm`   | ~6px      | control nhỏ (`icon-xs`, `xs`) |
| `rounded-md`   | ~8px      | input, toolbar                |
| `rounded-lg`   | ~10px     | card, button, sheet           |
| `rounded-xl`   | ~14px     | dialog                        |
| `rounded-4xl`  | ~26px     | badge/pill                    |
| `rounded-full` | 9999px    | avatar, icon badge            |

Quy tắc anti-AI-look:

- Gap xen kẽ `gap-3`/`gap-4`/`gap-5` — không mọi chỗ `gap-4`.
- Padding vary `p-3`/`p-4`/`p-5`; section margin break rhythm (`mb-4`→`mb-5`→`mb-6`).
- Layout asymmetric ở 1-2 điểm; card internal padding không đều tuyệt đối.

## 4. Components

### Button (`src/components/ui/button.tsx`)

- Variants: `default` / `outline` / `secondary` / `ghost` / `destructive` / `link`.
- Sizes: `default` / `xs` / `sm` / `lg` / `icon` / `icon-xs` / `icon-sm` / `icon-lg`.
- Slot contract: `data-slot="button"`, `data-variant`, `data-size`.

### Input

- Override base-nova: `h-8` + `rounded-md` + `px-2.5` + `text-sm`.
- Wrapper form: `AppInput` / `FormField` (`src/components/data-entry/`).

### Card

- `rounded-lg` + border; card admin **không shadow**; header admin
  `bg-primary/5` + `border-b` (class gộp trong `src/lib/configs/admin-page-styles.ts`).

### Dialog / Sheet

- Dialog `rounded-xl`; sheet bo góc theo cạnh mở.
- Wrapper: `AppDialog` / `AppSheet` (`src/components/feedback/`).

### Bảng admin

- Dùng `DataTable` (`src/components/data-table/`) + hooks `src/hooks/table/` +
  tokens `src/lib/configs/admin-grid-tokens.ts` (pageSizeOptions 50/100/200,
  default 50).
- Không đưa vào hệ bảng thứ hai; `data-grid` là bộ lưới ô riêng (spreadsheet-like)
  cho use case khác — không dùng để làm list admin.

### Layout shells

| Shell                                           | Dùng cho                                     |
| ----------------------------------------------- | -------------------------------------------- |
| `AppContentShell`                               | Wrapper trang admin (title + actions + body) |
| `AppCard`                                       | Section card                                 |
| `AppToolBar`                                    | Toolbar trên list admin                      |
| `MobilePageShell`                               | Bố cục mobile                                |
| `MasterDetailLayout`                            | List + detail (desktop)                      |
| `ChartCard` / `StatisticsCard`(+`Grid`)         | Chart / KPI tile                             |
| `HomeSection` + `HomeSectionHeader` / `Section` | Landing/home sections                        |
| `PageBackground`                                | Nền trang                                    |

### Form

- react-hook-form + zod resolver; nhãn/lỗi qua i18n — không hardcode chuỗi.
- Sheet form: `FormSheet` (`src/components/feedback/form-sheet.tsx`), ví dụ thật
  `user-create-sheet.tsx`.

### Feedback & trạng thái

- Toast sonner; `AppSkeleton` loading; `OverlaySpin` full-screen loader.
- Lỗi query chặn màn: `ScreenQueryError`; thiếu quyền: `ScreenForbidden`
  (`src/components/feedback/`). Mẫu mọi trạng thái: `/ui-kit/error-states`.
- Destructive confirm: `ConfirmDeleteDialog` / `NoteConfirmDialog`.
- Trạng thái rỗng: illustration từ `src/components/illustrations/` (`empty-list`,
  `empty-search`, `loading-data`, `error-generic`, `not-found`, `server-error`,
  `select-prompt`) hoặc `EmptyState`/`FilteredEmptyState` khi cần CTA riêng.

## 5. Patterns

### List desktop + mobile

- Cặp file `*-list-desktop.tsx` + `*-list-mobile.tsx` trong module (ví dụ:
  `users-list-desktop.tsx` / `users-list-mobile.tsx`); screen chọn theo
  breakpoint, không nhúng UI chrome vào screen.

### Sheet + form

- Sửa/tạo entity dùng sheet, không navigate; submit → đóng sheet → invalidate
  query key (mẫu: `user-create-sheet.tsx` + `user-create-form.tsx`).

### URL state (search params của router)

- Filter/sort/page share qua URL bằng `useSearchState`/`useSearchStates`
  (`src/lib/url-state/use-search-state.ts`); parser dùng sẵn ở
  `src/lib/url-state/search-schemas.ts` (`paginationParsers`, `parseAsInteger`,
  `parseAsStringLiteral`, `parseAsArrayOf`…). Router mã hoá search đúng format
  cũ của nuqs nên link đã chia sẻ vẫn mở được; giá trị bằng mặc định không ghi
  lên URL. Route có loader dùng search thì khai `validateSearch` +
  `stripSearchParams(defaults)` + `loaderDeps` (mẫu `src/routes/_app.users.tsx`).
  Helpers mobile stack + scroll memory cùng thư mục.

### Modal qua store module

- Cờ mở/đóng modal của module đặt ở store module (`users-store.ts`), helper
  `closedModals`/`onlyModal` từ `src/store/modal-flags.ts`; mỗi lần chỉ một
  modal mở.

### Brand switching

- `AppearancePicker` (`src/components/data-entry/appearance-picker.tsx`) đổi
  kiểu sidebar + brand; giá trị ghi `data-*` lên `<html>`.

## 6. Accessibility

- `focus-visible:ring-2` cho mọi interactive element. Token `--ring` trỏ tới `var(--primary)` ở cả light và dark để input/select focus theo màu thương hiệu đang chọn.
- Icon-only button phải có `aria-label`; dialog/sheet có `aria-describedby`.
- ESC đóng dialog/sheet; tab order hợp lý.
- Contrast WCAG AA; tôn trọng `prefers-reduced-motion`.
- Form error ghép `aria-describedby` + `aria-invalid`.
- Dark mode qua token — không hardcode màu trong JS.

## 7. Responsive

| Breakpoint | Width    | Dùng cho                 |
| ---------- | -------- | ------------------------ |
| (mobile)   | < 768px  | 1 cột, mobile bottom nav |
| `md`       | ≥ 768px  | Sidebar toggle           |
| `lg`       | ≥ 1024px | Sidebar persistent       |
| `xl`       | ≥ 1280px | 2 cột admin              |
| `2xl`      | ≥ 1536px | Màn rộng                 |

Breakpoint container query (`@container`) cho responsive theo component; toolbar
admin có breakpoint riêng (`@max-5xl/shell-main`) trong `admin-page-styles.ts`.

## 8. Tham chiếu

- `.claude/rules/anti-ai-look.md` — checklist chống AI look.
- `src/styles/globals.css` — nguồn token duy nhất.
- `src/lib/configs/admin-*` — token list admin.
- `docs/design-patterns/reuse-catalog.md` — catalog component dùng lại.
- `docs/design-patterns/codebase/` — pattern code (module, form, table hook…).
