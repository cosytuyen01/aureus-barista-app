import { ArrowRight, Clock3, ChefHat } from "lucide-react"
import { useState, type ReactNode } from "react"

import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"
import { cn } from "@/lib/utils"

import { HomeSampleCta } from "../components/home-sample-cta"
import { LandingBadge } from "../components/landing-badge"
import {
  LandingReveal,
  revealChildStyle,
} from "../components/landing-reveal"
import {
  PRODUCT_GROUPS,
  PRODUCT_GROUP_NAV_KEY,
  listCatalogRecipes,
  productPath,
  type ProductGroupId,
  type RelatedRecipeRef,
} from "../lib/product-content"

/** Danh sách công thức pha chế — lọc theo nhóm nguyên liệu. */
export function RecipeListScreen() {
  const [group, setGroup] = useState<string>("all")
  const recipes = listCatalogRecipes(group)
  const featured = recipes[0]

  return (
    <>
      <section className="pt-[calc(var(--landing-header-height)+2.25rem)] pb-10 md:pb-14">
        <LandingContainer>
          <LandingReveal
            as="header"
            eager
            variant="scale"
            className="landing-glass-strong mx-auto max-w-3xl rounded-[1.75rem] px-6 py-10 text-center md:px-10 md:py-12"
          >
            <LandingBadge icon={ChefHat} className="mx-auto">
              {m["landing.recipes.list.eyebrow"]()}
            </LandingBadge>
            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-brand-secondary md:text-4xl">
              {m["landing.recipes.list.title"]()}
            </h1>
            <p className="mt-3 text-sm leading-7 text-foreground/60 md:text-base">
              {m["landing.recipes.list.subtitle"]()}
            </p>
          </LandingReveal>

          <LandingReveal
            eager
            delay={90}
            variant="fade"
            role="tablist"
            aria-label={m["landing.recipes.list.filtersAria"]()}
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            <FilterChip
              active={group === "all"}
              onClick={() => setGroup("all")}
            >
              {m["landing.products.filters.all"]()}
            </FilterChip>
            {PRODUCT_GROUPS.map((item) => (
              <FilterChip
                key={item}
                active={group === item}
                onClick={() => setGroup(item)}
              >
                {lookupMessage(
                  `landing.nav.${PRODUCT_GROUP_NAV_KEY[item as ProductGroupId]}`
                ) ?? item}
              </FilterChip>
            ))}
          </LandingReveal>

          {featured ? (
            <LandingReveal
              key={`featured-${group}-${featured.id}`}
              eager
              delay={150}
              variant="up"
              className="mt-10"
            >
              <FeaturedRecipeCard recipe={featured} />
            </LandingReveal>
          ) : null}

          <LandingReveal
            key={`grid-${group}`}
            variant="up"
            delay={40}
            className="landing-reveal-stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {recipes.slice(featured ? 1 : 0).map((recipe, index) => (
              <div
                key={`${recipe.productSlug}-${recipe.id}`}
                data-reveal-child
                style={revealChildStyle(index, 80)}
              >
                <RecipeCard recipe={recipe} />
              </div>
            ))}
          </LandingReveal>

          {recipes.length === 0 ? (
            <LandingReveal eager delay={120} variant="fade">
              <p className="mt-10 text-center text-sm text-foreground/55">
                {m["landing.recipes.list.empty"]()}
              </p>
            </LandingReveal>
          ) : null}
        </LandingContainer>
      </section>

      <HomeSampleCta />
    </>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm font-semibold transition",
        active
          ? "bg-brand-secondary text-white shadow-[0_10px_24px_-12px_rgb(15_60_4_/_0.55)]"
          : "landing-glass text-brand-secondary hover:bg-white/70"
      )}
    >
      {children}
    </button>
  )
}

function FeaturedRecipeCard({ recipe }: { recipe: RelatedRecipeRef }) {
  const groupLabel =
    lookupMessage(
      `landing.nav.${PRODUCT_GROUP_NAV_KEY[recipe.productGroup]}`
    ) ?? recipe.productGroup

  return (
    <article className="landing-glass-strong grid overflow-hidden rounded-[1.75rem] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <figure className="min-h-[14rem] overflow-hidden lg:min-h-0">
        <AppImage
          src={recipe.productImage}
          alt={recipe.productImageAlt}
          width={900}
          height={700}
          className="size-full min-h-[14rem] object-cover lg:min-h-full"
        />
      </figure>
      <div className="flex flex-col justify-center px-6 py-8 md:px-9 md:py-10">
        <span className="inline-flex w-fit rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
          {groupLabel}
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-brand-secondary md:text-[1.75rem]">
          {recipe.title}
        </h2>
        <p className="mt-2 text-sm text-foreground/55">
          {m["landing.products.detail.recipeFromProduct"]({
            name: recipe.productName,
          })}
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm text-foreground/60">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-1 text-xs font-semibold text-primary">
            <Clock3 className="size-3.5" aria-hidden />
            {m["landing.products.detail.recipeMinutes"]({
              minutes: recipe.prepMinutes,
            })}
          </span>
          <span>
            {m["landing.products.detail.recipeYield"]()}: {recipe.yieldLabel}
          </span>
        </div>
        <p className="mt-4 text-sm leading-7 text-foreground/65">
          {recipe.ingredients.slice(0, 3).join(" · ")}
        </p>
        <p className="mt-3 text-xs text-foreground/50">{recipe.costNote}</p>
        <AppLink
          href={`${productPath(recipe.productSlug)}#cong-thuc`}
          className="mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-brand-secondary px-5 text-sm font-semibold text-white"
        >
          {m["landing.recipes.list.viewDetail"]()}
          <ArrowRight className="size-3.5" aria-hidden />
        </AppLink>
      </div>
    </article>
  )
}

function RecipeCard({ recipe }: { recipe: RelatedRecipeRef }) {
  const groupLabel =
    lookupMessage(
      `landing.nav.${PRODUCT_GROUP_NAV_KEY[recipe.productGroup]}`
    ) ?? recipe.productGroup

  return (
    <article className="landing-glass-strong flex h-full flex-col overflow-hidden rounded-[1.5rem]">
      <figure className="relative aspect-[16/10] overflow-hidden">
        <AppImage
          src={recipe.productImage}
          alt={recipe.productImageAlt}
          width={640}
          height={400}
          className="size-full object-cover"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-semibold text-brand-secondary backdrop-blur-sm">
          {groupLabel}
        </span>
      </figure>
      <div className="flex flex-1 flex-col px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-lg font-bold tracking-tight text-brand-secondary">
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
          {m["landing.recipes.list.viewDetail"]()}
          <ArrowRight className="size-3.5" aria-hidden />
        </AppLink>
      </div>
    </article>
  )
}
