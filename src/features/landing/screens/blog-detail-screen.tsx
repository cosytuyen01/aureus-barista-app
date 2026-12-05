import { ArrowRight, Clock3, Gift } from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { LANDING_SAMPLE_HREF } from "@/config/nav"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { BlogArticleCard } from "../components/blog-article-card"
import { HomeSampleCta } from "../components/home-sample-cta"
import {
  LandingReveal,
  revealChildStyle,
} from "../components/landing-reveal"
import {
  blogPath,
  getRelatedArticles,
  type BlogArticle,
} from "../lib/blog-content"

export function BlogDetailScreen({ article }: { article: BlogArticle }) {
  const related = getRelatedArticles(article.slug, 3)
  const categoryLabel =
    lookupMessage(`landing.blog.categories.${article.category}`) ??
    article.category

  return (
    <>
      <article className="pt-[calc(var(--landing-header-height)+1.75rem)] pb-12 md:pb-16">
        <LandingContainer>
          <LandingReveal
            as="nav"
            eager
            variant="fade"
            aria-label={m["landing.blog.detail.breadcrumbAria"]()}
            className="text-sm text-foreground/55"
          >
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <AppLink href="/" className="hover:text-primary">
                  {m["landing.nav.home"]()}
                </AppLink>
              </li>
              <li aria-hidden>/</li>
              <li>
                <AppLink href={blogPath()} className="hover:text-primary">
                  {m["landing.nav.news"]()}
                </AppLink>
              </li>
              <li aria-hidden>/</li>
              <li className="text-brand-secondary/80">{categoryLabel}</li>
            </ol>
          </LandingReveal>

          <LandingReveal
            as="header"
            eager
            delay={60}
            variant="up"
            className="mx-auto mt-6 max-w-3xl text-center"
          >
            <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
              {categoryLabel}
            </span>
            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-brand-secondary md:text-[2.35rem] md:leading-[1.2]">
              {article.title}
            </h1>
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-foreground/55">
              <span>{article.author}</span>
              <span aria-hidden>•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5" aria-hidden />
                {m["landing.blog.detail.readTime"]({
                  minutes: article.readMinutes,
                })}
              </span>
              <span aria-hidden>•</span>
              <time dateTime={article.publishedAt}>
                {article.publishedAt}
              </time>
            </p>
          </LandingReveal>

          <LandingReveal
            as="figure"
            eager
            delay={140}
            variant="scale"
            className="mt-8 overflow-hidden rounded-[1.75rem] shadow-[0_24px_50px_-30px_rgb(15_60_4_/_0.35)]"
          >
            <AppImage
              src={article.image}
              alt={article.imageAlt}
              width={1280}
              height={720}
              className="aspect-[21/9] w-full object-cover max-md:aspect-[16/10]"
            />
          </LandingReveal>

          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-10">
            <LandingReveal
              variant="up"
              className="landing-glass-strong rounded-[1.5rem] px-6 py-8 md:px-9 md:py-10"
            >
              <div className="prose-landing space-y-8">
                {article.sections.map((section) => (
                  <section key={section.id} id={section.id}>
                    <h2 className="text-xl font-bold tracking-tight text-brand-secondary md:text-[1.35rem]">
                      {section.heading}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-foreground/70 md:text-[0.95rem] md:leading-7">
                      {section.body}
                    </p>
                  </section>
                ))}

                {article.quote ? (
                  <blockquote className="rounded-2xl bg-primary/10 px-5 py-5 text-sm leading-7 font-medium text-brand-secondary md:px-6">
                    {article.quote}
                  </blockquote>
                ) : null}
              </div>

              <ul className="mt-10 flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-brand-secondary/10 px-3 py-1 text-xs font-semibold text-brand-secondary/80"
                  >
                    #{tag}
                  </li>
                ))}
              </ul>
            </LandingReveal>

            <LandingReveal
              as="aside"
              variant="right"
              delay={80}
              className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--landing-header-height)+1rem)]"
            >
              <nav
                aria-label={m["landing.blog.detail.tocAria"]()}
                className="landing-glass-strong rounded-[1.35rem] px-5 py-5"
              >
                <p className="text-sm font-bold text-brand-secondary">
                  {m["landing.blog.detail.toc"]()}
                </p>
                <ol className="mt-3 space-y-2.5">
                  {article.sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="text-sm leading-snug text-foreground/65 transition hover:text-primary"
                      >
                        {index + 1}. {section.heading.replace(/^\d+\.\s*/, "")}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="landing-glass-strong rounded-[1.35rem] px-5 py-5">
                <p className="text-sm font-bold text-brand-secondary">
                  {m["landing.blog.detail.productHint"]()}
                </p>
                <p className="mt-2 text-sm leading-6 text-foreground/60">
                  {m["landing.blog.detail.productBody"]()}
                </p>
                <AppLink
                  href={LANDING_SAMPLE_HREF}
                  className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition hover:bg-brand-secondary/90"
                >
                  <Gift className="size-4" aria-hidden />
                  {m["landing.nav.sample"]()}
                  <ArrowRight className="size-3.5" aria-hidden />
                </AppLink>
              </div>
            </LandingReveal>
          </div>

          {related.length > 0 ? (
            <LandingReveal
              as="section"
              variant="up"
              className="landing-reveal-stagger mt-14"
              aria-labelledby="related-articles"
            >
              <h2
                id="related-articles"
                className="text-2xl font-bold tracking-tight text-brand-secondary"
              >
                {m["landing.blog.detail.related"]()}
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item, index) => (
                  <div
                    key={item.slug}
                    data-reveal-child
                    style={revealChildStyle(index, 80)}
                  >
                    <BlogArticleCard article={item} />
                  </div>
                ))}
              </div>
            </LandingReveal>
          ) : null}
        </LandingContainer>
      </article>

      <HomeSampleCta />
    </>
  )
}
