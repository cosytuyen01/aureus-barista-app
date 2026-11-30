import { APP_SITE_URL } from "./env"

export type SiteConfig = typeof siteConfig;

/** Một chỗ đổi tên, mô tả, URL và chủ sở hữu khi bắt đầu dự án mới. */
export const siteConfig = {
  name: "My App",
  copyright: {
    name: "My Company",
    url: "https://example.com/",
  },
  authors: {
    name: "My Team",
    url: "https://example.com/",
  },
  description:
    "Khung dự án Next.js có sẵn đăng nhập, phân quyền và bố cục quản trị.",
  url: APP_SITE_URL,
};