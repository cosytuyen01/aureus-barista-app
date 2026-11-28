# Component Patterns

Component architecture for TanStack Start + React 19 + Tailwind v4 + shadcn (`base-mira`, Base UI).

---

## Function Declaration (PREFERRED)

Regular named function with separate type alias:

```typescript
import { cn } from "@/lib/utils";

type MyComponentProps = {
  title: string;
  isActive?: boolean;
  className?: string;
  onAction?: () => void;
};

export function MyComponent({ title, isActive, className, onAction }: MyComponentProps) {
  return (
    <div className={cn("rounded-md border bg-white p-6", className)}>
      <h3 className="text-sm font-semibold">{title}</h3>
    </div>
  );
}
```

**NOT:** `React.FC<Props>` — only 3 of 61 files use it. Regular functions are the project standard.

---

## Chạy ở đâu

Không có Server Component và không dùng `"use client"`: mọi component là React thường, được render SSR rồi hydrate. Code chỉ chạy server nằm ở `createServerFn` hoặc file `*.server.ts` (có import protection). Thư viện chỉ chạy trình duyệt (bản đồ, devtools) bọc bằng `clientOnly` (`src/lib/client-only.tsx`).

---

## Component Structure

```typescript
// 1. Imports
import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import notify from "@/components/feedback/app-notify";

// 2. Types
type Props = {
  id: string;
  onSaved?: () => void;
};

// 3. Component
export function EditPanel({ id, onSaved }: Props) {
  // hooks
  const [value, setValue] = useState("");

  // handlers
  const handleSave = useCallback(() => {
    notify.success("Saved");
    onSaved?.();
  }, [onSaved]);

  // render
  return (
    <div className="space-y-4">
      <input value={value} onChange={(e) => setValue(e.target.value)} />
      <Button onClick={handleSave}>Save</Button>
    </div>
  );
}
```

---

## Conditional Classes with cn()

```typescript
import { cn } from "@/lib/utils";

// Merge base + conditional
<div className={cn(
  "rounded-md border p-4",
  isActive && "border-green-500 bg-green-50",
  isDisabled && "opacity-50 cursor-not-allowed",
  className,
)} />
```

**Rules:**
- Always spread `className` prop last so caller can override
- Use `cn()` for all conditional class logic, NOT template literals
- Import from `@/lib/utils`

---

## Component Splitting

**Split when:** >200 LOC, multiple responsibilities, reusable sections.

**Keep together when:** <200 LOC, tightly coupled, simple presentation.

---

## Export Patterns

```typescript
// Named export (preferred for module components)
export function MyComponent() { ... }

// Default export (screen được route import)
export default function UsersListScreen() { ... }

// Barrel export (module index.ts)
export { MyComponent } from "./components/my-component";
```
