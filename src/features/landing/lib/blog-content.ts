/** Nội dung mock blog (W7) — slug thân thiện SEO; copy UI qua i18n. */

export type BlogCategoryId =
  | "all"
  | "recipes"
  | "ingredients"
  | "trends"
  | "business"

export type BlogArticle = {
  slug: string
  category: Exclude<BlogCategoryId, "all">
  title: string
  description: string
  excerpt: string
  image: string
  imageAlt: string
  author: string
  readMinutes: number
  publishedAt: string
  featured?: boolean
  tags: string[]
  sections: { id: string; heading: string; body: string }[]
  quote?: string
}

export const BLOG_CATEGORIES: { id: BlogCategoryId; labelKey: string }[] = [
  { id: "all", labelKey: "all" },
  { id: "recipes", labelKey: "recipes" },
  { id: "ingredients", labelKey: "ingredients" },
  { id: "trends", labelKey: "trends" },
  { id: "business", labelKey: "business" },
]

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "top-5-xu-huong-do-uong-tra-sua-ca-phe",
    category: "trends",
    title: "Top 5 xu hướng đồ uống trà sữa & cà phê nổi bật",
    description:
      "Tổng hợp 5 xu hướng đồ uống trà sữa và cà phê đang dẫn dắt menu F&B — từ matcha sữa hạt đến topping tự nhiên.",
    excerpt:
      "Cập nhật nhanh các trend giúp quán giữ sức hút menu theo mùa và tối ưu nguyên liệu tồn kho.",
    image: "/images/landing/herobanner.png",
    imageAlt: "Trà sữa, matcha và cà phê — xu hướng đồ uống",
    author: "Aureus Barista Team",
    readMinutes: 5,
    publishedAt: "2026-03-12",
    featured: true,
    tags: ["tra-sua", "tra-matcha", "topping", "nguyen-lieu"],
    quote:
      "Bí quyết từ chuyên gia: dùng nguyên liệu ổn định giúp giữ đúng vị menu qua mọi mùa.",
    sections: [
      {
        id: "matcha-sua-hat",
        heading: "1. Trà Matcha nguyên chất kết hợp sữa hạt",
        body: "Matcha grade chuẩn kết hợp sữa hạt (hạnh nhân, yến mạch) tạo lớp kem mịn, ít ngọt và phù hợp khách quan tâm sức khỏe. Ưu tiên bột matcha màu xanh đậm, mùi cỏ thanh — tránh loại pha màu.",
      },
      {
        id: "tra-sua-topping",
        heading: "2. Trà sữa & topping tự nhiên",
        body: "Topping từ trái cây puree, thạch nhà làm và hạt trân châu sạch giúp menu nhìn “homemade” hơn. Kiểm soát độ ngọt syrup và tỉ lệ trà để vị không bị át.",
      },
      {
        id: "cold-brew",
        heading: "3. Cold brew & signature coffee",
        body: "Cold brew ủ lạnh giữ vị ngọt tự nhiên của hạt. Kết hợp với syrup ít đường hoặc puree trái cây tạo signature dễ nhớ cho quán.",
      },
      {
        id: "che-uong",
        heading: "4. Đồ uống chè & thảo mộc",
        body: "Trà hoa, thảo mộc và chè đậu đang quay lại nhờ cảm giác nhẹ, thanh. Cần nguyên liệu khô đạt chuẩn bảo quản để giữ màu và hương.",
      },
      {
        id: "menu-mua",
        heading: "5. Menu theo mùa, xoay nguyên liệu nhanh",
        body: "Lên kế hoạch theo quý giúp tối ưu tồn kho bột, syrup và puree. Ưu tiên nhà cung cấp giao ổn định để đổi trend mà không đứt nguồn.",
      },
    ],
  },
  {
    slug: "cach-chon-tra-matcha-chuan-vi",
    category: "ingredients",
    title: "Cách chọn trà Matcha chuẩn vị cho quán",
    description:
      "Hướng dẫn phân biệt grade matcha, màu sắc và mùi vị để chọn bột phù hợp pha latte hoặc uống nguyên chất.",
    excerpt:
      "Biết cách nhìn màu, ngửi hương và thử độ sánh giúp tránh bột matcha kém chất lượng.",
    image: "/images/landing/hero-matcha.jpg",
    imageAlt: "Bột matcha và dụng cụ đánh matcha",
    author: "Aureus Barista Team",
    readMinutes: 4,
    publishedAt: "2026-02-28",
    tags: ["matcha", "nguyen-lieu"],
    sections: [
      {
        id: "grade",
        heading: "Phân biệt culinary và ceremonial",
        body: "Culinary phù hợp latte, bánh; ceremonial uống nguyên chất. Quán F&B thường kết hợp cả hai tùy menu.",
      },
      {
        id: "bao-quan",
        heading: "Bảo quản đúng cách",
        body: "Để nơi khô, mát, tránh ánh sáng. Đóng kín sau khi mở để giữ màu xanh và hương cỏ tươi.",
      },
    ],
  },
  {
    slug: "nghe-thuat-pha-che-tra-sua",
    category: "recipes",
    title: "Nghệ thuật pha chế trà sữa cân bằng vị",
    description:
      "Công thức khung giúp cân bằng trà, sữa và topping — giữ vị ổn định trên từng ly.",
    excerpt:
      "Tỉ lệ trà – sữa – syrup chuẩn giúp nhân viên pha đồng đều dù ca nào.",
    image: "/images/landing/hero-drink.jpg",
    imageAlt: "Ly trà sữa topping",
    author: "Aureus Barista Team",
    readMinutes: 6,
    publishedAt: "2026-02-18",
    tags: ["tra-sua", "cong-thuc"],
    sections: [
      {
        id: "ti-le",
        heading: "Khung tỉ lệ cơ bản",
        body: "Bắt đầu 40% trà, 45% sữa, 15% syrup/topping liquid rồi tinh chỉnh theo loại trà.",
      },
    ],
  },
  {
    slug: "toi-uu-gia-von-ly-do-uong",
    category: "business",
    title: "Tối ưu giá vốn mỗi ly mà vẫn giữ chất lượng",
    description:
      "Cách ước tính food cost đồ uống và chọn nguyên liệu giúp giữ biên lợi nhuận ổn định.",
    excerpt:
      "Theo dõi giá vốn theo SKU giúp quyết định đổi nhà cung cấp kịp thời.",
    image: "/images/landing/cat-powder.jpg",
    imageAlt: "Nguyên liệu bột pha chế",
    author: "Aureus Barista Team",
    readMinutes: 5,
    publishedAt: "2026-02-05",
    tags: ["kinh-doanh", "gia-von"],
    sections: [
      {
        id: "food-cost",
        heading: "Đặt mục tiêu food cost",
        body: "Đồ uống thường nhắm 25–35% giá bán. Ghi định lượng từng ly để đo thực tế.",
      },
    ],
  },
  {
    slug: "syrup-va-puree-khi-nao-dung",
    category: "ingredients",
    title: "Syrup và puree: khi nào dùng loại nào?",
    description:
      "So sánh syrup và puree trái cây cho menu quán — độ ngọt, kết cấu và bảo quản.",
    excerpt:
      "Puree mang vị trái cây thật; syrup dễ kiểm soát độ ngọt và tồn kho.",
    image: "/images/landing/cat-syrup.jpg",
    imageAlt: "Chai syrup pha chế",
    author: "Aureus Barista Team",
    readMinutes: 3,
    publishedAt: "2026-01-22",
    tags: ["syrup", "puree"],
    sections: [
      {
        id: "so-sanh",
        heading: "So sánh nhanh",
        body: "Syrup ổn định, dễ định lượng. Puree cần lắc/khuấy, vị tự nhiên hơn, phù hợp signature mùa hè.",
      },
    ],
  },
  {
    slug: "xu-huong-topping-2026",
    category: "trends",
    title: "Xu hướng topping đồ uống 2026",
    description:
      "Các topping đang được ưa chuộng: thạch trái cây, foam cheese nhẹ và crunch tự nhiên.",
    excerpt:
      "Topping quyết định trải nghiệm “cắn cái đầu tiên” — chọn đúng giúp tăng tỷ lệ order lại.",
    image: "/images/landing/cat-topping.jpg",
    imageAlt: "Topping trà sữa",
    author: "Aureus Barista Team",
    readMinutes: 4,
    publishedAt: "2026-01-10",
    tags: ["topping", "xu-huong"],
    sections: [
      {
        id: "topping-nhe",
        heading: "Ưu tiên topping nhẹ, ít ngọt",
        body: "Khách ngày càng tránh topping quá ngọt. Foam nhẹ và thạch trái cây đang thay thế topping nặng đường.",
      },
    ],
  },
  {
    slug: "quy-trinh-kiem-soat-nguyen-lieu",
    category: "business",
    title: "Quy trình kiểm soát nguyên liệu tại quán",
    description:
      "Checklist nhận hàng, bảo quản và FIFO giúp giảm hao hụt nguyên liệu pha chế.",
    excerpt:
      "Quy trình ngắn gọn cho ca mở/đóng quán giúp giữ chất lượng đồng đều.",
    image: "/images/landing/about-warehouse.jpg",
    imageAlt: "Kho nguyên liệu ngăn nắp",
    author: "Aureus Barista Team",
    readMinutes: 5,
    publishedAt: "2025-12-20",
    tags: ["van-hanh", "nguyen-lieu"],
    sections: [
      {
        id: "fifo",
        heading: "FIFO và nhãn date",
        body: "Dán ngày mở bao/bịch, dùng trước hạn. Kiểm tra mùi màu trước khi pha ca sáng.",
      },
    ],
  },
]

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((article) => article.slug === slug)
}

export function getFeaturedArticle(): BlogArticle {
  return BLOG_ARTICLES.find((article) => article.featured) ?? BLOG_ARTICLES[0]
}

export function listArticles(category: BlogCategoryId = "all"): BlogArticle[] {
  const featuredSlug = getFeaturedArticle().slug
  const rest = BLOG_ARTICLES.filter((article) => article.slug !== featuredSlug)
  if (category === "all") return rest
  return rest.filter((article) => article.category === category)
}

export function getRelatedArticles(
  slug: string,
  limit = 3
): BlogArticle[] {
  const current = getArticleBySlug(slug)
  if (!current) return BLOG_ARTICLES.slice(0, limit)
  return BLOG_ARTICLES.filter(
    (article) =>
      article.slug !== slug &&
      (article.category === current.category ||
        article.tags.some((tag) => current.tags.includes(tag)))
  ).slice(0, limit)
}

export function blogPath(slug?: string): string {
  return slug ? `/tin-tuc/${slug}/` : "/tin-tuc/"
}
