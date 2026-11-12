# Form Pattern

> **Áp dụng một phần**
> Ví dụ `investors` trỏ tới module đã bị xoá. Mẫu form đang chạy: `src/features/app/users/components/user-create-form.tsx` (react-hook-form + zodResolver, form tự gọi mutation và tự đóng modal) + `user-create-sheet.tsx` (wrapper `FormSheet`).
> Primitive hiện có: `InputApp`, `TextAreaApp`, `SectionStack`, `StatusSwitch`, `AppDialog`. `AdminSheet` **không tồn tại** — sheet primitive hiện nay là `FormSheet` (`src/components/feedback/form-sheet.tsx`); mục 10-11 mô tả hệ filter sheet của repo cũ (`AdminFilters`, các FormSelect variant) — template hiện lọc trên URL (`useSearchStates`) + `SearchInput`, xem module mẫu `users`.


## Mục lục

1. [Form/Sheet Separation — 2-File Pattern](#1-formsheet-separation--2-file-pattern)
2. [React Hook Form + Zod Pattern](#2-react-hook-form--zod-pattern)
3. [Section Layout Primitives](#3-section-layout-primitives)
4. [Save Button — Luôn Enabled](#4-save-button--luôn-enabled)
5. [Specialized Select Components](#5-specialized-select-components)
6. [isActive Field — Dùng StatusSwitch](#6-isactive-field--dùng-statusswitch)
7. [Lookup Cascade Pattern (Province → Ward)](#7-lookup-cascade-pattern-province--ward)
8. [Form Container — Dialog vs Sheet](#8-form-container--dialog-vs-sheet)
9. [Sheet Component Pattern — Self-Contained (No Props)](#9-sheet-component-pattern--self-contained-no-props)
10. [Filter Form Pattern](#10-filter-form-pattern)
11. [Filter Form — No Sheet Variant (inline)](#11-filter-form--no-sheet-variant-inline)
12. [Form Complexity Threshold](#12-form-complexity-threshold)
13. [`usePendingX` Integration trong Sheet](#13-usependingx-integration-trong-sheet)
14. [Shared Filter Helpers — `shared/*-filters.ts`](#14-shared-filter-helpers--shared-filters-ts)
15. [File Checklist](#15-file-checklist)

---

## 1. Form/Sheet Separation — 2-File Pattern

Each entity form lives in 2 files:

```
components/<entity>-create-form.tsx   ← pure form logic + layout
components/<entity>-create-sheet.tsx ← sheet wrapper, open/mode from store
```

(Tên file theo hành động: `user-create-form.tsx` cho tạo; module có cập nhật thì `*-update-form.tsx`.)

**`<Entity>CreateForm`** chứa:
- `react-hook-form` setup với `zodResolver`
- Default values từ store (`editEntityData`)
- Mutation calls (`useCreate<Entity>`, `useUpdate<Entity>`)
- Layout: `SectionStack` → `Section` / `SectionSplit` → `SectionGrid`
- Render-prop `children(isDirty)` cho footer state

**`<Entity>CreateSheet`** chứa:
- `FormSheet` wrapper
- Đọc `open`/`isEdit` từ store context
- Mount/unmount form khi sheet open
- Footer với cancel + save (disabled khi `!isDirty`)

### Form complexity threshold — khi nào tách folder

Khi form phức tạp (>6 sections, >300 LOC), tách các section ra folder con để giữ form root dễ đọc:

| Threshold | Implementation | Ví dụ |
|-----------|----------------|-------|
| **1 file** (`<entity>-create-form.tsx`) | ≤ 6 sections, ≤ 300 LOC | `user-create-form.tsx` |
| **Folder** (`components/<entity>-update-form/`) | > 6 sections, > 300 LOC | `components/<entity>-update-form/` chứa `contact-sections.tsx`, `profile-section.tsx`, `settings-section.tsx`, `helpers/`, `index.tsx` |

**Khi tách folder**:
- `index.tsx` re-export default form component (giữ backward-compatible import path)
- Mỗi section file export 1 component nhận `control` từ root form
- Folder `helpers/` chứa utility functions (lookup transformation, dependent reset)

Khi viết module mới, estimate số field + section ngay từ đầu; nếu > 6 sections → tách folder.

## 2. React Hook Form + Zod Pattern

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const form = useForm<EntitySchema>({
  resolver: zodResolver(entitySchema) as any, // cast vì resolver type chưa hoàn hảo
  defaultValues: { ... },
});
```

**Schema rules:**
- `z.coerce.number().optional()` cho ID fields (input string → API number)
- `.optional().or(z.literal(""))` cho optional string fields (chấp nhận cả `undefined` và `""`)
- `z.enum([...])` cho union type fields
- `isActive` chỉ có trong form khi `isEdit === true`

**onSubmit pattern — có notification:**

```typescript
import notify from "@/components/feedback/app-notify";

async function onSubmit(data: EntitySchema) {
  if (isEdit && editEntityData) {
    updateMutation.mutate(
      { id: editEntityData.id, payload: { ...data } },
      {
        onSuccess: () => {
          notify.success({ title: m["<entity>.toastUpdateSuccess"]() });
          closeModal("EDIT");
        },
        onError: () => {
          notify.error({ title: m["<entity>.toastUpdateError"]() });
        },
      },
    );
  } else {
    createMutation.mutate(
      { ...data },
      {
        onSuccess: () => {
          notify.success({ title: m["<entity>.toastCreateSuccess"]() });
          closeModal("CREATE");
        },
        onError: () => {
          notify.error({ title: m["<entity>.toastCreateError"]() });
        },
      },
    );
  }
}
```

**Rules:**
- `notify.success({ title })` / `notify.error({ title })` — từ `@/components/feedback/app-notify` (export mặc định `notify`); lỗi mutation dài hơn thì dùng `notifyMutation` để bọc mutation
- Thông báo thành công gọi **TRƯỚC** `closeModal` để toast hiển thị đúng
- Error notification không cần closeModal (user cần thấy lỗi)
- Tham khảo: `src/components/feedback/app-notify.tsx`, mẫu chạy `user-create-form.tsx` (`onSubmit` dùng `mutateAsync` + `notify.success`)

## 3. Section Layout Primitives

```
SectionStack
  └── Section (tone, title, meta)
        └── SectionGrid (cols=1|2|3|4)
              └── InputApp / Controller / Field

  └── SectionSplit (mainWidth/asideWidth)
        ├── main:   Section → SectionGrid
        └── aside:  Section → content (checkbox, status...)
```

**Tone values:** `primary`, `info`, `violet`, `success`, `warning`, `danger`, `neutral`

**SectionSplit modes:**
- `asideWidth="340px"` → main co giãn, aside cố định (contact form)
- `mainWidth="340px"` → main cố định, aside co giãn (main narrow, aside wide)

## 4. Save Button — Luôn Enabled

Save button **không có `disabled`** — `isPending` từ mutation tự disable khi đang submit:

```tsx
// FormSheet — footer built-in, nút Lưu submit form qua formId
<FormSheet
  open={isOpen}
  onClose={closeModal}
  isSaving={isSaving}
  formId={FORM_ID}
  saveLabel={m["common.save"]()}
  title={m["<entity>.title"]()}
>
  <EntityForm />
</FormSheet>
```

**Lý do:** `isDirty` render-prop bị remove vì:
- Form submit chỉ xảy ra khi user click Save (không tự động submit)
- `isPending` từ mutation disable button trong lúc submitting
- Validation errors hiển thị inline, không cần `isDirty` để prevent submit

## 5. Specialized Select Components

Luôn ưu tiên dùng **specialized select component** có sẵn thay vì tự ghép select:

| Field dạng | Component | Ghi chú |
|-------|-----------|------|
| Enum ít lựa chọn, hiện thị dạng thẻ | `AppRadioGroup` (`src/components/data-entry/app-radio-group.tsx`) | Mẫu: chọn vai trò trong `user-create-form.tsx` |
| Chọn có tìm kiếm / danh sách dài | `AppCommand` (`src/components/data-entry/app-command.tsx`) | Option có `group` thì vẽ thành nhóm |

```tsx
// Chọn vai trò — mẫu chạy trong user-create-form.tsx
<Controller
  name="role"
  control={form.control}
  render={({ field }) => (
    <Field>
      <FieldLabel>{m["users.form.role"]()}</FieldLabel>
      <AppRadioGroup
        variant="card"
        value={field.value}
        onValueChange={field.onChange}
        options={options} // từ useCreatableRoles()
      />
    </Field>
  )}
/>
```

## 6. isActive Field — Dùng StatusSwitch

Khi form có field `isActive` (boolean toggle), dùng `StatusSwitch` thay vì `Checkbox`:

```tsx
import { StatusSwitch } from "@/components/data-entry/status-switch";

// Trong form, dùng Controller bao StatusSwitch
<Controller
  name="isActive"
  control={form.control}
  render={({ field }) => (
    <StatusSwitch
      showLabel
      checked={field.value}
      onCheckedChange={field.onChange}
      className="mt-auto mb-1"
    />
  )}
/>
```

**Pattern:**
- `isActive` chỉ có trong form khi `isEdit === true`
- Dùng `StatusSwitch` với `showLabel` để hiển thị text "Hoạt động"/"Ngưng hoạt động"
- Map `activeColor` theo ngữ cảnh: `emerald` (mặc định), `blue`, `brand`

**Tham khảo:** component `StatusSwitch` tại `src/components/data-entry/status-switch.tsx` (chưa có module mẫu dùng — đọc JSDoc khi lắp)

## 7. Lookup Cascade Pattern (Province → Ward)

Lookup cascade (chọn cha rồi mới chọn con) **luôn** dựng bằng cặp select từ `AppCommand`, select con disabled khi chưa chọn cha:

```typescript
// Province thay đổi → load wards cho province đó
const { loadWards } = useEntityLookups();

// ParentSelect (cha) với cascade — dựng từ AppCommand
<Controller
  name="provinceId"
  control={form.control}
  render={({ field }) => (
    <Field>
      <FieldLabel>{m["<entity>.provinceId"]()}</FieldLabel>
      <ParentSelect
        {...field}
        value={field.value ?? undefined}
        onChange={(v) => {
          field.onChange(v);
          loadWards(v ?? null);   // trigger ward reload
        }}
        options={provinceOptions}
        isLoading={lookupsLoading}
        disabled={lookupsLoading}
      />
    </Field>
  )}
/>

// Ward disabled khi chưa chọn province
<Controller
  name="wardId"
  control={form.control}
  render={({ field }) => (
    <Field>
      <FieldLabel>{m["<entity>.wardId"]()}</FieldLabel>
      <ChildSelect
        {...field}
        value={field.value ?? undefined}
        options={wardOptions}
        disabled={!form.watch("provinceId") || lookupsLoading}
      />
    </Field>
  )}
/>
```

## 8. Form Container — Dialog vs Sheet

### Decision Matrix

| Container | Dùng khi | Pattern |
|-----------|----------|---------|
| **`AppDialog`** | Forms ít field (≤5) | Modal centered, `size="md"` |
| **`FormSheet`** | Forms nhiều field (>5) | Side sheet (`variant` `contained`/`wide`/`full`), footer sẵn |

### AppDialog — Simple Forms (≤8 fields)

Dùng `AppDialog` cho form ít field — layout đơn giản:

```tsx
// <entity>-update-sheet.tsx
<AppDialog
  open={open}
  onOpenChange={(v) => { if (!v) handleClose(); }}
  title={isEdit ? m["<entity>.editSheetTitle"]() : m["<entity>.createSheetTitle"]()}
  size="md"
  footer={
    <>
      <ButtonApp type="button" variant="outline" onClick={handleClose}>
        {m["common.cancel"]()}
      </ButtonApp>
      <ButtonApp type="submit" form={FORM_ID} loading={isLoading}>
        {m["common.save"]()}
      </ButtonApp>
    </>
  }
>
  <EntityForm defaultValues={editingEntity} onSubmit={handleSubmit} isLoading={isLoading} />
</AppDialog>
```

### FormSheet — Complex Forms (>8 fields)

Dùng `FormSheet` cho form nhiều field — cần Section layout:

```tsx
// <entity>-update-sheet.tsx
<FormSheet
  open={open}
  onClose={() => { if (!isSaving) closeModal(); }}
  title={isEdit ? m["<entity>.editSheetTitle"]() : m["<entity>.createSheetTitle"]()}
  isSaving={isSaving}
  formId={FORM_ID}
  variant="wide"
>
  <EntityUpdateForm />
</FormSheet>
```

### Save Button — Luôn Enabled

Save button **không có `disabled`** — `isPending` từ mutation tự disable khi đang submit:

```tsx
// FormSheet — Save luôn enabled, `isSaving` khoá đóng + loading nút Lưu
<FormSheet open={isOpen} onClose={closeModal} isSaving={isSaving} formId={FORM_ID}>
  <EntityForm />
</FormSheet>

// Dialog — tương tự
<ButtonApp type="submit" form={FORM_ID} loading={isLoading}>
  {m["common.save"]()}
</ButtonApp>
```

**Lý do:** Form submit chỉ xảy ra khi user click Save. `isPending` disable button khi đang submitting. Validation errors hiển thị inline.

### Form — No isDirty Render-Prop

Form **không truyền `isDirty` qua children render-prop**:

```tsx
// ❌ Sai — form truyền children(isDirty)
// Form nhận children và gọi children(isDirty)
const EntityUpdateForm = ({ children }) => {
  // ...
  return (
    <>
      <form>...</form>
      {children(isDirty)}  // KHÔNG làm vậy
    </>
  );
};

// ✅ Đúng — footer nằm trong sheet, form chỉ nhận children là ReactNode
const EntityUpdateForm = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <form>...</form>
      {children}
    </>
  );
};
```

## 9. Sheet Component Pattern — Self-Contained (No Props)

Sheet **không nhận props** — đọc tất cả từ store context. Mount/unmount từ screen.

```typescript
// components/user-create-sheet.tsx — mẫu chạy của module users
const UserCreateSheetBase = ({ onCreated }: UserCreateSheetProps) => {
  const modals = useUsersContext((s) => s.modals);
  const closeModal = useUsersContext((s) => s.closeModal);
  const { isCreating } = usePendingUser();

  const isOpen = Boolean(modals.CREATE);

  return (
    <FormSheet
      open={isOpen}
      onClose={closeModal}
      isSaving={isCreating}
      formId={USER_CREATE_FORM_ID}
      saveLabel={m["common.save"]()}
      title={m["users.form.title"]()}
      description={m["users.form.description"]()}
      variant="wide"
    >
      <UserCreateForm onCreated={onCreated} />
    </FormSheet>
  );
};

export const UserCreateSheet = memo(UserCreateSheetBase);
```

**Quy tắc:**
- KHÔNG nhận props điều khiển — tự derive `open` từ store (`useXxxContext`)
- Mount từ screen: `<UserCreateSheet onCreated={...} />` đặt cạnh nhánh desktop/mobile
- Save button luôn enabled — `isSaving` (từ `usePendingUser`) khoá đóng sheet khi đang lưu
- Form tự chứa mutation; sheet chỉ bọc (`formId` trỏ tới `<form id>` trong form)

## 10. Filter Form Pattern

Filter form dùng trong `AdminFilterSheet` — tự tạo `useForm` bên trong, đọc context từ `useAdminFiltersContext()`.

### Filter Form Schema

Filter form schema là **subtype của filter URL schema** — các field đều optional/nullable.

```typescript
// schemas/<entity>-form-schema.ts
export const <entity>FilterSchema = z.object({
  organizationId: z.coerce.number().optional(),
  isActive: z.boolean().optional(),
  staffStatusId: z.coerce.number().optional(),
  positionId: z.coerce.number().optional(),
  managerId: z.coerce.number().optional(),
  departmentId: z.coerce.number().optional(),
});

export type <Entity>FilterSchema = z.infer<typeof <entity>FilterSchema>;
```

### Filter Form Component

```typescript
// components/<entity>-filter-form.tsx
export const <ENTITY>_FILTER_FORM_ID = "<entity>_filter_form";

interface Props {
  defaultValues?: Partial<<Entity>FilterSchema>;
}

const <Entity>FilterForm = ({ defaultValues = {} }: Props) => {
  const { formId, setOpen, onApply } = useAdminFiltersContext();

  const form = useForm<<Entity>FilterSchema>({
    resolver: zodResolver(<entity>FilterSchema) as any,
    defaultValues,
  });

  const { control, handleSubmit } = form;

  const onSubmit = (values: <Entity>FilterSchema) => {
    onApply(values as Record<string, unknown>);
    setOpen(false);
  };

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-4">
        {/* Specialized FormSelect — đã có label internal */}
        <OrganizationInternalFormSelect
          name="organizationId"
          control={control as never}
          label={m["<entity>.organizationId"]()}
        />
        <EmployeeStatusFormSelect
          name="staffStatusId"
          control={control as never}
          label={m["<entity>.status"]()}
        />
        <DepartmentsFormSelect
          name="departmentId"
          control={control as never}
          label={m["<entity>.departmentId"]()}
        />
        <SelectActiveFormSelect
          name="isActive"
          control={control as never}
        />
      </div>
    </form>
  );
};

export default <Entity>FilterForm;
```

### Specialized Filter Select Components

Dùng **FormSelect variants** cho filter form — chúng đã có label internal và layout phù hợp cho sheet:

| Field | Component | Notes |
|-------|-----------|-------|
| Organization | `OrganizationInternalFormSelect` | Internal organization lookup |
| Status | `EmployeeStatusFormSelect` | Staff status enum |
| Department | `DepartmentsFormSelect` | Department lookup |
| Position | `UserTitleFormSelect` | Job title/position lookup |
| Manager | `EmployeeFormSelect` | Employee lookup |
| isActive | `SelectActiveFormSelect` | Boolean select |

**Quy tắc:**

| Sai | Phải | Lý do |
|-----|-------|--------|
| Wrap specialized select bằng `AdminFilterField` | Specialized select đã có label internal | Không duplicate label |
| Filter form nhận `form` prop từ parent | Tự tạo `useForm`, đọc context | Self-contained |
| Dùng generic `ComboBoxApp` | Dùng specialized FormSelect | Consistent, label/callback handled |
| Import từ `components/app/*` trong module | Import từ module's own `components/` | Tránh cross-module import khi có specialized variant |

### Screen Integration

```typescript
// screens/<entity>-list-screen.tsx

// Filter apply — gọi setFiltersParams, reset pageNumber
const handleApplyFilters = useCallback(
  (values: Record<string, unknown>) => {
    setFiltersParams({ ...values, pageNumber: 1 });
  },
  [setFiltersParams],
);

// activeFilterCount — đếm các filter đang active
const activeFilterCount = useMemo(() => {
  let count = 0;
  if (organizationId !== undefined) count++;
  if (staffStatusId !== undefined) count++;
  if (positionId !== undefined) count++;
  if (managerId !== undefined) count++;
  if (departmentId !== undefined) count++;
  if (isActive !== undefined) count++;
  return count;
}, [organizationId, staffStatusId, positionId, managerId, departmentId, isActive]);

// Toolbar
<AppToolBarFilters>
  <InputSearch defaultValue={keyword} onSubmit={(v) => setFiltersParams({ searchKeyword: v })} />
  <AdminFilters
    formId={<ENTITY>_FILTER_FORM_ID}
    activeCount={activeFilterCount}
    onApply={handleApplyFilters}
  >
    <AdminFilterSheet>
      <EntityFilterForm
        defaultValues={{
          organizationId,
          staffStatusId,
          positionId,
          managerId,
          departmentId,
          isActive,
        }}
      />
    </AdminFilterSheet>
    <AdminFilterSheetTrigger activeCount={activeFilterCount} />
  </AdminFilters>
</AppToolBarFilters>
```

---

## 11. Filter Form — No Sheet Variant (inline)

Khi filter quá đơn giản (1 filter duy nhất, vd: chỉ `isActive`), không cần mở filter sheet — render filter inline trong `AppToolBarFilters` qua specialized select:

```typescript
// screens/<entity>-list-screen.tsx
<AppToolBarFilters>
  <SearchInput
    defaultValue={searchKeyword}
    onSubmit={(v) => setFiltersParams({ searchKeyword: v })}
  />
  {/* Filter inline — không cần AdminFilters compound */}
  <SelectActive
    value={isActive}
    onChange={(v) => setFiltersParams({ isActive: v, pageNumber: 1 })}
  />
</AppToolBarFilters>
```

**Quy tắc khi nào dùng "no sheet"**:
- Filter có ≤ 2 fields, đơn giản (boolean select, single enum)
- Không cần form validation
- Không cần defaultValues → user đổi trực tiếp trên toolbar

Hiện trạng: variant này theo repo cũ; template hiện filter trên URL qua `useSearchStates` (mẫu `users-filter-schema.ts` + `users-list-screen.tsx`). Khi thêm filter mới > 2 fields → cân nhắc giữ trên URL thay vì sheet.

---

## 13. `usePendingX` Integration trong Sheet

Sheet **phải** consume `usePendingX()` để:
1. Disable close button khi saving
2. Disable cancel button
3. Loading state cho save button (qua `mutation.isPending`)

```typescript
// components/user-create-sheet.tsx — mẫu chạy
const { isCreating } = usePendingUser();

return (
  <FormSheet
    open={isOpen}
    onClose={closeModal}
    // ← Quan trọng: FormSheet tự chặn đóng (bấm ngoài, Esc, nút) khi isSaving
    isSaving={isCreating}
    formId={USER_CREATE_FORM_ID}
    saveLabel={m["common.save"]()}
    title={m["<entity>.title"]()}
  >
    <UserCreateForm />
  </FormSheet>
);
```

**Hiện trạng**: `users` có `usePendingUser` (`{ isCreating }`) — module mới tạo `usePending<X>` tương ứng theo cùng hình dạng.

Xem [module-pattern.md §8](./module-pattern.md) để biết `usePendingX` implementation (dùng `useIsMutating({ mutationKey: moduleKeys.create() })`).

---

## 14. Shared Filter Helpers — `shared/*-filters.ts`

Khi filter có enum domain-specific cần convert từ string UI value sang API shape, tách conversion logic ra `shared/<entity>-filters.ts`:

```typescript
// <module>/shared/<entity>-filters.ts
export const ALL_ENTITY_TYPE = "all" as const;
export type EntityTypeFilterValue =
  | typeof ALL_ENTITY_TYPE
  | "typeA"
  | "typeB"
  | "typeC";

export function isEntityTypeFilterValue(
  v: string | null,
): v is EntityTypeFilterValue {
  return (
    v === ALL_ENTITY_TYPE ||
    v === "typeA" ||
    v === "typeB" ||
    v === "typeC"
  );
}

export function entityTypeFilterToApi(
  v: EntityTypeFilterValue,
): string | null {
  if (v === ALL_ENTITY_TYPE) return null;
  return v;
}

export const ALL_PARENT = "all" as const;
export function parentFilterToApi(v: string | null): number | null {
  if (!v || v === ALL_PARENT) return null;
  return Number(v);
}
```

**Khi nào cần**:
- Filter value là enum string nhưng API cần shape khác (string vs number vs null)
- Có `ALL_*` sentinel cho "no filter"
- Nhiều filter cùng pattern → gom vào 1 file

**Pattern áp dụng**:
- Filter form dùng specialized select nhận string UI value
- On submit → gọi `xxxFilterToApi(uiValue)` → trả về shape API
- Tránh hard-code mapping inline trong filter form / onApply handler

### Filter Form vs Update Form

| Aspect | Filter Form | Update Form |
|--------|-------------|-------------|
| Location | `AdminFilterSheet` (repo cũ) | `FormSheet` (side sheet) |
| `useForm` ownership | Local (trong component) | Local (trong form component) |
| Context | `useAdminFiltersContext` | `use<Entity>Context` |
| Field types | Tất cả optional | Required + optional |
| Submit action | `onApply` + close sheet | Mutation + toast + close |
| Schema | Subset của entity schema | Full entity schema |

## File Checklist

```
schemas/<entity>-form-schema.ts     ← zod schema + type
components/<entity>-create-form.tsx ← form logic + layout (export + FORM_ID const)
components/<entity>-create-sheet.tsx ← sheet wrapper `FormSheet` (mẫu user-create-sheet.tsx)
components/<entity>-select.tsx      ← specialized select cho lookup/enum (nếu có)
shared/<entity>-filters.ts          ← filter conversion helpers (nếu filter có enum domain-specific)
```

**Khi form > 6 sections**, tách folder:

```
components/<entity>-update-form/
├── index.tsx                        ← re-export default form component
├── address-sections.tsx
├── identity-bank-section.tsx
├── profile-section.tsx
├── personal-info-section.tsx
├── work-info-section.tsx
└── helpers/                         ← utility functions
```
