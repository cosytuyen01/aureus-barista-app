import { siteConfig } from "@/config/site"

type HeadMeta = { title: string } | { name: string; content: string }

/** TanStack Start has no `title.template`; every route builds its title here. */
export function pageTitle(title?: string): string {
  return title ? `${title} - ${siteConfig.name}` : siteConfig.name
}

export function createPageHead(input: {
  title?: string
  description?: string
  noIndex?: boolean
}): { meta: HeadMeta[] } {
  const meta: HeadMeta[] = [{ title: pageTitle(input.title) }]

  if (input.description) {
    meta.push({ name: "description", content: input.description })
  }
  if (input.noIndex) {
    meta.push({ name: "robots", content: "noindex, nofollow" })
  }

  return { meta }
}
