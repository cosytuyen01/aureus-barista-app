# Module Layout — `src/features/app/<name>/`

The standard module convention in this repo. The sample module to pattern-match
against is `src/features/app/users/`.

## Directory Structure

```
src/features/app/<name>/
├── screens/            # Orchestration only — route file imports from here
├── components/         # Module-scoped UI: list desktop/mobile, sheet + form
├── hooks/
│   ├── <x>-keys.ts              # Query key factory
│   ├── use-<x>-query.ts         # Query/mutation hooks
│   └── use-<x>-list-data.ts     # Paginated (desktop) + infinite (mobile) combined
├── services/
│   ├── <x>-service.ts           # Real API adapter — calls the module's server functions
│   └── index.ts                 # THE single mock/API switch point — hooks only import from here
├── server/
│   └── <x>-functions.ts         # createServerFn handlers — zod-validated input, calls callBackend
├── mocks/
│   └── <x>-mock-service.ts      # Mock adapter — same interface as the real one
├── schemas/            # Zod schemas (form + filter)
├── stores/             # Zustand module-scoped store (modal flags, etc.)
├── types/              # Entity + service request/response types
└── lib/                # Module-internal helpers (columns, formatting)
```

## Detection Patterns

### Mock/API switch (`services/index.ts`)

```typescript
import { APP_USE_MOCK } from "@/config/env"

import { userMockService } from "../mocks/user-mock-service"
import type { IUserService } from "../types/user-service"
import { userService } from "./user-service"

export const userServices: IUserService = APP_USE_MOCK
  ? userMockService
  : userService
```

**Extract:** which flag gates the switch (`APP_USE_MOCK`, from `src/config/env.ts`
— default `true`), and both branches (mock service, real service).

### Real adapter (`services/<x>-service.ts`)

```typescript
export const userService: IUserService = {
  async getList(params) {
    const resp = await callServerFn(() => listUsersFn({ data: params }), "GET /users")
    return assertPagedEnvelope<User>(resp, ERRORS.LIST)
  },
}
```

**Extract:** which server function it calls (`listUsersFn`), follow into
`server/<x>-functions.ts` for the actual HTTP method and path.

### Server function (`server/<x>-functions.ts`)

```typescript
export const listUsersFn = createServerFn({ method: "GET" })
  .validator(listUsersInput)
  .handler(({ data }) =>
    toServerResult(() => callBackend<UserListRawResponse>({ method: "GET", path: "/users", query: ... }))
  )
```

**Extract:** HTTP method + bare backend path (`/users`, not `/api/proxy/users`).
A server function plus a matching TypeScript type is **not** proof the backend
actually implements it — mark it "chưa kiểm chứng với BE" unless there's real
evidence of a successful call (see `docs/api-reference-index.md`).

### Query hooks (`hooks/use-<x>-query.ts`)

```typescript
export const userKeys = {
  root: ["users"] as const,
  listParams: (params) => [...userKeys.root, "list", params] as const,
}

export function useGetPaginatedUsers(params) {
  return useQuery({
    queryKey: userKeys.listParams(params),
    queryFn: () => userServices.getList(params),
    ...LIST_QUERY_DEFAULTS,
  })
}
```

**Extract:** query key pattern, which service method the `queryFn` calls,
applied cache defaults (`CACHE_DURATIONS`, `LIST_QUERY_DEFAULTS` — see
`src/lib/query/query-client.ts`).

### Screen components (`components/**/*.tsx`)

| Pattern | Kind |
|---------|------|
| `*-list-desktop.tsx` | Paginated table (desktop) |
| `*-list-mobile.tsx` | Infinite list (mobile) |
| `*-create-sheet.tsx` | Sheet wrapping a create/edit form |
| `*-create-form.tsx` | The form itself (validation + submit) |
| `*-screen.tsx` | Orchestration — the file the route imports |

**Extract:** file name, hooks called in the file (regex `use\w+\(`).

## Limitations

- Script-based detection uses regex, not an AST parser.
- Edge cases needing a manual read:
  - Hooks called through a wrapper (e.g. `useUsersListData` wrapping both the
    paginated and infinite hooks — see `hooks/use-users-list-data.ts`)
  - Conditional `enabled` flags that gate a query
  - Query keys computed dynamically inside a function
- If the script misses something, fall back to Grep/Read manually and check the
  output against the actual file.
