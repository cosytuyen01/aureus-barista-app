# File Organization

Module-first. Cây `src/` chi tiết: `docs/codebase-summary.md`; ranh giới: `AGENTS.md` §4.

```
src/
  routes/        ← TanStack file routes (mỏng: search/head/loader → screen)
  features/<area>/<module>/   ← logic + UI của một nghiệp vụ
  components/    ← UI dùng chung theo nhóm (layout, feedback, data-display, data-entry, data-table…)
  hooks/ lib/ config/ store/ types/ layouts/
```

## Module chuẩn (mẫu `src/features/app/users/`)

| Thư mục | Vai trò |
|---|---|
| `screens/` | Màn ghép cuối; route chỉ import screen |
| `components/` | UI của module (list desktop / mobile, sheet, form) |
| `hooks/` | Query / mutation + `*-keys.ts` |
| `services/` | Contract + adapter; `index.ts` chọn mock/API |
| `server/` | `createServerFn` của module |
| `mocks/`, `schemas/`, `stores/`, `types/`, `lib/` | Mock, zod, Zustand module, type, helper |

## Import

Chỉ alias `@/`; trong cùng module dùng đường dẫn tương đối. Thứ tự: React → thư viện ngoài → `@/…` → tương đối.

```ts
import { useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useUsersTable } from "../hooks/use-users-table"
```

Feature được dùng **component** công khai của domain khác; UI dùng chung dưới `src/components` **không** import hook/state của feature.

## Đặt tên

kebab-case cho mọi file (`user-create-sheet.tsx`, `use-users-query.ts`). Route theo quy ước TanStack (`_app.users.tsx`). Tên nói rõ mục đích; giới hạn LOC: `.claude/rules/execution-policy.md`.

## Khi nào tạo module mới

Tạo khi có > 3 component liên quan, endpoint riêng, logic nghiệp vụ riêng, sẽ lớn độc lập. Còn lại thêm vào module hiện có. Trước khi tạo component dùng chung: tra `docs/design-patterns/reuse-catalog.md`.
