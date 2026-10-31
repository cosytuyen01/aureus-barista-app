import type { Metadata } from "next";

import HomeScreen from "@/modules/landing/screens/home-screen";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { siteConfig } from "@/config/site";
import { APP_LOGO } from "@/config/assets";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  const { metaTitle, metaDescription } = dict.landing;
  // title.template của root layout không áp lên page này khi build — set
  // title tuyệt đối (đã ghép sẵn tên site) để không phụ thuộc cơ chế inherit.
  const fullTitle = `${metaTitle} - ${siteConfig.name}`;

  return {
    title: { absolute: fullTitle },
    description: metaDescription,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "vi",
      url: "/",
      title: fullTitle,
      description: metaDescription,
      siteName: siteConfig.name,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: metaDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

/** Organization JSON-LD — giúp công cụ tìm kiếm hiểu thương hiệu/entity đứng sau trang. */
function OrganizationJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: new URL(APP_LOGO.icon.replace(/^\//, ""), siteConfig.url).toString(),
    description: siteConfig.description,
  };

  // Không dùng `next/script`: strategy "beforeInteractive" chỉ được Next.js xử
  // lý đặc biệt khi đặt trong root layout. Đặt trong page thường thì nó render
  // như một client resource bình thường, gây lệch giữa HTML server và client
  // render — React cảnh báo "Encountered a script tag while rendering React
  // component". JSON-LD là dữ liệu tĩnh không cần thực thi, nên `<script>`
  // thuần (Server Component, không tương tác) là đúng cách theo khuyến nghị
  // của Next.js cho structured data.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export default function HomeLandingPage() {
  return (
    <>
      <OrganizationJsonLd />
      <HomeScreen />
    </>
  );
}
