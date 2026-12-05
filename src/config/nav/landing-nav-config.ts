/**
 * Điều hướng cho bề mặt landing.
 *
 * Cố ý KHÔNG dùng lại `NavSection` của app portal: mô hình đó mang icon,
 * readiness và subgroup lồng nhau để dựng sidebar, còn landing chỉ cần một
 * hàng phẳng.
 *
 * `labelKey` tra trong `dict.landing.nav`.
 */

export type LandingNavItem = {
  key: string
  labelKey: string
  href: string
  /** Khoá mô tả phụ trong `dict.landing.nav`; chỉ hiện ở mục trong panel. */
  descriptionKey?: string
  /** Ảnh nhỏ cho mục dropdown (vd. nhóm nguyên liệu). */
  image?: string
  /**
   * Đệ quy không giới hạn cấp — `NavMenuBar` bung cấp 1 xuống dưới và các cấp
   * sâu hơn sang ngang, nên thêm tầng chỉ là thêm dữ liệu, không sửa render.
   */
  children?: LandingNavItem[]
}

/**
 * Menu công khai theo W1–W8. Route con sẽ được dựng dần; hiện có stub trang.
 */
export const LANDING_NAV: LandingNavItem[] = [
  { key: "home", labelKey: "home", href: "/" },
  { key: "about", labelKey: "about", href: "/gioi-thieu/" },
  {
    key: "ingredients",
    labelKey: "ingredients",
    href: "/san-pham/",
    children: [
      {
        key: "cat-coffee",
        labelKey: "catCoffee",
        href: "/san-pham/?group=coffee",
        image: "/images/landing/cat-coffee.jpg",
      },
      {
        key: "cat-tea",
        labelKey: "catTea",
        href: "/san-pham/?group=tea",
        image: "/images/landing/cat-tea.jpg",
      },
      {
        key: "cat-matcha",
        labelKey: "catMatcha",
        href: "/san-pham/?group=matcha",
        image: "/images/landing/hero-matcha.jpg",
      },
      {
        key: "cat-powder",
        labelKey: "catPowder",
        href: "/san-pham/?group=powder",
        image: "/images/landing/cat-powder.jpg",
      },
      {
        key: "cat-syrup",
        labelKey: "catSyrup",
        href: "/san-pham/?group=syrup",
        image: "/images/landing/cat-syrup.jpg",
      },
      {
        key: "cat-puree",
        labelKey: "catPuree",
        href: "/san-pham/?group=puree",
        image: "/images/landing/cat-puree.jpg",
      },
      {
        key: "cat-topping",
        labelKey: "catTopping",
        href: "/san-pham/?group=topping",
        image: "/images/landing/cat-topping.jpg",
      },
    ],
  },
  { key: "recipes", labelKey: "recipes", href: "/cong-thuc/" },
  { key: "news", labelKey: "articles", href: "/tin-tuc/" },
  { key: "contact", labelKey: "contact", href: "/lien-he/" },
]

export const LANDING_LOGIN_HREF = "/auth/login"
/** W5 — Form nhận mẫu thử / báo giá */
export const LANDING_SAMPLE_HREF = "/nhan-mau/"

/** Liên kết chính sách (W9) — thường ở footer. */
export const LANDING_POLICY_LINKS = [
  { key: "delivery", labelKey: "policyDelivery", href: "/chinh-sach/giao-hang/" },
  { key: "returns", labelKey: "policyReturns", href: "/chinh-sach/doi-tra/" },
  { key: "payment", labelKey: "policyPayment", href: "/chinh-sach/thanh-toan/" },
  { key: "privacy", labelKey: "policyPrivacy", href: "/chinh-sach/bao-mat/" },
] as const
