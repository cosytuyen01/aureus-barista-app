import { ArrowRight } from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { lookupMessage, m } from "@/lib/i18n/messages"

import {
  PRODUCT_GROUP_NAV_KEY,
  productPath,
  type Product,
} from "../lib/product-content"

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="landing-glass-strong group flex h-full flex-col overflow-hidden rounded-[1.35rem]">
      <AppLink
        href={productPath(product.slug)}
        className="relative block aspect-[4/3] overflow-hidden"
      >
        <AppImage
          src={product.image}
          alt={product.imageAlt}
          width={640}
          height={480}
          className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-semibold text-brand-secondary">
          {lookupMessage(
            `landing.nav.${PRODUCT_GROUP_NAV_KEY[product.group]}`
          ) ?? product.group}
        </span>
      </AppLink>
      <div className="flex flex-1 flex-col gap-2 px-5 py-5">
        <p className="text-xs font-semibold tracking-wide text-foreground/45 uppercase">
          {product.sku}
        </p>
        <h2 className="text-balance text-base font-bold tracking-tight text-brand-secondary md:text-[1.05rem]">
          <AppLink
            href={productPath(product.slug)}
            className="transition hover:text-primary"
          >
            {product.name}
          </AppLink>
        </h2>
        <p className="line-clamp-2 flex-1 text-sm leading-6 text-foreground/60">
          {product.excerpt}
        </p>
        <p className="text-xs text-foreground/45">
          {m["landing.products.priceHint"]()}
        </p>
        <AppLink
          href={productPath(product.slug)}
          className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          {m["landing.products.viewDetail"]()}
          <ArrowRight className="size-3.5" aria-hidden />
        </AppLink>
      </div>
    </article>
  )
}
