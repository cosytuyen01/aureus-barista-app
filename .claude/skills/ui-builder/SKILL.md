---
name: ui-builder
description: Hub skill for building TanStack Start UI (components, routes, modules). Delegates to frontend-design (visual), ui-styling (shadcn/TW), react-best-practices (perf), ui-ux-pro-max (design intelligence), tanstack (routing/SSR). Use for components, pages, layouts, data fetching, routing, forms, i18n.
argument-hint: "[component or feature]"
metadata:
  version: "4.0.0"
---

# UI Builder — Hub Skill

Core skill for implementing UI in this **TanStack Start** project (TanStack
Router file routes, SSR, React 19, shadcn `base-mira` on Base UI). Acts as hub
— delegates to spoke skills when specialized input is needed.

**File Read Policy:** Don't re-read unchanged files. Delegate to subagent →
embed content in prompt.

**Before proposing any new UI:**

1. Not run `/an-context` this session yet → run `/an-context "<what you are about to build>"`. Its brief + matched screen specs + catalog rows replace steps 2–3; read only what the brief leaves open.
2. [`docs/screens/README.md`](../../../docs/screens/README.md) — pick the screen family, read the ⭐ standard spec (sections 2 reuse + 6 traps) and pattern-match it. Users ⭐ is the list-table model (list desktop/mobile, create sheet+form, mock/API switch); Dashboard ⭐ is the static-screen model.
3. [`docs/design-patterns/reuse-catalog.md`](../../../docs/design-patterns/reuse-catalog.md) — shared component / hook / layout to reuse.

Specs and catalog define actual component ownership in this repo and always override the generic patterns below. Open code only when the spec is not enough.

**After building or editing a screen:** run `/an-docs sync` to update its spec per [`.claude/rules/screen-specs.md`](../../../.claude/rules/screen-specs.md). Verify with `tsc` + lint + related tests; browser checks only when the user agrees.

## When to Use

- Creating routes, layouts, components in `src/routes/` or `src/features/`
- Building module features (dashboard, users, auth, etc.)
- Implementing data fetching (TanStack Query + `createServerFn`)
- Routing with TanStack Router file-route conventions
- Form handling, i18n integration, shared component reuse

---

## Quick Start

### New Component Checklist

- [ ] Regular function, NOT `React.FC`
- [ ] Type props with `interface Props` / `type Props = { ... }` at top
- [ ] Use `cn()` from `@/lib/utils` for conditional classes
- [ ] Import UI primitives from `@/components/ui/*` (shadcn `base-mira`)
- [ ] Icons from `lucide-react`; components that take an icon **name** prop
      (e.g. `AppListItem`, `ActionsButton`) expect a Hugeicons identifier
      string (`"UserCircleIcon"`) — check the component's own prop type before
      guessing the format
- [ ] Notifications via `notify.success/error/mutation` from
      `@/components/feedback/app-notify.tsx` — **not** a raw `sonner` `toast()`
      call
- [ ] User-facing strings via `m["key"]()` / `lookupMessage` from `@/lib/i18n`
      — never hardcode VI/EN text when a key exists for the concept

### New Route Checklist

- [ ] Route file at `src/routes/<layout>.<segment>.tsx` — dot segments are URL
      segments; a leading-underscore segment (`_app`, `_dev`) is a pathless
      layout dropped from the URL; `index` collapses to the parent path (see
      `docs/codebase-summary.md` → "Route hiện có" for the live table)
- [ ] `component:` points to a screen in `src/features/app/<module>/screens/`
      — the route file itself stays thin (`createFileRoute(...)({ component, ... })`)
- [ ] Push logic to `src/features/app/<module>/` — screens only orchestrate;
      `*-list-desktop.tsx` / `*-list-mobile.tsx` own their own UI and table
      logic (pattern: `src/features/app/users/`)
- [ ] URL-driven filters go through `validateSearch` + a parser module
      (`schemas/<x>-filter-schema.ts`); SSR prefetch (if needed) goes in the
      route's `loader`, reading the same query options the screen uses
- [ ] Wrap content in `AppContentShell`/`AppCard` from `@/components/layout`
- [ ] Loading/error/empty states come from the query result
      (`isLoading`/`error`/empty array) rendered with
      `ScreenQueryError`/`QueryErrorState`/`AppSkeleton`/`EmptyState` — there is
      no Next.js `loading.tsx`/`error.tsx` convention here

### New Module Checklist

- [ ] Directory at `src/features/app/<module-name>/`
- [ ] Subdirs: `screens/`, `components/`, `hooks/`, `services/`, `server/`,
      `mocks/`, `schemas/`, `stores/`, `types/`, `lib/` — see
      `docs/design-patterns/reuse-catalog.md` → "Cấu trúc chuẩn một module" for
      the exact file-naming convention per folder
- [ ] `services/index.ts` is the **only** place that switches mock vs API
      (gated on `APP_USE_MOCK` from `src/config/env.ts`) — hooks import from
      this barrel only, never the mock or real adapter directly
- [ ] Cross-module reuse goes through what the other module already exports
      (e.g. `useAuthSession` from `@/features/auth`), not a re-implementation

---

## Common Imports

```typescript
// UI primitives
import { Button } from "@/components/ui/button";

// Layout
import { AppCard } from "@/components/layout/app-card";
import { AppContentShell } from "@/components/layout/app-content-shell";
import { AppToolBar, AppToolBarFilters, AppToolBarActions } from "@/components/layout/app-toolbar";

// Shared components
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState, FilteredEmptyState, InfiniteScroller } from "@/components/data-display";
import { QueryErrorState } from "@/components/feedback/query-error-state";
import { FormSheet } from "@/components/feedback/form-sheet";

// Utilities
import { cn } from "@/lib/utils";
import { m, lookupMessage } from "@/lib/i18n/messages";

// Icons
import { Search, Plus, ChevronDown } from "lucide-react";

// Notifications
import notify from "@/components/feedback/app-notify";
```

---

## Topic Guides

Generic framework patterns below are a fallback — **project-specific docs
override them whenever the two disagree.**

| Need to... | Read this resource |
|------------|-------------------|
| **Sample screens to copy** (⭐ standard per family: Users, Dashboard, …) | [docs/screens/README.md](../../../docs/screens/README.md) → spec of the family |
| **Business flow, roles × screens** | [screen-business-map.md](../../../docs/screens/screen-business-map.md) |
| **Shared component/hook/layout lookup** before creating anything new | [reuse-catalog.md](../../../docs/design-patterns/reuse-catalog.md) |
| **State boundary** (Query vs Zustand vs Context vs `useState`) | [adr-001-state-boundary.md](../../../docs/adr-001-state-boundary.md) |
| **Data source status** (mock vs API, verification level) for a route | [api-reference-index.md](../../../docs/api-reference-index.md) |
| **Project UI rules** (admin patterns, ownership, tokens, breakpoints, typography) | [design-guidelines.md](../../../docs/design-guidelines.md) |
| Create generic components (naming, props, structure) | [component-patterns.md](resources/component-patterns.md) *(generic reference — verify against the catalog above first)* |
| Organize modules | [file-organization.md](resources/file-organization.md) *(generic reference)* |
| Set up routes (generic React routing concepts) | [routing-guide.md](resources/routing-guide.md) *(generic reference — this repo uses TanStack Router file routes, not the framework this doc may assume)* |
| Fetch data (generic React Query concepts) | [data-fetching.md](resources/data-fetching.md) *(generic reference — this repo's real pattern is `services/index.ts` → `createServerFn`, see module-layout notes in `an-api-map`)* |
| Handle loading/errors (generic concepts) | [loading-and-error-states.md](resources/loading-and-error-states.md) *(generic reference — use `ScreenQueryError`/`QueryErrorState`/`AppSkeleton` here)* |
| Forms, tables, badges, i18n (generic concepts) | [common-patterns.md](resources/common-patterns.md) *(generic reference)* |
| TypeScript standards | [typescript-standards.md](resources/typescript-standards.md) |

---

## Core Principles

1. **SSR by default via the route loader** — no server components in this
   stack; server-only logic is `createServerFn` or a `*.server.ts` module, not
   a React server component
2. **Regular functions** — NOT `React.FC<Props>`, use `type Props` + `function Component()`
3. **Tailwind + `cn()`** — utility classes with `cn()` for conditionals, no inline styles
4. **shadcn/ui primitives** — import from `@/components/ui/*`, don't reinvent
5. **Module-first** — domain logic in `src/features/app/*`, shared in `src/components/*`
6. **`@/` alias only** — no `~features`, `~components`, etc.
7. **`notify.*` for feedback** — `@/components/feedback/app-notify.tsx`, not a raw `sonner` call
8. **i18n via `m["key"]()`** — `@/lib/i18n`, strings in `messages/{vi,en}.json`; update both files in the same change

---

## Component Template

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
    <div className={cn("rounded-md border p-4", className)}>
      <h3 className="text-sm font-semibold">{title}</h3>
      {isActive && <span className="text-xs text-success">Active</span>}
    </div>
  );
}
```

---

## Spoke Delegation

Hub role: `ui-builder` handles coding implementation. Delegate to spoke skills when specific conditions met.

### Decision Flow

```
Input type?
├── Screenshot/mockup/video ──→ activate frontend-design FIRST (visual analysis)
│                                then ui-builder implements
├── Spec/text description ────→ ui-builder directly, delegate on-demand
└── Bug fix / refactor ───────→ ui-builder directly, skip all spokes
    │
    └── During implementation, need:
        ├── shadcn component details? ──→ ui-styling (read reference only)
        ├── Perf concern detected? ─────→ react-best-practices (read specific rule)
        ├── External lib API? ──────────→ docs-seeker (1 lookup, stop)
        └── TanStack Start/Router config, SSR, loaders? → tanstack (config-specific section only)
```

### Activation Matrix

| Spoke | Trigger condition | Activation mode | Scope limit |
|---|---|---|---|
| `frontend-design` | Input = screenshot/mockup/video | **Full activate** | Design phase only, then hand off to ui-builder |
| `ui-styling` | Need shadcn component API or theme config | **Read reference** | Only `references/` section needed |
| `react-best-practices` | Perf issue detected (waterfall, bundle, re-render) | **Read specific rule** | Single rule file, not full skill |
| `ui-ux-pro-max` | See dedicated section below | **Script only** | `search.py` output, never full skill |
| `docs-seeker` | Need external lib API reference | **1 lookup** | Single query, stop |
| `tanstack` | TanStack Start/Router config, SSR, server functions | **Read relevant section** | Config-specific only |

### ui-ux-pro-max: Narrow Activation

**NEVER activate full skill.** Only use `search.py` for targeted lookups:

```bash
# DO: specific lookup, scoped output
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>

# DON'T: full activation — 600+ lines SKILL.md will explode context
```

| When | Command |
|---|---|
| Need color palette | `search.py "saas dashboard modern" --domain color -n 3` |
| Need font pairing | `search.py "professional clean" --domain typography -n 3` |
| Need UX rule check | `search.py "form loading accessibility" --domain ux -n 5` |
| New page design system | `search.py "<product> <industry>" --design-system -p "<Page>"` |
| Chart type decision | `search.py "trend comparison" --domain chart -n 3` |

**Rule:** Only capture script output. Never read full `ui-ux-pro-max/SKILL.md` unless user explicitly requests design intelligence review.

### Core Rule

**Hub always stays in control.** Spoke skills provide input; hub implements. Never chain more than 1 spoke per task step.
