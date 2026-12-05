import { createFileRoute, notFound } from "@tanstack/react-router"

import { BlogDetailScreen } from "@/features/landing/screens/blog-detail-screen"
import {
  blogPath,
  getArticleBySlug,
} from "@/features/landing/lib/blog-content"
import { siteConfig } from "@/config/site"
import { createLandingHead } from "@/lib/seo/landing-head"

export const Route = createFileRoute("/_landing/tin-tuc/$slug")({
  loader: ({ params }) => {
    const article = getArticleBySlug(params.slug)
    if (!article) throw notFound()
    return { article }
  },
  head: ({ loaderData }) => {
    const article = loaderData?.article
    if (!article) {
      return createLandingHead({
        title: siteConfig.name,
        description: siteConfig.description,
        path: "/tin-tuc/",
        noIndex: true,
      })
    }

    const path = blogPath(article.slug)
    const url = new URL(path, siteConfig.url).toString()

    return createLandingHead({
      title: article.title,
      description: article.description,
      path,
      type: "article",
      image: article.image,
      publishedTime: article.publishedAt,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.description,
          image: new URL(article.image.replace(/^\//, ""), siteConfig.url).toString(),
          datePublished: article.publishedAt,
          author: {
            "@type": "Organization",
            name: article.author,
          },
          publisher: {
            "@type": "Organization",
            name: siteConfig.name,
            url: siteConfig.url,
          },
          mainEntityOfPage: url,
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
              name: "Bài viết",
              item: new URL("/tin-tuc/", siteConfig.url).toString(),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: article.title,
              item: url,
            },
          ],
        },
      ],
    })
  },
  component: BlogDetailPage,
})

function BlogDetailPage() {
  const { article } = Route.useLoaderData()
  return <BlogDetailScreen article={article} />
}
