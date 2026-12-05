/** Nội dung tĩnh trang chủ — copy thật đi qua i18n keys; chỉ giữ id / ảnh / href. */

export const HOME_VALUES = [
  { key: "clean", icon: "Leaf" },
  { key: "stable", icon: "Shield" },
  { key: "effective", icon: "Sparkles" },
  { key: "reliable", icon: "Handshake" },
] as const

export const HOME_CATEGORIES = [
  {
    key: "coffee",
    image: "/images/landing/cat-coffee.jpg",
    href: "/san-pham/?group=coffee",
  },
  {
    key: "tea",
    image: "/images/landing/cat-tea.jpg",
    href: "/san-pham/?group=tea",
  },
  {
    key: "powder",
    image: "/images/landing/cat-powder.jpg",
    href: "/san-pham/?group=powder",
  },
  {
    key: "syrup",
    image: "/images/landing/cat-syrup.jpg",
    href: "/san-pham/?group=syrup",
  },
  {
    key: "puree",
    image: "/images/landing/cat-puree.jpg",
    href: "/san-pham/?group=puree",
  },
  {
    key: "topping",
    image: "/images/landing/cat-topping.jpg",
    href: "/san-pham/?group=topping",
  },
] as const

export const HOME_STATS = [
  { key: "standard" },
  { key: "capacity" },
  { key: "partners" },
] as const

export const HOME_TESTIMONIALS = [
  { key: "a", avatar: "/images/avatar-1.webp" },
  { key: "b", avatar: "/images/avatar-2.webp" },
  { key: "c", avatar: "/images/avatar-1.webp" },
] as const

export const HOME_HERO_BANNER = "/images/landing/herobanner.png"

export const HOME_ABOUT_IMAGE = "/images/landing/about-warehouse.jpg"

/** Hai điểm check đúng mẫu about. */
export const HOME_ABOUT_POINTS = ["quality", "warehouse"] as const
