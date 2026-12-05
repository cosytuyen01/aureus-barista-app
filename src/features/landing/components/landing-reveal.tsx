import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

type RevealVariant = "up" | "down" | "left" | "right" | "fade" | "scale"

type LandingRevealProps = {
  children: ReactNode
  className?: string
  /** Phần tử bao — mặc định `div`; truyền `section` khi cần giữ semantic. */
  as?: ElementType
  variant?: RevealVariant
  /** Trễ thêm (ms) sau khi vào viewport / sau load. */
  delay?: number
  /** Chỉ animate một lần khi vào viewport. */
  once?: boolean
  /**
   * Animate ngay khi mount (hero / header above-the-fold).
   * Không dùng IntersectionObserver.
   */
  eager?: boolean
  id?: string
  style?: CSSProperties
  role?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

/** Style trễ stagger cho phần tử con `data-reveal-child`. */
export function revealChildStyle(index: number, stepMs = 70): CSSProperties {
  return {
    "--reveal-child-delay": `${index * stepMs}ms`,
  } as CSSProperties
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Phần tử đã giao với viewport (nới lỏng — tránh kẹt opacity 0). */
function isLooselyInViewport(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight || document.documentElement.clientHeight
  const vw = window.innerWidth || document.documentElement.clientWidth
  if (rect.width === 0 && rect.height === 0) return false
  // Chạm mép viewport là đủ — section cao dễ “lọt” giữa hai lần check.
  return rect.top < vh + 80 && rect.bottom > -80 && rect.left < vw && rect.right > 0
}

/**
 * Fade/slide khi load (`eager`) hoặc khi scroll vào viewport — dùng chung landing.
 * Tôn trọng `prefers-reduced-motion`.
 */
export function LandingReveal({
  children,
  className,
  as: Tag = "div",
  variant = "up",
  delay = 0,
  once = true,
  eager = false,
  id,
  style,
  role,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: LandingRevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (prefersReducedMotion()) {
      setVisible(true)
      return
    }

    if (eager) {
      let frame2 = 0
      const frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => setVisible(true))
      })
      return () => {
        cancelAnimationFrame(frame1)
        cancelAnimationFrame(frame2)
      }
    }

    let cancelled = false
    let shown = false

    const show = () => {
      if (cancelled || shown) return
      shown = true
      setVisible(true)
    }

    const revealIfVisible = () => {
      if (isLooselyInViewport(el)) show()
    }

    // Mount + sau layout (font/ảnh) — tránh IO không kịp fire.
    revealIfVisible()
    const layoutTimer = window.setTimeout(revealIfVisible, 120)
    const lateTimer = window.setTimeout(revealIfVisible, 400)

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        show()
        if (once) observer.disconnect()
      },
      { threshold: 0, rootMargin: "25% 0px 25% 0px" }
    )
    observer.observe(el)

    // Fallback khi IO miss (nested opacity/transform, tab nền, …).
    window.addEventListener("scroll", revealIfVisible, { passive: true })
    window.addEventListener("resize", revealIfVisible)

    return () => {
      cancelled = true
      window.clearTimeout(layoutTimer)
      window.clearTimeout(lateTimer)
      observer.disconnect()
      window.removeEventListener("scroll", revealIfVisible)
      window.removeEventListener("resize", revealIfVisible)
    }
  }, [eager, once])

  return (
    <Tag
      ref={ref}
      id={id}
      role={role}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "landing-reveal",
        `landing-reveal--${variant}`,
        className
      )}
      data-visible={visible ? "true" : "false"}
      style={
        {
          ...style,
          "--reveal-delay": `${delay}ms`,
        } as CSSProperties
      }
    >
      {children}
    </Tag>
  )
}
