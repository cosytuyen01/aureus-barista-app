/**
 * Server-only environment: backend URL and dev secret.
 *
 * The `*.server.ts` name lets TanStack Start's import protection reject any
 * client import. The `@tanstack/react-start/server-only` side-effect import is
 * left out while Next still builds this file, because Next cannot resolve it.
 *
 * `DEV_SECRET` has no public fallback: public (`VITE_*`) values are bundled
 * for the browser, so a secret stored there would be public.
 */

export const APP_API_TARGET = (process.env.API_PROXY_TARGET ?? "").replace(
  /\/$/,
  ""
)

export const APP_DEV_SECRET = (process.env.DEV_SECRET ?? "").trim()
