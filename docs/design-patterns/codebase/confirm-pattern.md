# Confirm Pattern

## 1. Tổng quan

Confirm flow được xử lý hoàn toàn bởi `ActionsButton` component (`src/components/general/actions-button.tsx`, export mặc định) — **không cần file dialog riêng**.

```
Table Hook                          ActionsButton
    │                                      │
    │  items[] với preset + onClick        │
    ├─────────────────────────────────────►│
    │                                      │
    │                    PRESET_CONFIG[preset].needsConfirm = true
    │                         ├─► StatusDialog (internal)
    │                         │
    │                         └─► onClick() → mutation
```

**Store chỉ cần cho Sheet (CREATE/EDIT) — không cần confirm dialog keys.**

## 2. ActionsButton — Confirm Flow

`ActionsButton` nhận `items[]` với `preset` + `onClick`. Confirm dialog là internal state (`StatusDialog`, hoặc `NoteConfirmDialog` khi `needsNote`).

```typescript
// Table hook — renderRowActions
const items: ActionItem[] = [
  { preset: "EDIT", onClick: () => openEditModal(entity) },
  {
    preset: isActive ? "DEACTIVATE" : "REACTIVATE",
    onClick: () => {
      if (isActive) setStatus.mutate({ id: entity.id, params: { action: "deactivate" } });
      else setStatus.mutate({ id: entity.id, params: { action: "activate" } });
    },
  },
  {
    preset: isLocked ? "UNLOCK" : "LOCK",
    onClick: () => {
      if (isLocked) setSecurity.mutate({ id: entity.id, params: { action: "unlock" } });
      else setSecurity.mutate({ id: entity.id, params: { action: "lock", reason: undefined, durationMinutes: null } });
    },
  },
  { preset: "RESET_PASSWORD", onClick: () => openModal("RESET_PASSWORD", entity.id) },
  { preset: "DELETE", onClick: () => deleteAccount.mutate(entity.id) },
];

return (
  <ActionsButton
    items={items}
    name="Tài khoản"
    entityData={{ id: entity.id, name: entity.username }}
    isLoading={setStatus.isPending || setSecurity.isPending || deleteAccount.isPending}
  />
);
```

**ActionItem props:**

| Prop | Type | Mô tả |
|------|------|-------|
| `preset` | `ActionPreset` | EDIT, DELETE, LOCK, UNLOCK, DEACTIVATE, REACTIVATE, RESET_PASSWORD, … |
| `onClick` | `(note?: string) => void` | Mutation handler — gọi mutation hook |
| `enabled` | `boolean` | `false` → Ẩn item khỏi UI (ví dụ: `enabled: isActive` cho DEACTIVATE) |
| `disabled` | `boolean` | `true` → Render nhưng xám + không click được, kèm `disabledReason` trong tooltip |
| `confirm` | `ActionConfirm?` | Override confirm text của item nếu cần (`title`, `description`, `confirmText`, `cancelText`) |

**PRESET_CONFIG — giá trị hiện tại trong `src/config/actions-button.ts`:**

| Preset | needsConfirm | Destructive |
|--------|-------------|------------|
| DELETE | ✅ | ✅ |
| LOCK | ✅ | ❌ |
| UNLOCK | ✅ | ❌ |
| DEACTIVATE | ❌ | ❌ |
| REACTIVATE | ❌ | ❌ |
| APPROVE | ✅ | ❌ |
| CANCEL | ✅ | ❌ |
| EDIT | ❌ | — |
| RESET_PASSWORD | ❌ | — |

> Cờ `needsConfirm` / `destructive` đọc từ `PRESET_CONFIG` — muốn đổi hành vi xác nhận của một preset, sửa tại `src/config/actions-button.ts`.

## 3. Store — Chỉ Sheet Modals

Store chỉ cần keys cho CREATE/EDIT sheet. Confirm flow không cần store.

```typescript
// stores/{module}-store.ts — hình dạng chuẩn theo module mẫu users
type ModalKey = "CREATE" | "EDIT" | "RESET_PASSWORD";

export interface ModuleState {
  modals: Record<ModalKey, boolean | null>;

  openModal: (key: ModalKey) => void;
  closeModal: () => void;
}
```

**Không cần:**
- Quyền từng bản ghi truyền riêng — `ActionsButton` nhận `entityData` qua props
- DELETE/DEACTIVE/REACTIVE/LOCK/UNLOCK modal keys
- Confirm dialog components

## 4. Screen Composition

Screen chỉ mount Sheet. Confirm dialog nằm trong `ActionsButton`.

```tsx
// screens/{module}-list-screen.tsx — khung theo module mẫu users
export function ModuleListScreen() {
  // ...

  return (
    <>
      {/* Sheet — tự derive open từ store qua useXxxContext */}
      <ModuleCreateSheet />

      <AppContentShell title={d.title} isTableShell>
        <DataTable table={table} />
      </AppContentShell>

      {/* KHÔNG còn dialog xác nhận riêng cho confirm actions */}
    </>
  );
}
```

## 5. i18n Keys

Chuỗi xác nhận KHÔNG nằm trong dictionary — dùng chung từ `src/config/actions-button.ts`:

- `I18N` — nhãn action (vd `actionDelete: "Xóa"`, `noteLabel: "Lý do"`).
- `CONFIRM_TEMPLATES` — template theo `ConfirmKey` (`lock`, `unlock`, `delete`, `deactivate`, `reactivate`), placeholder `{name}` và `{entityName}` được `fillTemplate` điền từ props `name` / `entityData`.

```typescript
// src/config/actions-button.ts (trích)
delete: {
  title: "Xóa {name} {entityName}?",
  description: "Bạn có chắc chắn muốn xóa {name} {entityName}? Hành động này không thể hoàn tác.",
  confirmText: "Xóa",
},
```

Cần văn khác cho một hành động cụ thể → truyền `confirm?: ActionConfirm` vào item, đừng sửa template dùng chung.

## 6. Khi nào dùng Confirm Pattern

Confirm actions đồng bộ với API endpoint của module.

**Ví dụ minh hoạ mapping action → endpoint (endpoint thật của từng module theo contract riêng trong `docs/api/`):**

| Action | ActionsButton Preset | API Endpoint | HTTP Method |
|--------|---------------------|--------------|-------------|
| Xóa user | `DELETE` | `/module/{id}` | DELETE |
| Khóa user | `LOCK` | `/module/{id}/security` | PUT |
| Mở khóa | `UNLOCK` | `/module/{id}/security` | PUT |
| Vô hiệu hóa | `DEACTIVATE` | `/module/{id}/status` | PUT |
| Kích hoạt lại | `REACTIVATE` | `/module/{id}/status` | PUT |
| Reset mật khẩu | `RESET_PASSWORD` | `/module/{id}/reset-password` | POST |
| Sửa user | `EDIT` | — | Sheet (PUT) |

**Confirm chỉ cho các action có HTTP method DELETE/PUT/POST — tức là các thao tác thay đổi state phía server.** Preset nào thật sự hỏi xác nhận do `needsConfirm` trong `PRESET_CONFIG` quyết:

| Action | Dùng Confirm (theo config hiện tại) | Lý do |
|--------|-------------|-------|
| DELETE | ✅ | Irreversible, API DELETE |
| LOCK/UNLOCK | ✅ | API PUT `/security`, state change |
| APPROVE/CANCEL | ✅ | State change có hệ quả |
| DEACTIVATE/REACTIVATE | ❌ | Config hiện không bắt confirm |
| RESET_PASSWORD | ❌ | Direct action, no confirm cần thiết |
| EDIT | ❌ | Sheet form, không phải action-button |
