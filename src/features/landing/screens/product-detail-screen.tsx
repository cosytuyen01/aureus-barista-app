import { ArrowRight, Clock3, FileText, Gift, Lock } from "lucide-react"

import { AppLink } from "@/components/navigation/app-link"
import { LANDING_LOGIN_HREF, LANDING_SAMPLE_HREF } from "@/config/nav"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { HomeSampleCta } from "../components/home-sample-cta"
import {
  LandingReveal,
  revealChildStyle,
} from "../components/landing-reveal"
import { ProductCard } from "../components/product-card"
import { ProductMediaGallery } from "../components/product-media-gallery"
import {
  PRODUCT_GROUP_NAV_KEY,
  getProductMedia,
  getRelatedProducts,
  getRelatedRecipes,
  productPath,
  type Product,
  type ProductRecipe,
  type RelatedRecipeRef,
} from "../lib/product-content"

/** Chi tiết nguyên liệu (W4) — SEO H1; giá ẩn công khai. */
export function ProductDetailScreen({ product }: { product: Product }) {
  const related = getRelatedProducts(product.slug, 3)
  const relatedRecipes = getRelatedRecipes(product.slug, 4)
  const media = getProductMedia(product)
  const groupLabel =
    lookupMessage(`landing.nav.${PRODUCT_GROUP_NAV_KEY[product.group]}`) ??
    product.group

  return (
    <>
      <article className="pt-[calc(var(--landing-header-height)+1.75rem)] pb-12 md:pb-16">
        <LandingContainer>
          <LandingReveal
            as="nav"
            eager
            variant="fade"
            aria-label={m["landing.products.detail.breadcrumbAria"]()}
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
                <AppLink href={productPath()} className="hover:text-primary">
                  {m["landing.nav.ingredients"]()}
                </AppLink>
              </li>
              <li aria-hidden>/</li>
              <li className="text-brand-secondary/80">{groupLabel}</li>
            </ol>
          </LandingReveal>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start xl:gap-12">
            <div className="flex min-w-0 flex-col gap-8">
              <LandingReveal eager variant="left">
                <ProductMediaGallery media={media} />
              </LandingReveal>

              {product.recipes.length > 0 ? (
                <LandingReveal
                  as="section"
                  variant="up"
                  aria-labelledby="product-recipes-primary"
                  id="cong-thuc"
                >
                  <h2
                    id="product-recipes-primary"
                    className="text-xl font-bold tracking-tight text-brand-secondary md:text-2xl"
                  >
                    {m["landing.products.detail.recipesPrimary"]()}
                  </h2>
                  <p className="mt-1.5 text-sm text-foreground/55">
                    {m["landing.products.detail.recipesPrimarySubtitle"]()}
                  </p>
                  <div className="mt-5 flex flex-col gap-4">
                    {product.recipes.map((recipe) => (
                      <RecipeCard key={recipe.id} recipe={recipe} />
                    ))}
                  </div>
                </LandingReveal>
              ) : null}
            </div>

            <LandingReveal
              eager
              delay={100}
              variant="right"
              className="landing-glass-strong rounded-[1.75rem] px-6 py-8 md:px-8 md:py-9 lg:sticky lg:top-[calc(var(--landing-header-height)+1rem)]"
            >
              <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                {groupLabel}
              </span>
              <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-brand-secondary md:text-[2.15rem] md:leading-snug">
                {product.name}
              </h1>
              <p className="mt-2 text-sm font-semibold tracking-wide text-foreground/45 uppercase">
                SKU: {product.sku}
              </p>
              <p className="mt-4 text-sm leading-7 text-foreground/65 md:text-[0.95rem]">
                {product.description}
              </p>

              <div className="mt-6 rounded-2xl bg-brand-secondary/5 px-4 py-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-brand-secondary">
                  <Lock className="size-4" aria-hidden />
                  {m["landing.products.detail.priceLocked"]()}
                </p>
                <AppLink
                  href={LANDING_LOGIN_HREF}
                  className="mt-2 inline-flex text-sm font-semibold text-primary hover:underline"
                >
                  {m["landing.products.detail.loginForPrice"]()}
                </AppLink>
              </div>

              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                <SpecItem
                  label={m["landing.products.detail.origin"]()}
                  value={product.origin}
                />
                <SpecItem
                  label={m["landing.products.detail.shelfLife"]()}
                  value={product.shelfLife}
                />
                <SpecItem
                  label={m["landing.products.detail.storage"]()}
                  value={product.storage}
                  className="sm:col-span-2"
                />
                {product.specs.map((spec) => (
                  <SpecItem
                    key={spec.label}
                    label={spec.label}
                    value={spec.value}
                  />
                ))}
              </dl>

              <p className="mt-6 inline-flex items-center gap-2 text-sm text-foreground/60">
                <FileText className="size-4 text-primary" aria-hidden />
                {m["landing.products.detail.certificate"]()}:{" "}
                <span className="font-medium text-brand-secondary">
                  {product.certificateName}
                </span>
              </p>

              {product.recipeHints.length > 0 ? (
                <div className="mt-6">
                  <p className="text-sm font-bold text-brand-secondary">
                    {m["landing.products.detail.recipes"]()}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/65">
                    {product.recipeHints.map((hint) => (
                      <li key={hint}>
                        <a
                          href="#cong-thuc"
                          className="hover:text-primary hover:underline"
                        >
                          {hint}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-8 flex flex-wrap gap-3">
                <AppLink
                  href={LANDING_SAMPLE_HREF}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-secondary px-6 text-sm font-semibold text-white transition hover:bg-brand-secondary/90"
                >
                  <Gift className="size-4" aria-hidden />
                  {m["landing.nav.sample"]()}
                  <ArrowRight className="size-3.5" aria-hidden />
                </AppLink>
                <AppLink
                  href={productPath()}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-brand-secondary/15 bg-white px-5 text-sm font-semibold text-brand-secondary"
                >
                  {m["landing.products.detail.backToList"]()}
                </AppLink>
              </div>
            </LandingReveal>
          </div>

          {relatedRecipes.length > 0 ? (
            <LandingReveal
              as="section"
              variant="up"
              className="landing-reveal-stagger mt-14"
              aria-labelledby="product-recipes-related"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2
                    id="product-recipes-related"
                    className="text-2xl font-bold tracking-tight text-brand-secondary"
                  >
                    {m["landing.products.detail.recipesSection"]()}
                  </h2>
                  <p className="mt-1.5 text-sm text-foreground/55">
                    {m["landing.products.detail.recipesSectionSubtitle"]()}
                  </p>
                </div>
                <AppLink
                  href="/cong-thuc/"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
                >
                  {m["landing.products.detail.recipesMore"]()}
                  <ArrowRight className="size-3.5" aria-hidden />
                </AppLink>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {relatedRecipes.map((recipe, index) => (
                  <div
                    key={`${recipe.productSlug}-${recipe.id}`}
                    data-reveal-child
                    style={revealChildStyle(index, 70)}
                  >
                    <RelatedRecipeCard recipe={recipe} />
                  </div>
                ))}
              </div>
            </LandingReveal>
          ) : null}

          {related.length > 0 ? (
            <LandingReveal
              as="section"
              variant="up"
              className="landing-reveal-stagger mt-14"
              aria-labelledby="related-products"
            >
              <h2
                id="related-products"
                className="text-2xl font-bold tracking-tight text-brand-secondary"
              >
                {m["landing.products.detail.related"]()}
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item, index) => (
                  <div
                    key={item.slug}
                    data-reveal-child
                    style={revealChildStyle(index, 80)}
                  >
                    <ProductCard product={item} />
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

function SpecItem({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div className={className}>
      <dt className="text-xs font-semibold tracking-wide text-foreground/45 uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-brand-secondary">{value}</dd>
    </div>
  )
}

function RecipeCard({ recipe }: { recipe: ProductRecipe }) {
  return (
    <article className="landing-glass-strong flex h-full flex-col rounded-[1.5rem] px-5 py-6 md:px-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-bold tracking-tight text-brand-secondary">
          {recipe.title}
        </h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-1 text-xs font-semibold text-primary">
          <Clock3 className="size-3.5" aria-hidden />
          {m["landing.products.detail.recipeMinutes"]({
            minutes: recipe.prepMinutes,
          })}
        </span>
      </div>
      <p className="mt-1 text-sm text-foreground/55">
        {m["landing.products.detail.recipeYield"]()}: {recipe.yieldLabel}
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold tracking-wide text-foreground/45 uppercase">
            {m["landing.products.detail.recipeIngredients"]()}
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-6 text-foreground/70">
            {recipe.ingredients.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide text-foreground/45 uppercase">
            {m["landing.products.detail.recipeSteps"]()}
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm leading-6 text-foreground/70">
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <p className="mt-5 border-t border-brand-secondary/10 pt-4 text-xs text-foreground/50">
        {recipe.costNote}
      </p>
    </article>
  )
}

function RelatedRecipeCard({ recipe }: { recipe: RelatedRecipeRef }) {
  return (
    <article className="landing-glass-strong flex h-full flex-col rounded-[1.5rem] px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-bold tracking-tight text-brand-secondary">
          {recipe.title}
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[0.7rem] font-semibold text-primary">
          <Clock3 className="size-3" aria-hidden />
          {m["landing.products.detail.recipeMinutes"]({
            minutes: recipe.prepMinutes,
          })}
        </span>
      </div>
      <p className="mt-1.5 text-xs text-foreground/50">
        {m["landing.products.detail.recipeFromProduct"]({
          name: recipe.productName,
        })}
      </p>
      <p className="mt-2 text-sm text-foreground/60">
        {m["landing.products.detail.recipeYield"]()}: {recipe.yieldLabel}
      </p>
      <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-foreground/65">
        {recipe.ingredients.slice(0, 2).join(" · ")}
      </p>
      <AppLink
        href={`${productPath(recipe.productSlug)}#cong-thuc`}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
      >
        {m["landing.products.detail.viewOnProduct"]()}
        <ArrowRight className="size-3.5" aria-hidden />
      </AppLink>
    </article>
  )
}
