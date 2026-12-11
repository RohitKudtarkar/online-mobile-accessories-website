export const ACCESSORY_CATEGORIES = [
  "Phone Cases",
  "Chargers and Adapters",
  "Headphones and Earbuds",
  "Power Banks",
  "USB Cables",
  "Screen Protectors",
  "Mobile Stands",
  "Other Mobile Accessories",
];

const API_ENDPOINT = "https://dummyjson.com/products/category/mobile-accessories";

const FALLBACK_PRODUCTS = [
  {
    id: 99,
    title: "Amazon Echo Plus",
    brand: "Amazon",
    price: 99.99,
    discountPercentage: 10,
    rating: 4.99,
    stock: 61,
    category: "Other Mobile Accessories",
    description:
      "Smart speaker with 360-degree room-filling audio, built-in smart home hub controls, and voice assistant support.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/thumbnail.webp",
    ],
  },
  {
    id: 100,
    title: "Apple Airpods",
    brand: "Apple",
    price: 129.99,
    discountPercentage: 12,
    rating: 4.15,
    stock: 67,
    category: "Headphones and Earbuds",
    description:
      "Wireless earbuds engineered for effortless pairing, balanced daily sound, and portable charging case convenience.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
    ],
  },
  {
    id: 101,
    title: "Apple AirPods Max Silver",
    brand: "Apple",
    price: 549.99,
    discountPercentage: 8,
    rating: 3.47,
    stock: 59,
    category: "Headphones and Earbuds",
    description:
      "Over-ear wireless headphones crafted with breathable knit canopy, acoustic foam cushions, and active noise cancellation.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/thumbnail.webp",
    ],
  },
  {
    id: 102,
    title: "Apple Airpower Wireless Charger",
    brand: "Apple",
    price: 79.99,
    discountPercentage: 15,
    rating: 3.68,
    stock: 1,
    category: "Chargers and Adapters",
    description:
      "Low-profile wireless charging mat designed for convenient tabletop charging of compatible phones and accessories.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpower-wireless-charger/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpower-wireless-charger/thumbnail.webp",
    ],
  },
  {
    id: 103,
    title: "Apple HomePod Mini Cosmic Grey",
    brand: "Apple",
    price: 99.99,
    discountPercentage: 9,
    rating: 4.62,
    stock: 27,
    category: "Other Mobile Accessories",
    description:
      "Compact smart speaker delivering full-range audio, computational tuning, and smart home control in a small footprint.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-homepod-mini-cosmic-grey/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-homepod-mini-cosmic-grey/thumbnail.webp",
    ],
  },
  {
    id: 104,
    title: "Apple iPhone Charger",
    brand: "Apple",
    price: 19.99,
    discountPercentage: 14,
    rating: 4.15,
    stock: 31,
    category: "Chargers and Adapters",
    description:
      "Compact wall power adapter and cable pairing built for dependable daily mobile charging at home or work.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/thumbnail.webp",
    ],
  },
  {
    id: 105,
    title: "Apple MagSafe Battery Pack",
    brand: "Apple",
    price: 99.99,
    discountPercentage: 11,
    rating: 3.62,
    stock: 1,
    category: "Power Banks",
    description:
      "Snap-on magnetic wireless battery pack engineered for hassle-free portable power without tangled cables.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/thumbnail.webp",
    ],
  },
  {
    id: 106,
    title: "Apple Watch Series 4 Gold",
    brand: "Apple",
    price: 349.99,
    discountPercentage: 10,
    rating: 2.74,
    stock: 33,
    category: "Other Mobile Accessories",
    description:
      "Smart wearable featuring workout tracking, heart rate alerts, and wrist-level notifications for daily routines.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/thumbnail.webp",
    ],
  },
  {
    id: 107,
    title: "Beats Flex Wireless Earphones",
    brand: "Beats",
    price: 49.99,
    discountPercentage: 18,
    rating: 4.24,
    stock: 50,
    category: "Headphones and Earbuds",
    description:
      "Flexible all-day wireless neckband earphones with magnetic earbuds and auto-play/pause convenience.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/beats-flex-wireless-earphones/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/beats-flex-wireless-earphones/thumbnail.webp",
    ],
  },
  {
    id: 108,
    title: "iPhone 12 Silicone Case with MagSafe Plum",
    brand: "Apple",
    price: 29.99,
    discountPercentage: 20,
    rating: 3.62,
    stock: 69,
    category: "Phone Cases",
    description:
      "Silky-finish protective case with soft microfiber lining, subtle grip, and integrated MagSafe alignment magnets.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/thumbnail.webp",
    ],
  },
  {
    id: 109,
    title: "Monopod",
    brand: "TechGear",
    price: 19.99,
    discountPercentage: 12,
    rating: 4.43,
    stock: 48,
    category: "Mobile Stands",
    description:
      "Extendable handheld support monopod designed for steady angles, vlogging, and compact travel carry.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/monopod/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/monopod/thumbnail.webp",
    ],
  },
  {
    id: 110,
    title: "Selfie Lamp with iPhone",
    brand: "GadgetMaster",
    price: 14.99,
    discountPercentage: 16,
    rating: 3.55,
    stock: 58,
    category: "Other Mobile Accessories",
    description:
      "Clip-on or stand-mounted ring fill light for clearer video calls, desk streams, and close-up mobile shots.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/selfie-lamp-with-iphone/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/selfie-lamp-with-iphone/thumbnail.webp",
    ],
  },
  {
    id: 111,
    title: "Selfie Stick Monopod",
    brand: "SnapTech",
    price: 12.99,
    discountPercentage: 15,
    rating: 3.88,
    stock: 11,
    category: "Mobile Stands",
    description:
      "Lightweight telescopic phone stick with adjustable grip mount for group photos and travel framing.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/selfie-stick-monopod/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/selfie-stick-monopod/thumbnail.webp",
    ],
  },
  {
    id: 112,
    title: "TV Studio Camera Pedestal",
    brand: "ProVision",
    price: 499.99,
    discountPercentage: 7,
    rating: 2.78,
    stock: 15,
    category: "Mobile Stands",
    description:
      "Heavy-duty adjustable studio floor stand engineered for smooth elevation control and stable camera/rig positioning.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/tv-studio-camera-pedestal/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/tv-studio-camera-pedestal/thumbnail.webp",
    ],
  },
];

export function inferAccessoryCategory(product) {
  if (
    product?.category &&
    ACCESSORY_CATEGORIES.includes(product.category)
  ) {
    return product.category;
  }

  const text = `${product?.title || ""} ${product?.description || ""}`.toLowerCase();
  if (text.includes("case") || text.includes("cover")) return "Phone Cases";
  if (text.includes("charger") || text.includes("adapter")) {
    return "Chargers and Adapters";
  }
  if (
    text.includes("airpods") ||
    text.includes("earphone") ||
    text.includes("headphone") ||
    text.includes("beats")
  ) {
    return "Headphones and Earbuds";
  }
  if (text.includes("battery") || text.includes("power bank")) {
    return "Power Banks";
  }
  if (text.includes("cable") || text.includes("usb")) return "USB Cables";
  if (text.includes("screen protector") || text.includes("tempered")) {
    return "Screen Protectors";
  }
  if (
    text.includes("monopod") ||
    text.includes("stand") ||
    text.includes("pedestal") ||
    text.includes("tripod") ||
    text.includes("stick")
  ) {
    return "Mobile Stands";
  }
  return "Other Mobile Accessories";
}

export function buildSpecifications(product, mappedCategory) {
  return {
    Category: mappedCategory,
    Brand: product.brand || "TechGear",
    Compatibility: "iOS & Android Mobile Ecosystems",
    Warranty: "Demo 1-Year Standard Spec",
    SKU: `OMA-${String(product.id).padStart(4, "0")}`,
  };
}

export function normalizeProduct(raw, index = 0) {
  const mappedCategory = inferAccessoryCategory(raw);
  const price = Math.max(0, Number(raw?.price) || 0);
  const discountPercentage = Math.min(
    80,
    Math.max(0, Number(raw?.discountPercentage) || 10)
  );
  const rating = Math.min(5, Math.max(0, Number(raw?.rating) || 4.0));
  const stock = Math.max(0, Number.parseInt(raw?.stock, 10) ?? 25);
  const thumbnail =
    raw?.thumbnail ||
    (Array.isArray(raw?.images) && raw.images[0]) ||
    FALLBACK_PRODUCTS[index % FALLBACK_PRODUCTS.length].thumbnail;

  const images =
    Array.isArray(raw?.images) && raw.images.length > 0
      ? raw.images
      : [thumbnail];

  const normalized = {
    id: raw?.id ?? `acc-${index + 1}`,
    title: String(raw?.title || "Mobile Accessory").trim(),
    brand: String(raw?.brand || "TechGear").trim(),
    price,
    discountPercentage,
    rating,
    stock,
    category: mappedCategory,
    description: String(
      raw?.description ||
        "Commercial mobile accessory built for daily reliability and clean desk or mobile setup."
    ).trim(),
    thumbnail,
    images,
    isFeatured: Boolean(raw?.isFeatured ?? index < 4),
    isBestSeller: Boolean(raw?.isBestSeller ?? [1, 5, 8, 10].includes(index)),
    isNewArrival: Boolean(raw?.isNewArrival ?? [2, 6, 9, 12].includes(index)),
  };

  return {
    ...normalized,
    specs: raw?.specs || buildSpecifications(normalized, mappedCategory),
  };
}

export async function fetchMobileAccessoriesFromApi() {
  const response = await fetch(API_ENDPOINT);
  if (!response.ok) {
    throw new Error(`Unable to fetch catalog (HTTP ${response.status})`);
  }
  const data = await response.json();
  const apiProducts = Array.isArray(data?.products) ? data.products : [];
  if (apiProducts.length === 0) {
    return FALLBACK_PRODUCTS.map((item, idx) => normalizeProduct(item, idx));
  }
  return apiProducts.map((item, idx) => normalizeProduct(item, idx));
}

export function getFallbackAccessories() {
  return FALLBACK_PRODUCTS.map((item, idx) => normalizeProduct(item, idx));
}