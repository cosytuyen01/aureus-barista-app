import { Leaf, Search } from "lucide-react"
import { useNavigate } from "@tanstack/react-router"
import type { ReactNode } from "react"

import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"
import { cn } from "@/lib/utils"

import { HomeSampleCta } from "../components/home-sample-cta"
import { LandingBadge } from "../components/landing-badge"
import {
  LandingReveal,
  revealChildStyle,
} from "../components/landing-reveal"
import { ProductCard } from "../components/product-card"
import {
  PRODUCT_GROUPS,
  PRODUCT_GROUP_NAV_KEY,
  SHOP_TYPES,
  listProducts,
  type ProductGroupId,
} from "../lib/product-content"

type ProductListSearch = {
  group?: string
  shop?: string
  q?: string
}

/** Danh mục nguyên liệu (W3) — H1 SEO + lọc nhóm / loại quán / tìm tên·mã. */
export default function ProductListScreen({
  search,
}: {
  search: ProductListSearch
}) {
  const navigate = useNavigate()
  const products = listProducts(search)
  const activeGroup = search.group ?? "all"

  function patchSearch(next: ProductListSearch) {
    const params = new URLSearchParams()
    if (next.group && next.group !== "all") params.set("group", next.group)
    if (next.shop && next.shop !== "all") params.set("shop", next.shop)
    if (next.q?.trim()) params.set("q", next.q.trim())
    const query = params.toString()
    void navigate({
      to: query ? `/san-pham/?${query}` : "/san-pham/",
      replace: true,
    })
  }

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
            <LandingBadge icon={Leaf} className="mx-auto">
              {m["landing.products.list.eyebrow"]()}
            </LandingBadge>
            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-brand-secondary md:text-4xl">
              {m["landing.products.list.title"]()}
            </h1>
            <p className="mt-3 text-sm leading-7 text-foreground/60 md:text-base">
              {m["landing.products.list.subtitle"]()}
            </p>
          </LandingReveal>

          <LandingReveal
            eager
            delay={100}
            variant="fade"
            className="mt-8 flex flex-col gap-4"
          >
            <div
              role="tablist"
              aria-label={m["landing.products.list.groupsAria"]()}
              className="flex flex-wrap items-center justify-center gap-2"
            >
              <FilterChip
                active={activeGroup === "all"}
                onClick={() =>
                  patchSearch({ ...search, group: undefined })
                }
              >
                {m["landing.products.filters.all"]()}
              </FilterChip>
              {PRODUCT_GROUPS.map((group) => (
                <FilterChip
                  key={group}
                  active={activeGroup === group}
                  onClick={() => patchSearch({ ...search, group })}
                >
                  {lookupMessage(
                    `landing.nav.${PRODUCT_GROUP_NAV_KEY[group as ProductGroupId]}`
                  ) ?? group}
                </FilterChip>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
              <label className="sr-only" htmlFor="product-shop-filter">
                {m["landing.products.filters.shop"]()}
              </label>
              <select
                id="product-shop-filter"
                value={search.shop ?? "all"}
                onChange={(event) =>
                  patchSearch({
                    ...search,
                    shop:
                      event.target.value === "all"
                        ? undefined
                        : event.target.value,
                  })
                }
                className="landing-glass h-11 rounded-full border-0 px-4 text-sm font-medium text-brand-secondary outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <option value="all">
                  {m["landing.products.filters.shopAll"]()}
                </option>
                {SHOP_TYPES.map((shop) => (
                  <option key={shop} value={shop}>
                    {lookupMessage(`landing.products.shopTypes.${shop}`) ??
                      shop}
                  </option>
                ))}
              </select>

              <form
                className="relative w-full max-w-md"
                onSubmit={(event) => {
                  event.preventDefault()
                  const data = new FormData(event.currentTarget)
                  patchSearch({
                    ...search,
                    q: String(data.get("q") ?? ""),
                  })
                }}
              >
                <label className="sr-only" htmlFor="product-search">
                  {m["landing.products.filters.search"]()}
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-foreground/40"
                  aria-hidden
                />
                <input
                  id="product-search"
                  name="q"
                  defaultValue={search.q ?? ""}
                  placeholder={m["landing.products.filters.searchPlaceholder"]()}
                  className="landing-glass h-11 w-full rounded-full border-0 pr-4 pl-11 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
                />
              </form>
            </div>
          </LandingReveal>

          <LandingReveal
            key={`${activeGroup}-${search.shop ?? "all"}-${search.q ?? ""}`}
            variant="up"
            delay={40}
            className="landing-reveal-stagger mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {products.map((product, index) => (
              <div
                key={product.slug}
                data-reveal-child
                style={revealChildStyle(index)}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </LandingReveal>

          {products.length === 0 ? (
            <LandingReveal eager delay={120} variant="fade">
              <p className="mt-10 text-center text-sm text-foreground/55">
                {m["landing.products.list.empty"]()}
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
