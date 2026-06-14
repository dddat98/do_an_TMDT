import axios from "axios";
import type { Order, OrderItem, ShippingAddress } from "../types";
import stockService from "./stockService";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

function delay<T>(ms: number, value: T) {
  return new Promise<T>((res) => setTimeout(() => res(value), ms));
}

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function unwrap<T>(payload: any): T {
  return (payload?.data ?? payload) as T;
}

function mapOrder(order: any): Order {
  return {
    id: String(order.id),
    userId: Number(order.userId ?? order.user_id ?? 0),
    items: Array.isArray(order.items)
      ? order.items.map((item: any) => ({
          id: Number(item.id ?? item.productId),
          productId: Number(item.productId ?? item.product_id ?? item.id),
          name: item.name ?? "Sản phẩm",
          price: Number(item.price ?? item.unitPrice ?? 0),
          unit: item.unit ?? "kg",
          image: item.image ?? "",
          quantity: Number(item.quantity ?? 1),
          stock: Number(item.stock ?? 0),
        }))
      : [],
    totalAmount: Number(order.totalAmount ?? order.total_amount ?? 0),
    shippingFee: Number(order.shippingFee ?? order.shipping_fee ?? 0),
    tax: Number(order.tax ?? 0),
    discount: Number(order.discount ?? 0),
    finalAmount: Number(order.finalAmount ?? order.final_amount ?? 0),
    status: (order.status ?? "pending") as Order["status"],
    paymentMethod: (order.paymentMethod ?? order.payment_method ?? "cod") as Order["paymentMethod"],
    shippingAddress: order.shippingAddress ?? order.shipping_address ?? {
      fullName: "",
      phone: "",
      address: "",
      city: "",
      district: "",
    },
    createdAt: order.createdAt ? new Date(order.createdAt) : new Date(order.created_at ?? Date.now()),
  };
}

async function createOrder(orderData: Partial<Order>): Promise<Order> {
  try {
    const resp = await API.post("/orders", orderData, { headers: getAuthHeaders() });
    return mapOrder(unwrap(resp.data));
  } catch (err) {
    // Mock fallback: store in localStorage with stock reduction
    const items = (orderData.items as OrderItem[]) ?? [];

    // Validate and reduce stock before creating order
    const productIds = items.map((item) => item.productId);
    const quantities = items.map((item) => item.quantity);

    const stockReduced = await stockService.reduceStock(productIds, quantities);
    if (!stockReduced) {
      throw new Error("Một số sản phẩm không đủ hàng");
    }

    const order: Order = {
      id: `ord_${Date.now()}`,
      userId: orderData.userId ?? 0,
      items,
      totalAmount: orderData.totalAmount ?? 0,
      shippingFee: orderData.shippingFee ?? 0,
      tax: orderData.tax ?? 0,
      discount: orderData.discount ?? 0,
      finalAmount:
        orderData.finalAmount ??
        ((orderData.totalAmount ?? 0) + (orderData.shippingFee ?? 0) + (orderData.tax ?? 0) - (orderData.discount ?? 0)),
      status: (orderData.status as Order["status"]) ?? "pending",
      paymentMethod: (orderData.paymentMethod as Order["paymentMethod"]) ?? "cod",
      shippingAddress: (orderData.shippingAddress as ShippingAddress) ?? {
        fullName: "",
        phone: "",
        address: "",
        city: "",
        district: "",
      },
      createdAt: orderData.createdAt ?? new Date(),
    };

    const existing = JSON.parse(localStorage.getItem("fm_orders") || "[]");
    existing.push(order);
    localStorage.setItem("fm_orders", JSON.stringify(existing));

    // simulate network
    return delay(300, order);
  }
}

async function getMyOrders(): Promise<Order[]> {
  try {
    const resp = await API.get("/orders/my", { headers: getAuthHeaders() });
    return (unwrap<any[]>(resp.data) || []).map(mapOrder);
  } catch (err) {
    const existing = JSON.parse(localStorage.getItem("fm_orders") || "[]");
    // simulate network
    return delay(200, existing as Order[]);
  }
}

async function getOrderById(id: string): Promise<Order | null> {
  try {
    const resp = await API.get(`/orders/${id}`, { headers: getAuthHeaders() });
    return mapOrder(unwrap(resp.data));
  } catch (err) {
    const existing = JSON.parse(localStorage.getItem("fm_orders") || "[]") as Order[];
    const found = existing.find((o) => o.id === id) ?? null;
    return delay(100, found);
  }
}

async function getPaymentsForOrder(id: string) {
  try {
    const resp = await API.get(`/orders/${id}/payments`, { headers: getAuthHeaders() });
    return (unwrap<any[]>(resp.data) || []).map((p: any) => ({
      id: String(p.id),
      method: p.paymentMethod ?? p.payment_method,
      transactionId: p.transactionId ?? p.transaction_id,
      amount: Number(p.amount ?? 0),
      status: p.status,
      createdAt: p.createdAt ? new Date(p.createdAt) : new Date(p.created_at ?? Date.now()),
      responseData: p.responseData ?? p.response_data ?? null,
    }));
  } catch (err) {
    return [];
  }
}

async function cancelOrder(id: string): Promise<Order | null> {
  try {
    const resp = await API.patch(`/orders/${id}/cancel`, {}, { headers: getAuthHeaders() });
    return mapOrder(unwrap(resp.data));
  } catch (err) {
    // Fallback: update localStorage
    const existing = JSON.parse(localStorage.getItem("fm_orders") || "[]") as Order[];
    const idx = existing.findIndex((o) => o.id === id);
    if (idx === -1) return null;

    const order = existing[idx];

    // Restore stock for order items
    const productIds = order.items.map((item) => item.productId);
    const quantities = order.items.map((item) => item.quantity);
    await stockService.restoreStock(productIds, quantities);

    // Update order status
    order.status = "cancelled";
    existing[idx] = order;
    localStorage.setItem("fm_orders", JSON.stringify(existing));

    return order;
  }
}

async function returnOrder(id: string): Promise<Order | null> {
  try {
    const resp = await API.patch(`/orders/${id}/return`, {}, { headers: getAuthHeaders() });
    return mapOrder(unwrap(resp.data));
  } catch (err) {
    // Fallback: update localStorage
    const existing = JSON.parse(localStorage.getItem("fm_orders") || "[]") as Order[];
    const idx = existing.findIndex((o) => o.id === id);
    if (idx === -1) return null;

    const order = existing[idx];

    // Restore stock for order items
    const productIds = order.items.map((item) => item.productId);
    const quantities = order.items.map((item) => item.quantity);
    await stockService.restoreStock(productIds, quantities);

    // Update order status
    order.status = "returned";
    existing[idx] = order;
    localStorage.setItem("fm_orders", JSON.stringify(existing));

    return order;
  }
}

export default {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  returnOrder,
  getPaymentsForOrder,
};

export { createOrder, getMyOrders, getOrderById, cancelOrder, returnOrder };
