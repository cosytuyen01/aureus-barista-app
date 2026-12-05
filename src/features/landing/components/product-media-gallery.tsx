import { useState } from "react"
import { Play } from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { m } from "@/lib/i18n/messages"

import type { ProductMedia } from "../lib/product-content"

/** Gallery ảnh + video bên trái trang chi tiết nguyên liệu. */
export function ProductMediaGallery({ media }: { media: ProductMedia[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = media[activeIndex] ?? media[0]

  if (!active) return null

  return (
    <div
      className="flex flex-col gap-3"
      role="region"
      aria-label={m["landing.products.detail.mediaGalleryAria"]()}
    >
      <figure className="overflow-hidden rounded-[1.75rem] bg-brand-secondary/5 shadow-[0_24px_50px_-30px_rgb(15_60_4_/_0.35)]">
        {active.type === "video" ? (
          <video
            key={active.src}
            className="aspect-[4/3] w-full object-cover"
            controls
            playsInline
            poster={active.poster}
            aria-label={active.alt}
          >
            <source src={active.src} type="video/mp4" />
          </video>
        ) : (
          <AppImage
            key={active.src}
            src={active.src}
            alt={active.alt}
            width={960}
            height={720}
            className="aspect-[4/3] w-full object-cover"
          />
        )}
      </figure>

      {media.length > 1 ? (
        <ul className="-mx-1 flex gap-2.5 overflow-x-auto px-1 py-1.5">
          {media.map((item, index) => {
            const selected = index === activeIndex
            const thumbSrc = item.type === "video" ? item.poster : item.src
            return (
              <li key={`${item.type}-${item.src}`} className="shrink-0 p-0.5">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={
                    item.type === "video"
                      ? m["landing.products.detail.mediaVideo"]()
                      : item.alt
                  }
                  aria-current={selected ? "true" : undefined}
                  className={
                    selected
                      ? "relative block rounded-xl ring-2 ring-primary ring-offset-2 ring-offset-background outline-none"
                      : "relative block rounded-xl ring-1 ring-brand-secondary/10 outline-none transition hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  }
                >
                  <span className="relative block overflow-hidden rounded-[0.65rem]">
                    <AppImage
                      src={thumbSrc}
                      alt=""
                      width={112}
                      height={84}
                      className="size-[4.5rem] object-cover sm:size-[5.25rem]"
                    />
                    {item.type === "video" ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-brand-secondary/35">
                        <span className="inline-flex size-8 items-center justify-center rounded-full bg-white/95 text-brand-secondary shadow-sm">
                          <Play
                            className="size-3.5 fill-current"
                            aria-hidden
                          />
                        </span>
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
