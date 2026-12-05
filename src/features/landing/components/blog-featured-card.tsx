import { ArrowRight } from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { blogPath, type BlogArticle } from "../lib/blog-content"

export function BlogFeaturedCard({ article }: { article: BlogArticle }) {
  return (
    <article className="landing-glass-strong grid overflow-hidden rounded-[1.75rem] md:grid-cols-[1.05fr_1fr]">
      <AppLink
        href={blogPath(article.slug)}
        className="relative min-h-56 overflow-hidden md:min-h-[20rem]"
      >
        <AppImage
          src={article.image}
          alt={article.imageAlt}
          width={900}
          height={640}
          className="size-full object-cover"
        />
      </AppLink>
      <div className="flex flex-col justify-center gap-4 px-6 py-8 md:px-9 md:py-10">
        <span className="w-fit rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
          {lookupMessage(`landing.blog.categories.${article.category}`) ??
            article.category}
        </span>
        <h2 className="text-balance text-2xl font-bold tracking-tight text-brand-secondary md:text-[1.85rem] md:leading-snug">
          <AppLink
            href={blogPath(article.slug)}
            className="transition hover:text-primary"
          >
            {article.title}
          </AppLink>
        </h2>
        <p className="text-sm leading-7 text-foreground/60 md:text-[0.95rem]">
          {article.excerpt}
        </p>
        <AppLink
          href={blogPath(article.slug)}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-brand-secondary/15 bg-white px-5 text-sm font-semibold text-brand-secondary transition hover:bg-white/90"
        >
          {m["landing.blog.continueReading"]()}
          <ArrowRight className="size-4" aria-hidden />
        </AppLink>
      </div>
    </article>
  )
}
