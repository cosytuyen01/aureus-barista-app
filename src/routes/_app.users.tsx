import { createFileRoute, stripSearchParams } from "@tanstack/react-router"

import { ROLES } from "@/config/roles"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createPageHead } from "@/lib/seo/page-head"
import { usersListQueryOptions } from "@/features/app/users/hooks/use-users-query"
import { usersFilterParsers } from "@/features/app/users/schemas/users-filter-schema"
import { UsersListScreen } from "@/features/app/users/screens/users-list-screen"
import type { UserListParams } from "@/features/app/users/types/user"
import { readParam } from "@/lib/url-state/search-schemas"

type UsersSearch = Required<Omit<UserListParams, "keyword">> & { keyword: string }

const parsers = usersFilterParsers

/** The screen's URL defaults; never written to the URL (nuqs `clearOnDefault`). */
const USERS_SEARCH_DEFAULTS: UsersSearch = {
  pageNumber: parsers.pageNumber.defaultValue,
  pageSize: parsers.pageSize.defaultValue,
  keyword: parsers.keyword.defaultValue,
  sortBy: parsers.sortBy.defaultValue,
  sortOrder: parsers.sortOrder.defaultValue,
}

/** Same parsers and defaults the screen reads, so the prefetched entry is the one it uses. */
function validateUsersSearch(search: Record<string, unknown>): UsersSearch {
  return {
    pageNumber: readParam(search.pageNumber, parsers.pageNumber) ?? USERS_SEARCH_DEFAULTS.pageNumber,
    pageSize: readParam(search.pageSize, parsers.pageSize) ?? USERS_SEARCH_DEFAULTS.pageSize,
    keyword: readParam(search.keyword, parsers.keyword) ?? USERS_SEARCH_DEFAULTS.keyword,
    sortBy: readParam(search.sortBy, parsers.sortBy) ?? USERS_SEARCH_DEFAULTS.sortBy,
    sortOrder: readParam(search.sortOrder, parsers.sortOrder) ?? USERS_SEARCH_DEFAULTS.sortOrder,
  }
}

export const Route = createFileRoute("/_app/users")({
  validateSearch: (search: { [key: string]: unknown }) => validateUsersSearch(search),
  search: { middlewares: [stripSearchParams(USERS_SEARCH_DEFAULTS)] },
  loaderDeps: ({ search }) => ({
    pageNumber: search.pageNumber,
    pageSize: search.pageSize,
    keyword: search.keyword || undefined,
    sortBy: search.sortBy,
    sortOrder: search.sortOrder,
  }),
  head: () =>
    createPageHead({ title: m["users.title"]({}, { locale: DEFAULT_LOCALE }) }),
  // The screen only queries for Admin. prefetchQuery keeps a failed request in
  // the cache, so the screen shows its own error state instead of the route's.
  // Mobile reads an infinite list instead; this entry then simply goes unused.
  loader: async ({ context, deps }) => {
    if (context.gate.session?.primaryRole !== ROLES.Admin) return
    await context.queryClient.prefetchQuery(usersListQueryOptions(deps))
  },
  component: UsersListScreen,
})
