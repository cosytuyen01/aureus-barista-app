import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server"

import { paraglideMiddleware } from "./paraglide/server.js"

/** nginx's "client closed request": the socket is gone and nobody reads it. */
const CLIENT_CLOSED_REQUEST = 499

const startFetch = createStartHandler(defaultStreamHandler)

/**
 * Start's default entry (`createStartHandler(defaultStreamHandler)` inside
 * `createServerEntry`), with one addition: when the browser drops the
 * connection mid-request (reload, navigation, closed tab, cancelled upload),
 * Start rejects the running handler with the socket's `aborted` error and
 * would log it as a server failure. Nothing failed here, so it is answered
 * quietly. Every other error reaches Start's own handling unchanged.
 */
const startEntry = createServerEntry({
  async fetch(request, opts) {
    try {
      return await startFetch(request, opts)
    } catch (error) {
      if (request.signal.aborted) return new Response(null, { status: CLIENT_CLOSED_REQUEST })
      throw error
    }
  },
})

/**
 * Server entry: resolves the locale for each request (cookie, else `vi`) so
 * server rendering and server functions use the same language the browser
 * will hydrate with.
 */
export default createServerEntry({
  fetch(request, opts) {
    return paraglideMiddleware(request, ({ request: localized }) =>
      startEntry.fetch(localized, opts)
    )
  },
})
