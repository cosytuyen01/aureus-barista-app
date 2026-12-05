import { createFileRoute, notFound } from "@tanstack/react-router"

import { ProductDetailScreen } from "@/features/landing/screens/product-detail-screen"
import {
  getProductBySlug,
  productPath,
} from "@/features/landing/lib/product-content"
import { siteConfig } from "@/config/site"
import { createLandingHead } from "@/lib/seo/landing-head"

export const Route = createFileRoute("/_landing/san-pham/$slug")({
  loader: ({ params }) => {
    const product = getProductBySlug(params.slug)
    if (!product) throw notFound()
    return { product }
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product
    if (!product) {
      return createLandingHead({
        title: siteConfig.name,
        description: siteConfig.description,
        path: "/san-pham/",
        noIndex: true,
      })
    }

    const path = productPath(product.slug)
    const url = new URL(path, siteConfig.url).toString()

    return createLandingHead({
      title: product.name,
      description: product.description,
      path,
      type: "website",
      image: product.image,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description,
          sku: product.sku,
          image: new URL(
            product.image.replace(/^\//, ""),
            siteConfig.url
          ).toString(),
          brand: {
            "@type": "Brand",
            name: siteConfig.name,
          },
          offers: {
            "@type": "Offer",
            availability: "https://schema.org/InStock",
            url,
            priceCurrency: "VND",
            description: "Giá chỉ hiển thị khi đăng nhập",
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Trang chủ",
              item: new URL("/", siteConfig.url).toString(),
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Nguyên liệu",
              item: new URL("/san-pham/", siteConfig.url).toString(),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: url,
            },
          ],
        },
      ],
    })
  },
  component: ProductDetailPage,
})

function ProductDetailPage() {
  const { product } = Route.useLoaderData()
  return <ProductDetailScreen product={product} />
}
