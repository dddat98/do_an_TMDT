import axios from "axios";
import type { BackendProduct, Product } from "../types";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

function getAuthHeaders() {
  if (!isBrowser()) return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function mapBackendProduct(product: BackendProduct): Product {
  return {
    id: product.id,
    category: product.category,
    sellerId: product.sellerId,
    description: product.description ?? "",
    name: product.name,
    price: Number(product.price),
    unit: product.unit ?? "kg",
    image:
      product.image ||
      product.images?.[0] ||
      "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=600",
    images: product.images ?? (product.image ? [product.image] : []),
    rating: Number(product.rating ?? 0),
    reviewCount: Number(product.reviewCount ?? 0),
    discount: Number(product.discount ?? 0),
    stock: Number(product.stock),
    origin: product.origin ?? undefined,
    harvestDate: product.harvestDate ?? undefined,
  };
}

const STORAGE_KEY = "fm_products";

// Seed data - merged from Home.tsx, ProductDetail.tsx, seller/Products.tsx
const SEED_PRODUCTS: Product[] = [
  // From Home.tsx
  {
    id: 1,
    category: "Trai cay",
    sellerId: 1,
    description: "Nho xanh khong hat, tuoi mai, co do ngot cao",
    name: "Nho xanh khong hat",
    price: 189000,
    unit: "kg",
    image:
      "https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=900&q=80",
    rating: 4.8,
    reviewCount: 143,
    discount: 14,
    stock: 36,
  },
  {
    id: 2,
    category: "Trai cay",
    sellerId: 1,
    description: "Dau tay huu co, khong hoa chat, duong lieu",
    name: "Dau tay huu co",
    price: 129000,
    unit: "hop",
    image:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80",
    rating: 4.7,
    reviewCount: 87,
    stock: 22,
  },
  {
    id: 3,
    category: "Trai cay",
    sellerId: 2,
    description: "Xoai cat chu, ngon, duong cao",
    name: "Xoai cat chu",
    price: 95000,
    unit: "kg",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80",
    rating: 4.6,
    reviewCount: 112,
    discount: 17,
    stock: 14,
  },
  {
    id: 4,
    category: "Trai cay",
    sellerId: 2,
    description: "Kiwi vang tuoi, giau vitamin C",
    name: "Kiwi vang",
    price: 169000,
    unit: "kg",
    image:
      "https://images.unsplash.com/photo-1610917047732-8d88f0a10a4a?auto=format&fit=crop&w=900&q=80",
    rating: 4.9,
    reviewCount: 65,
    stock: 0,
  },
  // From ProductDetail.tsx (with unique IDs)
  {
    id: 5,
    name: "Táo Fuji Nhật Bản",
    price: 85000,
    unit: "kg",
    image: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500",
    images: [
      "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500",
      "https://images.unsplash.com/photo-1599599810694-ca3fb50cb53f?w=500",
      "https://images.unsplash.com/photo-1582979652350-3c3d0f5f5f5f?w=500",
    ],
    description:
      "Táo Fuji cao cấp từ Nhật Bản, ngọt ngào, giòn sần sật. Được chọn lọc kỹ càng từ những vườn táo tốt nhất.",
    stock: 150,
    rating: 4.8,
    reviewCount: 1250,
    category: "Trái cây",
    sellerId: 1,
    discount: 10,
    origin: "Nhật Bản",
    harvestDate: "2026-05-01",
  },
  {
    id: 6,
    name: "Chuối Cavendish Tươi",
    price: 25000,
    unit: "chùm (1kg)",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=500",
    images: [
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=500",
      "https://images.unsplash.com/photo-1577003832033-08bada9c0f07?w=500",
    ],
    description:
      "Chuối Cavendish tươi mới, đầy đủ chất dinh dưỡng. Hoàn hảo cho bữa sáng hay các bữa ăn nhẹ.",
    stock: 300,
    rating: 4.6,
    reviewCount: 890,
    category: "Trái cây",
    sellerId: 2,
    discount: 5,
    origin: "Việt Nam",
    harvestDate: "2026-05-10",
  },
  {
    id: 7,
    name: "Dâu Tây Nhập Khẩu",
    price: 125000,
    unit: "hộp (500g)",
    image: "https://images.unsplash.com/photo-1464454709131-ffd692591ee5?w=500",
    images: [
      "https://images.unsplash.com/photo-1464454709131-ffd692591ee5?w=500",
      "https://images.unsplash.com/photo-1585518419759-a2df93e3e51f?w=500",
    ],
    description:
      "Dâu tây ngon nhập khẩu từ Hàn Quốc, tươi, ngọt ngào, không hóa chất độc hại.",
    stock: 80,
    rating: 4.9,
    reviewCount: 540,
    category: "Trái cây",
    sellerId: 1,
    discount: 15,
    origin: "Hàn Quốc",
    harvestDate: "2026-05-09",
  },
  // From seller/Products.tsx
  {
    id: 8,
    name: "Táo Đỏ Organic",
    price: 99000,
    unit: "kg",
    image: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=600",
    images: [],
    description: "Táo đỏ organic, giòn, ngọt tự nhiên.",
    stock: 120,
    rating: 4.7,
    reviewCount: 210,
    category: "Táo",
    sellerId: 1,
    discount: 10,
    origin: "Việt Nam",
    harvestDate: "2026-04-20",
  },
  {
    id: 9,
    name: "Lê Hàn Quốc",
    price: 89000,
    unit: "kg",
    image: "https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600",
    images: [],
    description: "Lê Hàn Quốc giòn, thơm mát.",
    stock: 40,
    rating: 4.5,
    reviewCount: 84,
    category: "Lê",
    sellerId: 1,
    discount: 0,
    origin: "Hàn Quốc",
    harvestDate: "2026-05-05",
  },
  {
    id: 10,
    name: "Xoài Cát Lòai 1",
    price: 75000,
    unit: "kg",
    image: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600",
    images: [],
    description: "Xoài chín cây, thơm ngọt.",
    stock: 0,
    rating: 4.8,
    reviewCount: 60,
    category: "Xoài",
    sellerId: 1,
    discount: 5,
    origin: "Việt Nam",
    harvestDate: "2026-05-01",
  },
  // Generated sample products
  ...Array.from({ length: 18 }).map((_, i) => ({
    id: 11 + i,
    name: `Sản phẩm mẫu ${i + 1}`,
    price: 49000 + ((i % 5) * 5000),
    unit: "kg",
    image: "https://images.unsplash.com/photo-1502741126161-b048400d37d1?w=600",
    images: [],
    description: "Sản phẩm mẫu để kiểm thử giao diện.",
    stock: i % 7 === 0 ? 0 : 20 + i,
    rating: 4.2 + ((i % 3) * 0.2),
    reviewCount: 10 + (i * 3),
    category: ["Táo", "Lê", "Xoài"][i % 3],
    sellerId: 1,
    discount: i % 4 === 0 ? 5 : 0,
    origin: "Việt Nam",
    harvestDate: "2026-04-15",
  })),
];

function delay<T>(ms: number, value: T) {
  return new Promise<T>((res) => setTimeout(() => res(value), ms));
}

function initializeProducts(): Product[] {
  if (!isBrowser()) return SEED_PRODUCTS;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as Product[];
    }
  } catch {
    // Fall through to seed
  }

  // First time: store seed data
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_PRODUCTS));
  return SEED_PRODUCTS;
}

function isBrowser() {
  return typeof window !== "undefined";
}

function getStoredProducts(): Product[] {
  if (!isBrowser()) return SEED_PRODUCTS;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as Product[]) : SEED_PRODUCTS;
  } catch {
    return SEED_PRODUCTS;
  }
}

function saveProducts(products: Product[]) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

async function getProducts(): Promise<Product[]> {
  try {
    const resp = await API.get("/products");
    const raw = resp.data?.data ?? resp.data;
    return (raw as BackendProduct[]).map(mapBackendProduct);
  } catch {
    const products = getStoredProducts();
    return delay(200, products);
  }
}

async function getProductById(id: number): Promise<Product | null> {
  try {
    const resp = await API.get(`/products/${id}`);
    const raw = resp.data?.data ?? resp.data;
    return mapBackendProduct(raw as BackendProduct);
  } catch {
    const products = getStoredProducts();
    const found = products.find((p) => p.id === id) ?? null;
    return delay(100, found);
  }
}

async function getProductsByIds(ids: number[]): Promise<Product[]> {
  try {
    const resp = await API.post("/products/batch", { ids });
    const raw = resp.data?.data ?? resp.data;
    return (raw as BackendProduct[]).map(mapBackendProduct);
  } catch {
    const products = getStoredProducts();
    const found = products.filter((p) => ids.includes(p.id));
    return delay(150, found);
  }
}

async function getMyProducts(): Promise<Product[]> {
  try {
    const resp = await API.get("/products/seller/me", {
      headers: getAuthHeaders(),
    });
    const raw = resp.data?.data ?? resp.data;
    return (raw as BackendProduct[]).map(mapBackendProduct);
  } catch {
    return getProducts();
  }
}

async function createProduct(input: Partial<Product> & { category: string }): Promise<Product> {
  const resp = await API.post(
    "/products",
    {
      category: input.category,
      name: input.name,
      description: input.description,
      price: input.price,
      image: input.image,
      unit: input.unit,
      stock: input.stock,
      discount: input.discount ?? 0,
      origin: input.origin,
      harvestDate: input.harvestDate,
      images: input.images ?? [],
    },
    { headers: getAuthHeaders() },
  );

  const raw = resp.data?.data ?? resp.data;
  return mapBackendProduct(raw as BackendProduct);
}

async function updateProductStock(
  productId: number,
  newStock: number
): Promise<Product | null> {
  try {
    const resp = await API.patch(
      `/products/${productId}/stock`,
      { stock: newStock },
      { headers: getAuthHeaders() },
    );
    const raw = resp.data?.data ?? resp.data;
    return mapBackendProduct(raw as BackendProduct);
  } catch {
    const products = getStoredProducts();
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) return delay(100, null);

    products[idx].stock = Math.max(0, newStock);
    saveProducts(products);
    return delay(100, products[idx]);
  }
}

async function updateProduct(
  productId: number,
  input: Partial<Product> & { category?: string }
): Promise<Product> {
  const resp = await API.put(
    `/products/${productId}`,
    {
      category: input.category,
      name: input.name,
      description: input.description,
      price: input.price,
      image: input.image,
      unit: input.unit,
      stock: input.stock,
      discount: input.discount ?? 0,
      origin: input.origin,
      harvestDate: input.harvestDate,
      images: input.images ?? [],
    },
    { headers: getAuthHeaders() },
  );

  const raw = resp.data?.data ?? resp.data;
  return mapBackendProduct(raw as BackendProduct);
}

// Initialize on first import
initializeProducts();

export default {
  getProducts,
  getProductById,
  getProductsByIds,
  getMyProducts,
  createProduct,
  updateProduct,
  updateProductStock,
};

export { getProducts, getProductById, getProductsByIds, getMyProducts, createProduct, updateProduct, updateProductStock };
