import { useMemo } from "react"

import { messagesWithPrefix } from "@/lib/i18n/messages"

import { LandingHeaderClient } from "./landing-header-client"

/**
 * Outer header of the landing: nạp `landing.nav.*` rồi giao cho client
 * (scroll-aware glass).
 */
export function LandingHeader() {
  const nav = useMemo(() => messagesWithPrefix("landing.nav."), [])

  return <LandingHeaderClient overlay={true} nav={nav} />
}

export default LandingHeader
