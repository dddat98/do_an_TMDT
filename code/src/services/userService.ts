import axios from "axios";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "seller" | "buyer";
  status: "active" | "inactive" | "suspended";
  created_at: string;
  updated_at?: string;
}

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getStoredUsers(): User[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem("fm_users");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: User[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("fm_users", JSON.stringify(users));
}

async function getAllUsers(): Promise<User[]> {
  try {
    const resp = await API.get("/admin/users", { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data ?? [];
  } catch {
    return getStoredUsers();
  }
}

async function getUserById(id: string): Promise<User | null> {
  try {
    const resp = await API.get(`/admin/users/${id}`, { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data ?? null;
  } catch {
    const users = getStoredUsers();
    return users.find((u) => u.id === id) ?? null;
  }
}

async function createUser(userData: Omit<User, "id" | "created_at">): Promise<User> {
  try {
    const resp = await API.post("/admin/users", userData, { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data;
  } catch {
    const users = getStoredUsers();
    const newUser: User = {
      id: String(Date.now()),
      ...userData,
      created_at: new Date().toISOString().split("T")[0],
    };
    users.push(newUser);
    saveUsers(users);
    return newUser;
  }
}

async function updateUser(id: string, userData: Partial<User>): Promise<User> {
  try {
    const resp = await API.put(`/admin/users/${id}`, userData, { headers: getAuthHeaders() });
    return resp.data?.data ?? resp.data;
  } catch {
    const users = getStoredUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error("User not found");
    
    users[idx] = {
      ...users[idx],
      ...userData,
      updated_at: new Date().toISOString().split("T")[0],
    };
    saveUsers(users);
    return users[idx];
  }
}

async function deleteUser(id: string): Promise<boolean> {
  try {
    await API.delete(`/admin/users/${id}`, { headers: getAuthHeaders() });
    return true;
  } catch {
    const users = getStoredUsers();
    const filtered = users.filter((u) => u.id !== id);
    saveUsers(filtered);
    return true;
  }
}

export default {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
