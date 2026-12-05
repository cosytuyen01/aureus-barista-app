import { ArrowRight } from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { lookupMessage, m } from "@/lib/i18n/messages"

import {
  blogPath,
  type BlogArticle,
} from "../lib/blog-content"

export function BlogArticleCard({ article }: { article: BlogArticle }) {
  return (
    <article className="landing-glass-strong group flex h-full flex-col overflow-hidden rounded-[1.35rem]">
      <AppLink
        href={blogPath(article.slug)}
        className="relative block aspect-[16/10] overflow-hidden"
      >
        <AppImage
          src={article.image}
          alt={article.imageAlt}
          width={640}
          height={400}
          className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-semibold text-brand-secondary shadow-sm">
          {lookupMessage(`landing.blog.categories.${article.category}`) ??
            article.category}
        </span>
      </AppLink>
      <div className="flex flex-1 flex-col gap-2.5 px-5 py-5">
        <h3 className="text-balance text-base font-bold tracking-tight text-brand-secondary md:text-[1.05rem]">
          <AppLink
            href={blogPath(article.slug)}
            className="transition hover:text-primary"
          >
            {article.title}
          </AppLink>
        </h3>
        <p className="line-clamp-2 flex-1 text-sm leading-6 text-foreground/60">
          {article.excerpt}
        </p>
        <AppLink
          href={blogPath(article.slug)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          {m["landing.blog.readMore"]()}
          <ArrowRight className="size-3.5" aria-hidden />
        </AppLink>
      </div>
    </article>
  )
}
