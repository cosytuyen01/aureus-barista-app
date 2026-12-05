import { BookOpen } from "lucide-react"
import { useState } from "react"

import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"
import { cn } from "@/lib/utils"

import { BlogArticleCard } from "../components/blog-article-card"
import { BlogFeaturedCard } from "../components/blog-featured-card"
import { HomeSampleCta } from "../components/home-sample-cta"
import { LandingBadge } from "../components/landing-badge"
import {
  LandingReveal,
  revealChildStyle,
} from "../components/landing-reveal"
import {
  BLOG_CATEGORIES,
  getFeaturedArticle,
  listArticles,
  type BlogCategoryId,
} from "../lib/blog-content"

/** Danh sách bài viết (W7) — H1 SEO + lọc chuyên mục + lưới bài. */
export default function BlogListScreen() {
  const [category, setCategory] = useState<BlogCategoryId>("all")
  const featured = getFeaturedArticle()
  const articles = listArticles(category)

  return (
    <>
      <section className="pt-[calc(var(--landing-header-height)+2.25rem)] pb-10 md:pb-14">
        <LandingContainer>
          <LandingReveal
            as="header"
            eager
            variant="up"
            className="mx-auto max-w-3xl text-center"
          >
            <LandingBadge icon={BookOpen} className="mx-auto">
              {m["landing.blog.list.eyebrow"]()}
            </LandingBadge>
            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-brand-secondary md:text-4xl md:leading-tight">
              {m["landing.blog.list.title"]()}
            </h1>
            <p className="mt-3 text-sm leading-7 text-foreground/60 md:text-base">
              {m["landing.blog.list.subtitle"]()}
            </p>
          </LandingReveal>

          <LandingReveal
            eager
            delay={90}
            variant="fade"
            role="tablist"
            aria-label={m["landing.blog.list.filtersAria"]()}
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            {BLOG_CATEGORIES.map((item) => {
              const active = category === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(item.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-semibold transition",
                    active
                      ? "bg-brand-secondary text-white shadow-[0_10px_24px_-12px_rgb(15_60_4_/_0.55)]"
                      : "landing-glass text-brand-secondary hover:bg-white/70"
                  )}
                >
                  {lookupMessage(`landing.blog.categories.${item.labelKey}`) ??
                    item.labelKey}
                </button>
              )
            })}
          </LandingReveal>

          <LandingReveal eager delay={160} variant="scale" className="mt-10">
            <BlogFeaturedCard article={featured} />
          </LandingReveal>

          <LandingReveal
            key={category}
            variant="up"
            delay={40}
            className="landing-reveal-stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          >
            {articles.map((article, index) => (
              <div
                key={article.slug}
                data-reveal-child
                style={revealChildStyle(index, 80)}
              >
                <BlogArticleCard article={article} />
              </div>
            ))}
          </LandingReveal>

          {articles.length === 0 ? (
            <LandingReveal eager delay={120} variant="fade">
              <p className="mt-10 text-center text-sm text-foreground/55">
                {m["landing.blog.list.empty"]()}
              </p>
            </LandingReveal>
          ) : null}
        </LandingContainer>
      </section>

      <HomeSampleCta />
    </>
  )
}
