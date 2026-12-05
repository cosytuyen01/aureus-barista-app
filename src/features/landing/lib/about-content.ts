/** Cấu trúc tĩnh trang Giới thiệu — copy qua i18n. */

export const ABOUT_HERO_IMAGE = "/images/landing/about-warehouse.jpg"
export const ABOUT_PROCESS_IMAGE = "/images/landing/hero-beans.jpg"
export const ABOUT_WAREHOUSE_IMAGE = "/images/landing/about-warehouse.jpg"

export const ABOUT_PILLARS = [
  { key: "clean", icon: "Leaf" },
  { key: "stable", icon: "Shield" },
  { key: "effective", icon: "Sparkles" },
  { key: "reliable", icon: "Handshake" },
] as const

export const ABOUT_PROCESS_STEPS = [
  { key: "source" },
  { key: "qc" },
  { key: "store" },
  { key: "deliver" },
] as const

export const ABOUT_MILESTONES = [
  { key: "founded" },
  { key: "warehouse" },
  { key: "partners" },
] as const
