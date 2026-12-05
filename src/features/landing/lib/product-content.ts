/** Mock nguyên liệu (W3/W4) — slug SEO; giá chỉ hiện khi đăng nhập (không đưa vào bản công khai). */

export type ProductGroupId =
  | "coffee"
  | "tea"
  | "matcha"
  | "powder"
  | "syrup"
  | "puree"
  | "topping"

export type ShopTypeId = "cafe" | "milktea" | "restaurant" | "hotel"

export type ProductRecipe = {
  id: string
  title: string
  yieldLabel: string
  prepMinutes: number
  costNote: string
  ingredients: string[]
  steps: string[]
}

/** Ảnh / video trong gallery chi tiết sản phẩm. */
export type ProductMedia =
  | { type: "image"; src: string; alt: string }
  | { type: "video"; src: string; poster: string; alt: string }

/** Công thức gắn sản phẩm — list `/cong-thuc/` và khối gợi ý chi tiết. */
export type RelatedRecipeRef = ProductRecipe & {
  productSlug: string
  productName: string
  productGroup: ProductGroupId
  productImage: string
  productImageAlt: string
}

export type Product = {
  slug: string
  sku: string
  group: ProductGroupId
  shopTypes: ShopTypeId[]
  name: string
  description: string
  excerpt: string
  image: string
  imageAlt: string
  origin: string
  shelfLife: string
  storage: string
  specs: { label: string; value: string }[]
  certificateName: string
  /** Tên ngắn trong card thông tin */
  recipeHints: string[]
  /** Chi tiết công thức của chính sản phẩm này */
  recipes: ProductRecipe[]
}

/** Video mẫu (mock) — thay bằng CDN nội bộ khi có asset thật. */
const SAMPLE_PRODUCT_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4"

const GROUP_GALLERY_EXTRAS: Record<ProductGroupId, string[]> = {
  coffee: [
    "/images/landing/hero-beans.jpg",
    "/images/landing/hero-drink.jpg",
    "/images/landing/cat-coffee.jpg",
  ],
  tea: [
    "/images/landing/cat-tea.jpg",
    "/images/landing/hero-drink.jpg",
    "/images/landing/about-warehouse.jpg",
  ],
  matcha: [
    "/images/landing/hero-matcha.jpg",
    "/images/landing/hero-drink.jpg",
    "/images/landing/cat-powder.jpg",
  ],
  powder: [
    "/images/landing/cat-powder.jpg",
    "/images/landing/hero-drink.jpg",
    "/images/landing/cat-syrup.jpg",
  ],
  syrup: [
    "/images/landing/cat-syrup.jpg",
    "/images/landing/hero-drink.jpg",
    "/images/landing/cat-puree.jpg",
  ],
  puree: [
    "/images/landing/cat-puree.jpg",
    "/images/landing/hero-drink.jpg",
    "/images/landing/cat-tea.jpg",
  ],
  topping: [
    "/images/landing/cat-topping.jpg",
    "/images/landing/hero-drink.jpg",
    "/images/landing/cat-syrup.jpg",
  ],
}

export const PRODUCT_GROUPS: ProductGroupId[] = [
  "coffee",
  "tea",
  "matcha",
  "powder",
  "syrup",
  "puree",
  "topping",
]

export const SHOP_TYPES: ShopTypeId[] = [
  "cafe",
  "milktea",
  "restaurant",
  "hotel",
]

export const PRODUCTS: Product[] = [
  {
    slug: "ca-phe-hat-arabica-da-lat",
    sku: "CF-ARA-DL-01",
    group: "coffee",
    shopTypes: ["cafe", "restaurant", "hotel"],
    name: "Cà phê hạt Arabica Đà Lạt",
    description:
      "Hạt Arabica rang vừa từ Đà Lạt — hương hoa quả, hậu ngọt, phù hợp espresso và pour-over cho quán cà phê và hotel F&B.",
    excerpt: "Arabica Đà Lạt rang vừa, hương sạch, ổn định theo lô.",
    image: "/images/landing/cat-coffee.jpg",
    imageAlt: "Hạt cà phê Arabica",
    origin: "Đà Lạt, Lâm Đồng",
    shelfLife: "12 tháng kể từ ngày rang",
    storage: "Nơi khô mát, tránh ánh sáng trực tiếp; đóng kín sau khi mở.",
    specs: [
      { label: "Khối lượng", value: "1 kg / bao" },
      { label: "Mức rang", value: "Medium" },
      { label: "Độ ẩm", value: "≤ 12%" },
    ],
    certificateName: "COA-CF-ARA-DL-01.pdf",
    recipeHints: ["Espresso chuẩn 18g", "Cold brew ủ 12–16 giờ"],
    recipes: [
      {
        id: "espresso-18g",
        title: "Espresso chuẩn 18g",
        yieldLabel: "1 shot đôi",
        prepMinutes: 2,
        costNote: "Ước tính giá vốn/ly khi đăng nhập",
        ingredients: [
          "18 g cà phê xay fine",
          "Nước 92–94°C",
          "Tỉ lệ chiết ≈ 1:2 (36 g liquid)",
        ],
        steps: [
          "Xay 18 g, san và nén đều.",
          "Chiết 25–30 giây ra 36 g liquid.",
          "Thơm hoa quả, hậu ngọt — chỉnh grind nếu lệch thời gian.",
        ],
      },
      {
        id: "cold-brew",
        title: "Cold brew ủ lạnh",
        yieldLabel: "1 L thành phẩm",
        prepMinutes: 10,
        costNote: "Ủ 12–16 giờ — giá vốn/ly khi đăng nhập",
        ingredients: [
          "80 g cà phê xay thô",
          "1 L nước lọc lạnh",
          "Đá phục vụ",
        ],
        steps: [
          "Trộn cà phê với nước, khuấy đều.",
          "Ủ lạnh 12–16 giờ, lọc bỏ bã.",
          "Pha loãng theo khẩu vị, phục vụ với đá.",
        ],
      },
    ],
  },
  {
    slug: "tra-oolong-thom-ngan",
    sku: "TE-OOL-01",
    group: "tea",
    shopTypes: ["cafe", "milktea", "restaurant"],
    name: "Trà Oolong thơm ngân",
    description:
      "Oolong bán lên men, hương hoa nhẹ — nền trà sữa và trà trái cây ổn định màu, dễ pha theo ca.",
    excerpt: "Oolong bán lên men, hương hoa, nền trà sữa ổn định.",
    image: "/images/landing/cat-tea.jpg",
    imageAlt: "Lá trà Oolong",
    origin: "Lâm Đồng",
    shelfLife: "18 tháng",
    storage: "Bao kín, tránh ẩm và mùi lạ trong kho.",
    specs: [
      { label: "Khối lượng", value: "500 g / bao" },
      { label: "Nhiệt độ pha", value: "90–95°C" },
    ],
    certificateName: "COA-TE-OOL-01.pdf",
    recipeHints: ["Trà sữa Oolong tiêu chuẩn", "Trà đào Oolong"],
    recipes: [
      {
        id: "tra-sua-oolong",
        title: "Trà sữa Oolong tiêu chuẩn",
        yieldLabel: "1 ly 500 ml",
        prepMinutes: 5,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "8 g trà Oolong",
          "200 ml nước 92°C",
          "180 ml sữa tươi / kem béo pha",
          "20–25 ml syrup (theo độ ngọt)",
          "Đá viên",
        ],
        steps: [
          "Ủ trà 4–5 phút, lọc lấy nước cốt.",
          "Cho đá vào ly, thêm syrup và sữa.",
          "Rót trà, khuấy đều, nếm và chỉnh ngọt.",
        ],
      },
      {
        id: "tra-dao-oolong",
        title: "Trà đào Oolong",
        yieldLabel: "1 ly 500 ml",
        prepMinutes: 6,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "8 g trà Oolong",
          "180 ml nước trà",
          "40 ml puree / syrup đào",
          "Vài lát đào (tuỳ chọn)",
          "Đá viên",
        ],
        steps: [
          "Pha nền trà Oolong như công thức chuẩn.",
          "Cho puree/syrup đào vào ly đá.",
          "Rót trà, trang trí lát đào, khuấy nhẹ.",
        ],
      },
    ],
  },
  {
    slug: "bot-matcha-culinary",
    sku: "MT-CUL-01",
    group: "matcha",
    shopTypes: ["cafe", "milktea", "hotel"],
    name: "Bột Matcha Culinary",
    description:
      "Matcha culinary màu xanh đậm, vị umami rõ — tối ưu latte, smoothie và topping bột.",
    excerpt: "Matcha culinary cho latte và smoothie, màu xanh ổn định.",
    image: "/images/landing/hero-matcha.jpg",
    imageAlt: "Bột matcha culinary",
    origin: "Nhật Bản (pha chế F&B)",
    shelfLife: "24 tháng (chưa mở)",
    storage: "Tủ mát hoặc nơi khô lạnh; dùng hết trong 60 ngày sau khi mở.",
    specs: [
      { label: "Khối lượng", value: "500 g / hộp" },
      { label: "Grade", value: "Culinary" },
    ],
    certificateName: "COA-MT-CUL-01.pdf",
    recipeHints: ["Matcha latte sữa hạt", "Matcha foam"],
    recipes: [
      {
        id: "matcha-latte",
        title: "Matcha latte sữa hạt",
        yieldLabel: "1 ly 350 ml",
        prepMinutes: 4,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "3 g bột Matcha Culinary",
          "40 ml nước 80°C",
          "250 ml sữa hạt nóng/có bọt",
          "Syrup nhẹ (tuỳ chọn)",
        ],
        steps: [
          "Rây matcha, đánh với nước thành paste mịn.",
          "Cho sữa hạt vào ly (có thể foam).",
          "Rót matcha lên trên, khuấy nhẹ trước khi uống.",
        ],
      },
      {
        id: "matcha-foam",
        title: "Matcha foam topping",
        yieldLabel: "≈ 120 ml foam",
        prepMinutes: 3,
        costNote: "Dùng topping cho 2–3 ly",
        ingredients: [
          "2 g matcha",
          "80 ml sữa lạnh",
          "10 ml syrup",
        ],
        steps: [
          "Trộn matcha + syrup + sữa.",
          "Đánh foam bằng máy cầm tay 20–30 giây.",
          "Chan lên trà/latte nóng hoặc đá.",
        ],
      },
    ],
  },
  {
    slug: "bot-kem-beo-pha-che",
    sku: "PW-CRM-01",
    group: "powder",
    shopTypes: ["milktea", "cafe"],
    name: "Bột kem béo pha chế",
    description:
      "Bột kem béo hòa tan nhanh, tạo độ mịn cho trà sữa và smoothie — kiểm soát vị ngọt dễ dàng.",
    excerpt: "Bột kem béo hòa tan nhanh cho trà sữa.",
    image: "/images/landing/cat-powder.jpg",
    imageAlt: "Bột kem béo",
    origin: "Việt Nam",
    shelfLife: "18 tháng",
    storage: "Nơi khô ráo, dưới 25°C.",
    specs: [
      { label: "Khối lượng", value: "1 kg / bao" },
      { label: "Độ hòa tan", value: "Nóng / lạnh" },
    ],
    certificateName: "COA-PW-CRM-01.pdf",
    recipeHints: ["Trà sữa truyền thống", "Smoothie kem"],
    recipes: [
      {
        id: "tra-sua-truyen-thong",
        title: "Trà sữa truyền thống",
        yieldLabel: "1 ly 500 ml",
        prepMinutes: 5,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "25 g bột kem béo",
          "180 ml nước trà",
          "Syrup theo độ ngọt",
          "Đá viên",
        ],
        steps: [
          "Hoà bột kem với ít nước trà nóng.",
          "Thêm nước trà còn lại và syrup.",
          "Đổ đá, lắc hoặc khuấy đều.",
        ],
      },
      {
        id: "smoothie-kem",
        title: "Smoothie kem",
        yieldLabel: "1 ly 400 ml",
        prepMinutes: 3,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "20 g bột kem béo",
          "120 ml sữa",
          "Puree trái cây 40 ml",
          "Đá xay",
        ],
        steps: [
          "Cho toàn bộ vào máy xay.",
          "Xay 15–20 giây đến mịn.",
          "Rót ly, trang trí nhẹ.",
        ],
      },
    ],
  },
  {
    slug: "syrup-duong-den",
    sku: "SY-BRN-01",
    group: "syrup",
    shopTypes: ["cafe", "milktea", "restaurant"],
    name: "Syrup đường đen",
    description:
      "Syrup đường đen sánh nhẹ, hương caramel — dùng cho trà sữa đường đen và signature coffee.",
    excerpt: "Syrup đường đen hương caramel, dễ định lượng.",
    image: "/images/landing/cat-syrup.jpg",
    imageAlt: "Chai syrup đường đen",
    origin: "Việt Nam",
    shelfLife: "12 tháng",
    storage: "Đóng nắp chặt sau khi dùng; tránh ánh nắng.",
    specs: [
      { label: "Dung tích", value: "2.5 L / can" },
      { label: "Brix", value: "≈ 65°" },
    ],
    certificateName: "COA-SY-BRN-01.pdf",
    recipeHints: ["Trà sữa đường đen", "Cold brew caramel"],
    recipes: [
      {
        id: "tra-sua-duong-den",
        title: "Trà sữa đường đen",
        yieldLabel: "1 ly 500 ml",
        prepMinutes: 4,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "30 ml syrup đường đen",
          "180 ml trà đen / oolong",
          "150 ml sữa",
          "Trân châu (tuỳ chọn)",
          "Đá",
        ],
        steps: [
          "Áo trong ly bằng syrup đường đen.",
          "Thêm đá, sữa và trà.",
          "Khuấy trước khi uống để caramel đều.",
        ],
      },
      {
        id: "cold-brew-caramel",
        title: "Cold brew caramel",
        yieldLabel: "1 ly 350 ml",
        prepMinutes: 2,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "200 ml cold brew",
          "20 ml syrup đường đen",
          "Sữa foam nhẹ",
          "Đá",
        ],
        steps: [
          "Cho đá và cold brew vào ly.",
          "Thêm syrup, khuấy.",
          "Top foam sữa, drizzle thêm syrup.",
        ],
      },
    ],
  },
  {
    slug: "puree-xoai-cat-chu",
    sku: "PR-MGO-01",
    group: "puree",
    shopTypes: ["milktea", "restaurant", "hotel"],
    name: "Puree xoài Cát Chu",
    description:
      "Puree xoài Cát Chu tỉ lệ trái cao — màu vàng tự nhiên, phù hợp trà trái cây và smoothie mùa hè.",
    excerpt: "Puree xoài Cát Chu, màu vàng tự nhiên.",
    image: "/images/landing/cat-puree.jpg",
    imageAlt: "Puree xoài",
    origin: "Đồng bằng sông Cửu Long",
    shelfLife: "18 tháng (chưa mở)",
    storage: "Bảo quản mát sau khi mở; dùng trong 7–10 ngày.",
    specs: [
      { label: "Dung tích", value: "1 kg / hộp" },
      { label: "Tỉ lệ trái", value: "≥ 85%" },
    ],
    certificateName: "COA-PR-MGO-01.pdf",
    recipeHints: ["Trà xoài", "Smoothie xoài yogurt"],
    recipes: [
      {
        id: "tra-xoai",
        title: "Trà xoài",
        yieldLabel: "1 ly 500 ml",
        prepMinutes: 4,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "50 g puree xoài",
          "180 ml trà xanh / oolong",
          "Syrup nhẹ (tuỳ)",
          "Đá",
        ],
        steps: [
          "Cho puree vào ly đá.",
          "Rót trà, khuấy đều.",
          "Nếm và chỉnh ngọt.",
        ],
      },
      {
        id: "smoothie-xoai",
        title: "Smoothie xoài yogurt",
        yieldLabel: "1 ly 400 ml",
        prepMinutes: 3,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "60 g puree xoài",
          "100 ml sữa chua uống / yogurt",
          "Đá xay",
        ],
        steps: [
          "Xay puree + yogurt + đá.",
          "Rót ly, trang trí xoài tươi nếu có.",
        ],
      },
    ],
  },
  {
    slug: "topping-tran-chau-den",
    sku: "TP-BBL-01",
    group: "topping",
    shopTypes: ["milktea"],
    name: "Trân châu đen nấu sẵn",
    description:
      "Trân châu đen dai vừa, nấu nhanh — ổn định size, phù hợp chuỗi trà sữa cần năng suất cao.",
    excerpt: "Trân châu đen dai vừa, nấu nhanh cho chuỗi.",
    image: "/images/landing/cat-topping.jpg",
    imageAlt: "Trân châu đen",
    origin: "Việt Nam",
    shelfLife: "9 tháng (khô)",
    storage: "Nơi khô mát; sau khi nấu giữ ấm và xoay FIFO.",
    specs: [
      { label: "Khối lượng", value: "3 kg / bao" },
      { label: "Thời gian nấu", value: "≈ 25 phút" },
    ],
    certificateName: "COA-TP-BBL-01.pdf",
    recipeHints: ["Trà sữa trân châu truyền thống"],
    recipes: [
      {
        id: "nau-tran-chau",
        title: "Nấu trân châu đen",
        yieldLabel: "≈ 1 kg thành phẩm",
        prepMinutes: 30,
        costNote: "Định lượng topping/ly khi đăng nhập",
        ingredients: [
          "500 g trân châu khô",
          "Nước sôi ngập mặt",
          "Syrup đường đen để đảo (tuỳ)",
        ],
        steps: [
          "Luộc khoảng 25 phút đến dai vừa.",
          "Xả nước lạnh nhanh, để ráo.",
          "Đảo syrup giữ ấm, dùng trong ca.",
        ],
      },
      {
        id: "tra-sua-tran-chau",
        title: "Trà sữa trân châu truyền thống",
        yieldLabel: "1 ly 500 ml",
        prepMinutes: 3,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "80–100 g trân châu đã nấu",
          "Nền trà sữa chuẩn quán",
          "Đá",
        ],
        steps: [
          "Cho trân châu xuống đáy ly.",
          "Rót trà sữa và đá.",
          "Kèm ống hút lớn.",
        ],
      },
    ],
  },
  {
    slug: "ca-phe-bot-phin",
    sku: "CF-PHN-01",
    group: "coffee",
    shopTypes: ["cafe", "restaurant"],
    name: "Cà phê bột phin truyền thống",
    description:
      "Bột phin rang đậm, hậu đắng nhẹ — phục vụ phin và bạc xỉu cho quán mang phong cách Việt.",
    excerpt: "Bột phin rang đậm cho bạc xỉu và phin Việt.",
    image: "/images/landing/hero-beans.jpg",
    imageAlt: "Cà phê bột phin",
    origin: "Buôn Ma Thuột",
    shelfLife: "12 tháng",
    storage: "Đóng kín, tránh ẩm.",
    specs: [
      { label: "Khối lượng", value: "500 g / hộp" },
      { label: "Độ mịn", value: "Medium-fine" },
    ],
    certificateName: "COA-CF-PHN-01.pdf",
    recipeHints: ["Phin truyền thống", "Bạc xỉu"],
    recipes: [
      {
        id: "phin",
        title: "Phin truyền thống",
        yieldLabel: "1 phin",
        prepMinutes: 6,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "25 g bột phin",
          "Nước sôi 95°C",
          "Sữa đặc (tuỳ)",
        ],
        steps: [
          "Cho bột vào phin, dằn nhẹ.",
          "Ướp 20–30 giây, đổ nước theo 2 nhịp.",
          "Nhỏ hết cốt, uống đen hoặc với sữa đặc.",
        ],
      },
      {
        id: "bac-xiu",
        title: "Bạc xỉu",
        yieldLabel: "1 ly đá",
        prepMinutes: 5,
        costNote: "Giá vốn/ly ước tính khi đăng nhập",
        ingredients: [
          "Cốt phin ≈ 40–50 ml",
          "Sữa đặc 2–3 muỗng",
          "Sữa tươi / đá",
        ],
        steps: [
          "Cho sữa đặc + đá vào ly.",
          "Rót cốt phin.",
          "Thêm sữa tươi nếu muốn nhẹ hơn.",
        ],
      },
    ],
  },
]

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug)
}

export function listProducts(filters: {
  group?: string
  shop?: string
  q?: string
}): Product[] {
  const group = filters.group?.trim()
  const shop = filters.shop?.trim()
  const q = filters.q?.trim().toLowerCase()

  return PRODUCTS.filter((product) => {
    if (group && group !== "all" && product.group !== group) return false
    if (shop && shop !== "all" && !product.shopTypes.includes(shop as ShopTypeId))
      return false
    if (
      q &&
      !product.name.toLowerCase().includes(q) &&
      !product.sku.toLowerCase().includes(q)
    ) {
      return false
    }
    return true
  })
}

export function getRelatedProducts(slug: string, limit = 3): Product[] {
  const current = getProductBySlug(slug)
  if (!current) return PRODUCTS.slice(0, limit)
  return PRODUCTS.filter(
    (product) => product.slug !== slug && product.group === current.group
  ).slice(0, limit)
}

/** Gallery ảnh + 1 video; ưu tiên ảnh chính, bổ sung ảnh cùng nhóm. */
export function getProductMedia(product: Product): ProductMedia[] {
  const seen = new Set<string>([product.image])
  const images: ProductMedia[] = [
    { type: "image", src: product.image, alt: product.imageAlt },
  ]

  for (const src of GROUP_GALLERY_EXTRAS[product.group]) {
    if (seen.has(src) || images.length >= 3) continue
    seen.add(src)
    images.push({
      type: "image",
      src,
      alt: `${product.name} — góc ${images.length}`,
    })
  }

  return [
    ...images,
    {
      type: "video",
      src: SAMPLE_PRODUCT_VIDEO,
      poster: product.image,
      alt: `${product.name} — video giới thiệu`,
    },
  ]
}

function toRecipeRef(
  product: Product,
  recipe: ProductRecipe
): RelatedRecipeRef {
  return {
    ...recipe,
    productSlug: product.slug,
    productName: product.name,
    productGroup: product.group,
    productImage: product.image,
    productImageAlt: product.imageAlt,
  }
}

/** Toàn bộ công thức gắn nguyên liệu — trang `/cong-thuc/`. */
export function listCatalogRecipes(group?: string): RelatedRecipeRef[] {
  const filterGroup = group?.trim()
  const recipes: RelatedRecipeRef[] = []

  for (const product of PRODUCTS) {
    if (
      filterGroup &&
      filterGroup !== "all" &&
      product.group !== filterGroup
    ) {
      continue
    }
    for (const recipe of product.recipes) {
      recipes.push(toRecipeRef(product, recipe))
    }
  }

  return recipes
}

/** Công thức từ SP khác (cùng nhóm trước), dùng cho khối gợi ý. */
export function getRelatedRecipes(
  slug: string,
  limit = 4
): RelatedRecipeRef[] {
  const current = getProductBySlug(slug)
  const others = PRODUCTS.filter((product) => product.slug !== slug)
  const sameGroup = others.filter(
    (product) => current != null && product.group === current.group
  )
  const rest = others.filter(
    (product) => current == null || product.group !== current.group
  )

  const recipes: RelatedRecipeRef[] = []
  for (const product of [...sameGroup, ...rest]) {
    for (const recipe of product.recipes) {
      recipes.push(toRecipeRef(product, recipe))
      if (recipes.length >= limit) return recipes
    }
  }
  return recipes
}

export function productPath(slug?: string): string {
  return slug ? `/san-pham/${slug}/` : "/san-pham/"
}

export function isProductGroupId(value: string): value is ProductGroupId {
  return PRODUCT_GROUPS.includes(value as ProductGroupId)
}

/** Khóa i18n `landing.nav.cat*` cho nhóm nguyên liệu. */
export const PRODUCT_GROUP_NAV_KEY: Record<ProductGroupId, string> = {
  coffee: "catCoffee",
  tea: "catTea",
  matcha: "catMatcha",
  powder: "catPowder",
  syrup: "catSyrup",
  puree: "catPuree",
  topping: "catTopping",
}
