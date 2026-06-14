import axios from "axios";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

export interface Seller {
  id: string;
  name: string;
  email: string;
  phone?: string;
  businessName?: string;
  status: "active" | "inactive" | "suspended";
  rating: number;
  totalOrders: number;
  created_at: string;
  updated_at?: string;
}

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getStoredSellers(): Seller[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem("fm_sellers");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveSellers(sellers: Seller[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("fm_sellers", JSON.stringify(sellers));
}

async function getAllSellers(): Promise<Seller[]> {
  try {
    const resp = await API.get("/admin/sellers", { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data ?? [];
  } catch {
    return getStoredSellers();
  }
}

async function getSellerById(id: string): Promise<Seller | null> {
  try {
    const resp = await API.get(`/admin/sellers/${id}`, { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data ?? null;
  } catch {
    const sellers = getStoredSellers();
    return sellers.find((s) => s.id === id) ?? null;
  }
}

async function createSeller(sellerData: Omit<Seller, "id" | "created_at">): Promise<Seller> {
  try {
    const resp = await API.post("/admin/sellers", sellerData, { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data;
  } catch {
    const sellers = getStoredSellers();
    const newSeller: Seller = {
      id: String(Date.now()),
      ...sellerData,
      created_at: new Date().toISOString().split("T")[0],
    };
    sellers.push(newSeller);
    saveSellers(sellers);
    return newSeller;
  }
}

async function updateSeller(id: string, sellerData: Partial<Seller>): Promise<Seller> {
  try {
    const resp = await API.put(`/admin/sellers/${id}`, sellerData, { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data;
  } catch {
    const sellers = getStoredSellers();
    const idx = sellers.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Seller not found");
    
    sellers[idx] = {
      ...sellers[idx],
      ...sellerData,
      updated_at: new Date().toISOString().split("T")[0],
    };
    saveSellers(sellers);
    return sellers[idx];
  }
}

async function deleteSeller(id: string): Promise<boolean> {
  try {
    await API.delete(`/admin/sellers/${id}`, { headers: getAuthHeaders() });
    return true;
  } catch {
    const sellers = getStoredSellers();
    const filtered = sellers.filter((s) => s.id !== id);
    saveSellers(filtered);
    return true;
  }
}

export default {
  getAllSellers,
  getSellerById,
  createSeller,
  updateSeller,
  deleteSeller,
};
