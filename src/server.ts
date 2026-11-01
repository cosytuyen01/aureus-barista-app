import handler, { createServerEntry } from "@tanstack/react-start/server-entry"

import { paraglideMiddleware } from "./paraglide/server.js"

/**
 * Server entry: resolves the locale for each request (cookie, else `vi`) so
 * server rendering and server functions use the same language the browser
 * will hydrate with.
 */
export default createServerEntry({
  fetch(request, opts) {
    return paraglideMiddleware(request, ({ request: localized }) =>
      handler.fetch(localized, opts)
    )
  },
})
