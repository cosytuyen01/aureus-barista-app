# Data Fetching

TanStack Query + `createServerFn`. Nguồn mock/API chọn **một chỗ**: barrel `services/index.ts` của module (`APP_USE_MOCK`). Hook chỉ import từ barrel.

## Luồng

```
route loader (prefetch) → screen → hook (useQuery…) → services/index.ts → server function → BE
```

Mẫu hoàn chỉnh: `src/features/app/users/`.

## Query key

Mỗi module một file `*-keys.ts`; paginated và infinite **tách nhánh** vì shape cache khác nhau, `root` phủ cả hai khi invalidate:

```ts
export const userKeys = {
  root: ["users"] as const,
  lists: () => [...userKeys.root, "list"] as const,
  listParams: (p: UserListParams) => [...userKeys.lists(), p] as const,
  infinite: (p: Omit<UserListParams, "pageNumber" | "pageSize">) =>
    [...userKeys.root, "infinite", p] as const,
}
```

Dự án có chia phạm vi dữ liệu (tenant) → qualify khoá phạm vi ngay sau `root`.

## Danh sách phân trang

- Desktop: `usePagedListQuery` — cache giữ envelope thô, `select` bóc `{ data, totalItem }`.
- Mobile cuộn vô hạn: `usePagedInfiniteQuery` (`src/lib/query/paged-query.ts`).
- Gộp hai chế độ cho màn: `useListDataAdapter` (`src/lib/query/list-data.ts`), mẫu `use-users-list-data.ts`.
- Loader prefetch dùng `queryOptions` **cùng key** với hook (`usersListQueryOptions`) để SSR trúng cache.

## Mutation

```ts
useMutation({
  mutationKey: [...userKeys.root, "create"],
  mutationFn: (payload) => userServices.create(payload),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.root }),
})
```

Trạng thái "đang lưu" ở nơi khác: `useIsMutating({ mutationKey })` (mẫu `usePendingUser`).

## Server function

```ts
export const listUsersFn = createServerFn({ method: "GET" })
  .validator(listUsersInput)            // zod kiểm input
  .handler(async ({ data }) => callBackend(/* path cố định */))
```

Kiểm envelope bằng `getPaged` / `assertPagedEnvelope` (`src/lib/api/raw-api.ts`); lỗi ném khoá i18n, hiển thị qua `resolveErrorMessage`.

## Lỗi

- Chặn cả màn khi **chưa có dữ liệu**: `ScreenQueryError`. Refetch nền hỏng thì giữ danh sách.
- Một widget hỏng không chặn widget khác: `QueryErrorState` theo từng query.
- 403 → `ScreenForbidden`.

## Không làm

- Không gọi service thật / mock trực tiếp từ hook hay component.
- Không tạo query key rời rạc không qua `*-keys.ts`.
- Không đổi key giữa loader và hook (prefetch trượt, màn tải lại).
