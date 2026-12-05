import { APP_SITE_URL } from "./env"

export type SiteConfig = typeof siteConfig

/** Một chỗ đổi tên, mô tả, URL và chủ sở hữu khi bắt đầu dự án mới. */
export const siteConfig = {
  name: "Aureus Barista",
  copyright: {
    name: "Aureus Barista",
    url: "https://aureusbarista.vn/",
  },
  authors: {
    name: "Aureus Barista",
    url: "https://aureusbarista.vn/",
  },
  description:
    "Nguyên liệu vượt trội cho thức uống đẳng cấp — sạch, ổn định, hiệu quả và tin cậy.",
  url: APP_SITE_URL,
  contact: {
    phone: "0901 234 567",
    email: "hello@aureusbarista.vn",
    address: "KCN Nhơn Trạch, Đồng Nai",
    zalo: "0901234567",
  },
}
