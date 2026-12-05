/** Cấu trúc tĩnh trang Liên hệ — copy qua i18n. */

export const CONTACT_HOURS = [
  { key: "weekday" },
  { key: "saturday" },
  { key: "sunday" },
] as const

export const CONTACT_CHANNELS = [
  { key: "phone", kind: "tel" },
  { key: "email", kind: "mailto" },
  { key: "zalo", kind: "zalo" },
  { key: "address", kind: "address" },
] as const

export const CONTACT_SHOP_OPTIONS = [
  "cafe",
  "milktea",
  "restaurant",
  "hotel",
  "other",
] as const
