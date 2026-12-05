# Reuse Catalog

Danh bạ component, layout, hook và pattern dùng chung của template. Người lập plan và người viết code tra ở đây **trước khi tạo thứ mới**.

**Quy tắc dùng**
- Đường dẫn dưới đây tính từ thư mục gốc repo. Trước khi đưa một dòng vào plan, kiểm tra file còn tồn tại (`Glob`/`ls`); nếu không còn, báo trong plan, đừng dùng.
- Cần mà không có dòng nào khớp → ghi vào mục "Chưa có trong repo" của plan, đừng tự tạo component trùng chức năng.
- Khi thêm hoặc đổi component dùng chung, cập nhật dòng tương ứng trong cùng thay đổi.
- Cập nhật lần cuối: 2026-12-05.

## Sheet, dialog, overlay

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Sheet có footer | `AppSheet` | `src/components/feedback/app-sheet/` | Import tên `{ AppSheet }` từ `@/components/feedback/app-sheet`. `variant`: `contained` (`sm:max-w-4xl`), `narrow` (rail gọn cho filter/quick-view), `wide` (mặc định), `full`; `footerLeft` / `footerActions`, `extraLeft` / `extraRight`, `onAfterClose` |
| Sheet chồng nhau (nhiều tầng) | `AppSheet` + `useAppSheetStore` | `src/components/feedback/app-sheet/` | Ba luật bất biến: (1) đăng ký lại KHÔNG đổi thứ tự stack; (2) `z-index` = `51 + vị trí trong stack` nên thứ tự vẽ khớp thứ tự MỞ; (3) đóng sheet trên ⇒ focus trả về sheet ngay dưới. Không dùng `ui/sheet` trực tiếp cho sheet app |
| Host overlay dùng chung cho mọi `AppSheet` | `AppSheetStackHost` | `src/components/feedback/app-sheet/app-sheet-stack-host.tsx` | Đã mount một lần trong `GlobalOverlays` — đừng mount thêm. Shell **không** dùng `ProtectedShell` phải tự mount một lần, nếu không sheet không có lớp phủ |
| Overlay mở bằng cờ store, mở được từ mọi route | `GlobalOverlays` | `src/layouts/protected/global-overlays.tsx` | Mount trong `ProtectedShell`. Thêm module: một `XxxOverlay` đọc cờ store + `MountOnFirstOpen` + sheet nạp bằng `clientOnly`, và một dòng trong `CLOSE_ON_NAVIGATE`. Dialog theo store mà không mount ở đây thì `openModal` không làm gì |
| Component chỉ chạy ở trình duyệt, tách chunk | `clientOnly` | `src/lib/client-only.tsx` | Thay `next/dynamic(…, { ssr: false })`; loader trả module có default hoặc component |
| Sheet chứa một form (footer Hủy / Lưu, không đóng khi đang lưu) | `FormSheet` | `src/components/feedback/form-sheet.tsx` | `formId` trỏ tới `<form id>`; `isEdit` đổi chữ nút Lưu; `padded={false}` khi form tự có padding; `keepMounted` khi state form nằm ngoài sheet. Mẫu: `src/features/app/users/components/user-create-sheet.tsx` |
| Xác nhận xoá một bản ghi | `ConfirmDeleteDialog` | `src/components/feedback/confirm-delete-dialog.tsx` | Nhận `mutation` + `variables`, tự báo thành công/lỗi (lỗi qua `resolveErrorMessage`). Chưa có module mẫu dùng — xem JSDoc của component khi lắp |
| Sheet kéo giãn có thanh tiêu đề | `AppResizeSheet` | `src/components/feedback/app-resize-sheet.tsx` | Tiêu đề là chữ cố định qua i18n, không lấy tên từ dữ liệu |

## Layout

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Bảng trái, chi tiết phải (desktop) | `MasterDetailLayout` | `src/layouts/master-detail-layout/master-detail-layout.tsx` | Chưa có module mẫu dùng — layout dùng chung, đọc prop ngay tại file |
| Chi tiết nhiều tab | `DetailPanelShell` | `src/layouts/master-detail-layout/components/detail-panel-shell.tsx` | Kèm `DetailPanelTabs` trong `detail-panel-tabs.tsx`: cuộn ngang tới tab active, nút cuộn hai bên; `layout="flow"`, `stickyHeader`, `keepMounted` để giữ tab đã mở. `DetailPanelContent scrollMode="child"` nhường cuộn cho con; chưa có module mẫu dùng |
| Màn mobile, điều hướng đào sâu | `useMobileStack` + `defineMobileStack`, `MobilePageShell` | `src/hooks/use-mobile-stack.ts`, `src/lib/url-state/mobile-stack.ts` | Mỗi cấp một param tên thực thể trên URL (`?user=…`): F5 không mất chỗ, Back phần cứng lùi đúng một cấp, gửi link được. `stack.open(key, id)` push; `open(…, "replace")` cho mở tự động; `stack.back()` chỉ `router.back()` khi URL là khung app đã push, không thì lùi tại chỗ. Khoá cấp đăng ký ở `STACK_KEYS` (`src/lib/url-state/mobile-stack.ts`, hiện có `"user"`); khoá filter dùng hậu tố `Id`. Màn list một cấp không cần stack — xem `src/features/app/users/components/users-list-mobile.tsx`. Không dùng `useState` cho cấp đang xem. Vị trí cuộn theo cấp tự nhớ (`src/lib/url-state/scroll-memory.ts`): vùng cuộn mới phải gắn `data-scroll-memory="<tên>"` (đã có ở vùng cuộn trang và `InfiniteScroller`) |
| Bản ghi đang mở trên desktop (sheet chi tiết, dòng đang chọn) | `useDetailParam`, `useSyncDetailParam` | `src/hooks/use-detail-param.ts` | Cùng khoá với cấp mobile (`?user=…`) nên link mở được trên mọi máy, F5 không mất. Sheet tự quản: `const { id, open, close } = useDetailParam("user")`; chọn dòng master-detail: `{ history: "replace" }`. Mở tự động thì gọi `param.open(id, "replace")`, không mở store. Chưa có module mẫu dùng — đọc JSDoc trong file khi lắp |
| Đầu cấp chi tiết mobile, nút lùi, "không tìm thấy" | `MobileDetailHeader`, `MobileBackButton`, `MobileStackNotFound` | `src/components/layout/mobile-stack/` | `MobileDetailHeader bodyOnly` khi host đã vẽ nút lùi; `MobileStackNotFound onRetry` cho lỗi tải. `MobilePageShell` ẩn tiêu đề lặp ở cấp chi tiết. Dùng kèm `useMobileStack` ở mục trên |
| Màn mobile nhiều cấp: thanh đầu + nút tuỳ chọn + sheet thao tác | `MobileScreenProvider`, `MobileScreenHost`, `useMobileScreenRegistration`, `MobileNavigationBar`, `MobileOptionsButton`, `MobileActionsSheet` | `src/components/layout/mobile-stack/` | Descriptor màn giữ trong store Zustand (`mobile-screen-store.ts`), không dùng Context (bị remount mất state). Một màn một chủ sở hữu stack: orchestrator list-mobile giữ `useMobileStack` + `MobilePageShell`. Chưa có module mẫu dùng — Users là list một cấp |
| Trang chi tiết hai cột | `TwoColumnLayout` | `src/components/layout/two-column-layout.tsx` | Cột chính + cột phụ; xếp dọc dưới `lg` |
| Khối nội dung có tiêu đề trong trang | `AppContentSection` | `src/components/layout/app-content-section.tsx` | |
| Bộ lọc động cấp màn (nút lọc + badge đếm + sheet chứa form lọc) | `AppDynamicFilters` | `src/components/layout/app-dynamic-filters.tsx` | Mở form lọc trong `AppSheet` |
| Khối nội dung có tiêu đề | `Section`, `SectionGrid`, `SectionStack`, `SectionHeading`, `SectionSplit` | `src/components/layout/section.tsx` | `SectionSplit`: hai khối cạnh nhau từ `md`, xếp dọc dưới `md` |
| Thẻ, thanh công cụ | `AppCard`, `AppToolBar` | `src/components/layout/app-card.tsx`, `app-toolbar.tsx` | `AppCard`: `heightMode="fixed"` mặc định, `auto` theo nội dung, `fill` lấp khung cha; có icon, mô tả và `bodyClassName`. `AppToolBar` có `isPadding`, `showBorderBottom` |

## Hiển thị dữ liệu

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Cặp nhãn - giá trị | `Descriptions` | `src/components/data-display/descriptions.tsx` | `column`, `bordered`. Chế độ `bordered` dùng chung nhiều nơi, đổi màu phải kiểm tra từng nơi |
| Danh sách mục | `AppListGroup`, `AppListItem` | `src/components/data-display/app-list-item.tsx` | |
| Cuộn vô hạn, rỗng, rỗng do lọc | `InfiniteScroller`, `EmptyState`, `FilteredEmptyState` | `src/components/data-display/` (export qua `index.ts`) | `InfiniteScroller` có nút thử lại khi trang kế lỗi, `active`, `scrollContainerRef` cho vùng cuộn do cha giữ, `beforeList`; footer dùng riêng qua `InfiniteScrollFooter`. `surface="dashed"` cho khung viền đứt trong danh sách (đừng tự ghép class). Mẫu `src/features/app/users/components/users-list-mobile.tsx` |
| Lỗi truy vấn, skeleton | `QueryErrorState`, `SkeletonListItem` | `src/components/feedback/query-error-state.tsx`, `app-skeleton.tsx` | Chặn cả màn dùng `ScreenQueryError` / `ScreenForbidden` (cùng thư mục, mẫu `users-list-screen.tsx`) |
| Màn danh sách chưa có bản ghi nào (thay cả màn) | `ScreenEmpty` | `src/components/feedback/screen-empty.tsx` | Rỗng do lọc thì KHÔNG dùng — giữ toolbar, dùng `FilteredEmptyState`. Render trước khi rẽ desktop / mobile |
| Skeleton màn chi tiết | `DetailScreenSkeleton` | `src/components/feedback/screen-skeletons/detail-screen-skeleton.tsx` | Khớp khung `TwoColumnLayout`; mảnh dùng chung ở `screen-skeletons/shared.tsx` |
| Nhãn trạng thái | `BadgeStatus` | `src/components/data-display/badge-status.tsx` | |
| Nhãn vai trò | `RoleBadge` | `src/components/data-display/role-badge.tsx` | Nhãn vai trò lấy từ `dict.roles.labels` |
| Ảnh đại diện | `AppAvatar` | `src/components/data-display/app-avatar.tsx` | Avatar theo role: `src/config/assets.ts` và `ROLE_TIER` ở `src/config/roles.ts` |
| Ảnh tĩnh (thay `next/image`) | `AppImage` | `src/components/data-display/app-image.tsx` | Ảnh raster trong `public/images`, `public/logo`: WebP nhiều cỡ sinh lúc build (`pnpm images`), truyền `sizes` như `next/image`; `fetchPriority="high"` cho ảnh trên màn đầu. SVG, ảnh API/URL ngoài render nguyên |
| Tiêu đề, chữ | `AppTitle` | `src/components/general/app-title.tsx` | `level` 1-6, `isSpan` |

## Bảng dữ liệu

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Bảng | `DataTable` | `src/components/data-table/` | Hook bảng mẫu: `src/features/app/users/hooks/use-users-table.tsx` (dựng trên `useServerTable`) |
| Bảng phân trang + sort phía server | `useServerTable`, `ServerTableProps` | `src/hooks/table/use-server-table.ts` | Hook bảng của module nhận nguyên `ServerTableProps` rồi chỉ thêm cột + thao tác dòng. Một cột sort một lúc; `sortBy: ""` = bỏ sort — màn có whitelist sort thì map về mặc định (mẫu `users-list-desktop.tsx`) |
| Cấu hình cột theo kit (id / kích thước / ghim / map sort) | `createTableSettingsKit` | `src/lib/table/table-settings-kit.ts` | Một spec cột là nguồn duy nhất cho id, kích thước, cột ẩn sẵn, map cột → field sort. Mẫu: `src/features/app/users/lib/users-table-settings.ts` |
| Cấu hình cột người dùng tự đổi, lưu prefs | `useKitTableSettings` | `src/hooks/table/use-kit-table-settings.ts` | Trả `settings`, `columnHandlers`, `layoutColumns` cho hộp "Cấu hình bảng"; chờ `settings.isHydrated` trước khi vẽ bảng. `tenantId` tuỳ chọn (template không chia phạm vi). Màn không có "Cấu hình bảng" (vd Users) dùng `kit.defaults()` cố định |
| Hàng "thêm" ghim cuối bảng | `renderAppendRow` + `ButtonAddRow` | kiểu ở `src/types/table.ts`; nút ở `src/components/general/app-button.tsx` | |

## Nút và action

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Nút chuẩn | `ButtonApp`, `ButtonAdd`, `ButtonAddRow`, `ButtonCancel`, `ButtonSave`, `ButtonEdit`, `ButtonIntent` | `src/components/general/app-button.tsx` | |
| Nhóm action trên hàng, sheet | `ActionsButton`, `ActionItem` | `src/components/general/actions-button.tsx` | `showTitle` hiện chữ cạnh icon |
| Thêm preset action mới | `ActionPreset`, `PRESET_CONFIG`, `PresetI18nKey`, `I18N` | `src/config/actions-button.ts` | Phải thêm đủ cả bốn chỗ |

## Nhập liệu

Chuẩn kích thước mặc định của input/select/date/search/number: cao **36px (`h-9`)**, value **14px (`text-sm`) / line-height 20px**, label nổi **12px** bắt đầu cách mép trái **16px** (notch 12px + padding nhãn 4px). Icon đầu **16px**, gutter trái **12px**, cách value **12px**; label nổi bám mép khung, không dịch theo icon. Textarea giữ chiều cao nhiều dòng.

Icon trong các wrapper input/select dùng `text-primary` (icon đầu, lịch, tìm kiếm, xoá, mật khẩu và mũi tên dropdown); spinner cùng màu. Nhãn và mô tả dùng màu chữ riêng.

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Chọn có tìm kiếm, có nhóm | `AppCommand` | `src/components/data-entry/app-command.tsx` | Option có `group` thì vẽ thành nhóm. Single-select nhận `required` để vẽ dấu `*` trong nhãn nổi và khoảng khuyết; `invalid` tô lỗi; `id`/`aria-describedby` nối lỗi form; `hideLabel` giữ tên truy cập qua `ariaLabel`. Single-select có nhãn nổi `label` (mặc định lấy `placeholder`), nổi khi focus, mở dropdown hoặc có giá trị. Với `triggerLabel` tuỳ biến, truyền `label` để bật nhãn nổi. Trigger dùng chung `inputFieldClass` / `inputWrapFieldClass` từ `app-input.tsx`; giữ các cỡ `size` hiện có. `onSearch` hỗ trợ catalog server (tắt lọc cục bộ), `listFooter` chứa tải thêm; không ảnh hưởng dropdown cục bộ. Ring 2px hiện khi trigger focus hoặc dropdown mở, kể cả khi focus chuyển vào ô tìm kiếm trong dropdown. Nhãn trong suốt, viền mở khuyết qua `FloatingFieldOutline`; line-height và padding giữ đủ chỗ cho dấu tiếng Việt. |
| Chọn một trong vài lựa chọn | `AppRadioGroup` | `src/components/data-entry/app-radio-group.tsx` | |
| Ô tìm kiếm | `SearchInput` | `src/components/data-entry/search-input.tsx` | Nhãn nổi `label` (mặc định lấy `placeholder`); dùng `floatingLabelClass`, `inputFieldClass`, `inputWrapFieldClass` và `FloatingFieldOutline`. Viền khuyết, ring 2px, icon đầu; nhãn nổi khi focus / có chữ / autofill, không tô nền. Debounce mặc định 500ms, đồng bộ `value` ngoài, Enter và xoá nhanh giữ nguyên. |
| Ô nhập chữ trong form react-hook-form (nhãn nổi, icon đầu, nút hiện/ẩn mật khẩu) | `InputApp` (`name`, `control`, `label` bắt buộc, `icon`, `size` (`sm` 32px · `md` 36px mặc định, lấy từ `inputFieldClass` · `lg` 48px), `type`, `required`, `wrapperClassName`, `inputClassName`, `formatErrorMessage`) | `src/components/data-entry/app-input.tsx`. Nhãn nằm trong ô và nổi lên mép viền khi focus / có giá trị / autofill (CSS `peer`, không cần sự kiện `change`); không có `hideLabel`. Lỗi hiện dưới ô qua `FormControllerField` (`inputId` → id `${inputId}-error` cho `aria-describedby`). Màn đăng nhập dùng `InputApp`; `AppFloatingInput` chỉ còn ở `platform-login-form` |
| Chọn giao diện sáng, tối | `ToggleGroupTheme` | `src/components/data-entry/toggle-group-theme.tsx` | |
| Chọn khoảng ngày (từ ngày → đến ngày) cho thanh lọc | `AppDateRanges` | `src/components/data-entry/app-date-ranges.tsx` | Đối ngoại nói chuyện bằng chuỗi `YYYY-MM-DD` (không kèm giờ) — serialize qua `parseDateOnly`/`formatDateOnly` (`src/lib/date-only.ts`), quy về **nửa đêm giờ địa phương**, KHÔNG dùng `toISOString()` (ISO là UTC → lệch một ngày ở UTC+7). Bản nháp sống trong lúc popover mở: Apply mới commit, Cancel/Escape/chạm ngoài bỏ draft; Apply bị khoá khi start > end. Hỗ trợ khoảng một đầu (chỉ from hoặc chỉ to). Nút "xoá khoảng ngày" là button RIÊNG cạnh trigger — không lồng button trong button, không hover-only. Dựa trên `Calendar` (react-day-picker `mode="range"`) + `Popover`. |
| Ô văn bản nhiều dòng có nhãn nổi | `TextAreaApp` | `src/components/data-entry/text-area-app.tsx` | Dùng `floatingLabelClass`, `inputFieldClass`, `inputWrapFieldClass`, `FloatingFieldOutline`; ghi đè `h-auto` để giữ nhiều dòng. Nhãn nghỉ ở dòng đầu, nổi khi focus / có chữ. Giữ `rows`, `maxLength`, `showCounter`, mô tả và lỗi; `showResize` bật resize dọc. Nhãn mặc định lấy `placeholder`. |
| Ô nhập số / tiền / chuỗi số có nhãn nổi | `NumberInput` | `src/components/data-entry/number-input.tsx` | Dùng chung `floatingLabelClass`, `inputFieldClass`, `inputWrapFieldClass` và `FloatingFieldOutline`. `label` mặc định lấy `placeholder`; `hideLabel` giữ tên truy cập nhưng không vẽ nhãn. `isCurrency` lưu floatValue; mặc định lưu chuỗi và giữ số 0 đầu. Trường có giá trị `0` vẫn nổi nhãn, lỗi nối với input qua `aria-describedby`. |
| Ô ngày / ngày giờ có nhãn nổi | `InputDatePicker` (`label?`, `placeholder?`, `required?`, `invalid?`, `error?`, `isTime?`, `onSubmit`) | `src/components/data-entry/input-date-picker.tsx` | Dùng `InputGroup`, `floatingLabelClass` từ `app-input.tsx` và `FloatingFieldOutline`. Nút lịch ở đầu trái; nhãn nổi khi focus trong ô, mở lịch, có giá trị hoặc autofill. Form chuyển nhãn và dấu bắt buộc vào picker, giữ `FormControllerField` hiển thị lỗi và truyền `invalid`. `valueMode="iso"` mặc định trả ISO hoặc null như Eco-Farm; `valueMode="date"` giữ YYYY-MM-DD và chuỗi sai để form chặn lưu. `InputDatePickerField` nối React Hook Form với nhãn nổi và lỗi. Caller chọn mode theo contract API. |
| Viền khuyết cho nhãn nổi | `FloatingFieldOutline` | `src/components/data-entry/floating-field-outline.tsx` | Dùng bởi `InputApp`, `AppCommand`, `InputDatePicker`, `NumberInput`, `SearchInput`, `TextAreaApp`. Viền ba đoạn mở cạnh trên theo chiều rộng nhãn; không tô nền label. Focus ring sắc nét 2px màu `ring/30`, cùng khuôn date picker, mở khuyết theo nhãn; viền bám mép ngoài của khung, shadow nền giữ riêng. `notchClassName` đồng bộ focus / giá trị / autofill với nhãn; phần trang trí `aria-hidden`, không đổi ngữ nghĩa điều khiển. |

## State, dữ liệu, i18n

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Ranh giới state | ADR-001 | `docs/adr-001-state-boundary.md` | Server state: TanStack Query; UI toàn cục: Zustand; state của module: Zustand singleton + hook selector |
| Store module điều khiển sheet | `useUsersContext` (`modals`, `openModal`, `closeModal`) | `src/features/app/users/stores/users-store.ts` | Cờ `modals` dựng bằng `closedModals` / `onlyModal` (`src/store/modal-flags.ts`) |
| Mutation tạo bản ghi + làm mới danh sách | `useCreateUser` | `src/features/app/users/hooks/use-users-query.ts` | Mẫu hook mutation: sau khi tạo thành công thì invalidate khoá query của module (trong file có sẵn helper invalidate riêng) |
| Query một trang / cuộn vô hạn trên endpoint phân trang (envelope `TotalItem`) | `usePagedListQuery`, `usePagedInfiniteQuery`, `usePagedInfiniteList` | `src/lib/query/paged-query.ts` | Cache giữ envelope thô, `select` bóc vỏ → dùng chung key với `queryOptions` prefetch ở loader (mẫu `usersListQueryOptions`) |
| GET danh sách phân trang + kiểm envelope | `getPaged` | `src/lib/api/raw-api.ts` | Lỗi mạng mang khoá i18n `fallback`; `mapError` khi cần dịch theo mã lỗi BE |
| Tham số URL dùng chung cho list (trang, cỡ trang, từ khoá, sort) | `paginationParsers` | `src/lib/url-state/search-schemas.ts` | Dùng với `useSearchStates`; mẫu `users-filter-schema.ts` |
| Nhớ lựa chọn của người dùng (chế độ xem) | `usePersistentPreference`, `useViewMode` | `src/hooks/use-persistent-preference.ts`, `src/hooks/use-view-mode.ts` | Khoá theo người dùng + màn; storage hỏng thì giữ trong phiên. `useTablePrefs` (`src/hooks/table/use-table-prefs.ts`) cũng dùng cơ chế này, giữ API prefs/version/reconcile |
| Dữ liệu màn danh sách (paginated + infinite) | `useListDataAdapter`, `ListData<T>`, `InfiniteListViewProps` | `src/lib/query/list-data.ts` | Hook module gọi cả hai query rồi đưa vào adapter. Mẫu `src/features/app/users/hooks/use-users-list-data.ts` (desktop paginated, mobile infinite) |
| Hồ sơ người dùng | `useMe` | `src/features/auth/hooks/use-auth-query.ts` | |
| Mã role và cấp độ | `RoleCode`, `ROLES`, `ROLE_TIER`, `creatableRoles` | `src/config/roles.ts` | Dùng `code`, không dùng `name` để quyết định nghiệp vụ |
| Chuỗi giao diện | `m["key"]()` / `lookupMessage` từ `@/lib/i18n` | `messages/{locale}.json` theo `project.inlang/settings.json` | Cập nhật mọi locale trong danh sách đó; thêm/gỡ locale bằng `/an-i18n` |
| Lỗi service, message Zod | khoá i18n (`<module>.error.*`, `<module>.validation.*`) | `src/lib/i18n/resolve-error-message.ts` | Service ném khoá (mẫu `user-service.ts` `ERRORS`); schema ghi khoá (mẫu `user-form-schema.ts`) — `FormField`, `TextAreaApp`, `AppFloatingInput` tự dịch khi hiển thị. Nơi khác hiện `error.message` phải qua `resolveErrorMessage` |
| Đường dẫn trang | `APP_ROUTES`, `routeWithQuery` | `src/config/routes.ts` | Không viết tay `"/users"`; tham số cấp mobile dùng `stackHref` |

## Thông báo, form, khung trang

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Thông báo thành công, lỗi, đang xử lý | `notifySuccess`, `notifyError`, `notifyMutation`, `notifyErrorFromException` | `src/components/feedback/app-notify.tsx` | Dùng thay vì tự gọi `toast` |
| Ô form có nhãn và lỗi | `FormField`, `FormControllerField` | `src/components/data-entry/form-field.tsx` | Mẫu: `src/features/app/users/components/user-create-form.tsx`. `FormControllerField` bọc sẵn `Controller` + `FormField` cho ô tự vẽ (select, date picker…): `<FormControllerField name control label required>{({ field }) => <TeamSelect {...field} />}</FormControllerField>` — nhãn, dấu `*` và lỗi (đã dịch khoá i18n) giống mọi ô khác. Không tự ghép `Controller` + `FormField` |
| Khung nội dung trang, khối trang chủ | `AppContentShell`, `HomeSection` | `src/components/layout/app-content-shell.tsx`, `home-section.tsx` | `title` nhận ReactNode; `isDetailShell` cấp khung flex và container cho chi tiết hai cột |
| Huy hiệu chung | `BadgeApp` (export mặc định) | `src/components/data-display/app-badge.tsx` | Nhãn trạng thái theo nghiệp vụ dùng `BadgeStatus` |
| Cài đặt cột, mật độ, xuất bảng | `table/settings` | `src/components/table/settings/` | |
| Cấu hình cột một bảng (mặc định, đối chiếu prefs, ghim, ẩn, sort server) | `createTableSettingsKit`, `TABLE_PREFS_STORAGE_PREFIX` | `src/lib/table/table-settings-kit.ts` | Kit dùng chung cho bảng cần prefs theo người dùng; module mẫu Users không dùng (bảng tắt TableSettings) — đọc JSDoc trong file khi lắp |
| Callback kéo / ghim / ẩn cột ghi vào prefs | `useTableSettingsHandlers` | `src/hooks/table/use-table-settings-handlers.ts` | Truyền kit tạo từ `createTableSettingsKit` |

## Cấu trúc chuẩn một module

Mỗi module nghiệp vụ nằm ở `src/features/app/<tên>/` với các thư mục `components`, `hooks`, `lib`, `mocks`, `schemas`, `screens`, `services`, `stores`, `types` và `index.ts` (barrel). **Module mẫu để bắt chước: `src/features/app/users/`.** Đặt tên file theo bảng sau, đừng đặt tên khác:

| Thư mục | Quy ước tên | Ví dụ (users) |
|---------|-------------|---------------|
| `hooks/` | `<x>-keys.ts` (khoá query) | `user-keys.ts` |
| | `use-<x>-query.ts` (query, mutation, lookup) | `use-users-query.ts` |
| | `use-<x>-list-data.ts` (dữ liệu cho màn danh sách, gộp paginated + infinite) | `use-users-list-data.ts` |
| | `use-<x>-table.tsx` (cấu hình bảng) | `use-users-table.tsx` |
| `lib/` | `<x>-columns.tsx`, `<x>-format.ts`, `<x>-table-settings.ts` (khi bảng có prefs) | `user-columns.tsx`, `user-format.ts` |
| `mocks/` | `<x>-mock-service.ts` | `user-mock-service.ts` |
| `schemas/` | `<x>-form-schema.ts`, `<x>-filter-schema.ts` | `user-form-schema.ts`, `users-filter-schema.ts` |
| `services/` | `<x>-service.ts` + `index.ts` xuất `<x>Services` | `user-service.ts`; `index.ts` là **điểm duy nhất chọn mock hay API**, hook chỉ import từ đây |
| `stores/` | `<x>-store.ts` xuất `create<X>Store`, `<x>StoreInstance`, `use<X>Context`; `index.ts` | `users-store.ts` (`modals`, `openModal`, `closeModal`) |
| `types/` | `<x>.ts` (thực thể), `<x>-service.ts` (kiểu request) | `user.ts`, `user-service.ts` |

## Thành phần dùng chéo giữa các module

Khi cần dữ liệu hay giao diện của module khác, **import từ chỗ đã có**, đừng viết lại:

| Cần | Dùng | Đường dẫn |
|-----|------|-----------|
| Phiên đăng nhập, vai trò hiện tại | `useAuthSession` (`session.primaryRole`) | `@/features/auth` (barrel), nguồn `src/features/auth/providers/auth-session-provider.tsx` |
| Vai trò được phép chọn khi tạo user | `useCreatableRoles` | `src/features/app/users/hooks/use-creatable-roles.ts` |
| Huy hiệu vai trò | `RoleBadge` | `src/components/data-display/role-badge.tsx` |
| Khoá query của module khác | `userKeys` | `src/features/app/users/hooks/user-keys.ts` |
| Ngày, ô trống | `formatDate`, `formatDayDate`, `orDash`, `EM_DASH` | `src/lib/format.ts` |

Phụ thuộc hiện có (module nào import module nào), để tránh làm tình trạng rối hơn: `users` → `auth`; `dashboard` → `auth`. Đang không có vòng lặp phụ thuộc; khi thêm code mới, không tạo chiều phụ thuộc ngược (module dùng chung chỉ được phụ thuộc `auth`, đừng phụ thuộc module nghiệp vụ khác).

## Pattern theo module

| Cần | Mẫu |
|-----|-----|
| Màn danh sách | Screen chỉ điều phối; desktop và mobile tự giữ giao diện và logic bảng. Mẫu: `src/features/app/users/` |
| Sheet tạo/cập nhật theo store | `user-create-sheet.tsx` (`FormSheet` đọc cờ từ `useUsersContext`) + `user-create-form.tsx` (form có id); mount trong `GlobalOverlays`, không mount trong screen |

## Tiện ích dùng chung và tương thích

| Cần | Dùng | Đường dẫn | Mẫu / lưu ý |
|-----|------|-----------|-------------|
| Link nội bộ hoặc URL ngoài | `AppLink` | `src/components/navigation/app-link.tsx` | Nội bộ đi qua Router; `http(s)`, `mailto`, `tel` dùng anchor và loại props Router khỏi DOM; từ chối scheme khác |
| Tiêu đề tương tác | `AppTitleLink` | `src/components/general/app-title-link.tsx` | Có `href` dùng anchor thật; `onClick` dùng button. `isSpan` giữ ref/aria trên phần tử tương tác |
| Thẻ số liệu có điều hướng | `StatisticsCard` | `src/components/layout/statistics-card.tsx` | `href` và `linkLabel`; khi loading không điều hướng. Giữ `sparkline` cho caller hiện có |
| Nút và menu thao tác | `ButtonApp`, `ButtonBack`, `ButtonViewAll`, `SortDropdown`, `AppActionsMenuContent` | `src/components/general/` | Button nhận tên/dữ liệu Hugeicons và component Lucide cũ; nút icon có nhãn đọc màn hình. `ActionsButton` chặn sự kiện mở nhầm dòng bảng; nội dung menu nâng cả Positioner trên dialog |
| Tooltip có state ngoài | `AppTooltip` | `src/components/data-display/app-tooltip.tsx` | `open`, `onOpenChange`, nội dung ReactNode trực tiếp; tránh bọc nội dung block trong đoạn văn |
| Thông tin trong dòng danh sách | `AppListItem`, `Descriptions` | `src/components/data-display/` | Dòng có `avatar`, `supplementary` ngoài vùng chạm chính để đặt control; Descriptions hỗ trợ icon, `variant` và `divideColumns` |
| Dialog lồng nhau và form xác nhận | `AppDialogContent`, `StatusDialog`, `NoteConfirmDialog` | `src/components/feedback/` | Backdrop/nội dung dialog nằm trên sheet; CSS ứng dụng nâng Positioner của popup khi dialog mở, không sửa primitive UI. `confirmFormId` submit form ngoài footer; note có nhãn liên kết bằng id riêng |
| Đọc nhóm message / điền placeholder | `messageTree`, `formatMessage` | `src/lib/i18n/messages.ts` | Cache theo locale và prefix; giữ placeholder khi đọc cây, điền sau bằng `formatMessage`. Label giao diện phải khớp danh sách trong config template |
| Tham số request và lỗi nghiệp vụ | `compactQuery`, `readErrorResponseData`, `normalizeDomainError` | `src/lib/api/query-params.ts`, `app-error-body.ts`, `normalize-domain-error.ts` | Bỏ filter vắng nhưng giữ 0/false; đọc thân lỗi gốc và map mã lỗi do feature cung cấp. Không thay service barrel hay contract |
| Kiểm đường dẫn generic proxy | `isProxyPathAllowed` | `src/lib/api/proxy-path-policy.ts` | Chặn nhánh admin, segment dot hoặc encoded slash/backslash trước khi dựng URL upstream |
