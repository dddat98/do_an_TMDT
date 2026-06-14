import axios from "axios";
import type { Order, ReturnInfo } from "../types";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function unwrap<T>(payload: any): T {
  return (payload?.data ?? payload) as T;
}

const RETURN_WINDOW_DAYS = 7;
const REFUND_PROCESSING_DAYS = 7;

function isWithinReturnWindow(deliveryDate: Date | string | undefined): boolean {
  if (!deliveryDate) return false;
  const delivery = new Date(deliveryDate);
  const now = new Date();
  const daysSinceDelivery = (now.getTime() - delivery.getTime()) / (1000 * 60 * 60 * 24);
  return daysSinceDelivery <= RETURN_WINDOW_DAYS;
}

async function requestReturn(orderId: string, reason: string): Promise<Order> {
  try {
    const resp = await API.post(
      `/orders/${orderId}/return`,
      { reason, requestDate: new Date() },
      { headers: getAuthHeaders() }
    );
    return unwrap(resp.data) as Order;
  } catch (error) {
    const order = getReturnOrderFromLocalStorage(orderId);
    if (order) {
      const updatedOrder = {
        ...order,
        returnStatus: "requesting" as const,
        returnReason: reason,
        returnRequestDate: new Date(),
      };
      saveReturnOrderToLocalStorage(updatedOrder);
      return updatedOrder;
    }
    throw error;
  }
}

async function getReturnableOrders(userId: number): Promise<Order[]> {
  try {
    const resp = await API.get("/orders/returnable", {
      params: { userId },
      headers: getAuthHeaders(),
    });
    const orders = unwrap(resp.data) as Order[];
    return orders.filter(
      (order) =>
        order.status === "delivered" && isWithinReturnWindow(order.deliveryDate)
    );
  } catch (error) {
    // Fallback to localStorage
    const orders = getAllOrdersFromLocalStorage();
    return orders.filter(
      (order) =>
        order.status === "delivered" && isWithinReturnWindow(order.deliveryDate)
    );
  }
}

async function getReturnStatus(orderId: string): Promise<ReturnInfo> {
  try {
    const resp = await API.get(`/orders/${orderId}/return-status`, {
      headers: getAuthHeaders(),
    });
    return unwrap(resp.data) as ReturnInfo;
  } catch (error) {
    const order = getReturnOrderFromLocalStorage(orderId);
    if (order) {
      const returnInfo: ReturnInfo = {
        orderId,
        returnStatus: order.returnStatus ?? "none",
        returnReason: order.returnReason,
        returnRequestDate: order.returnRequestDate,
        returnApprovedDate: order.returnApprovedDate,
        refundAmount: order.finalAmount,
      };

      if (order.returnApprovedDate) {
        const approvalDate = new Date(order.returnApprovedDate);
        const estimatedRefundDate = new Date(approvalDate);
        estimatedRefundDate.setDate(
          estimatedRefundDate.getDate() + REFUND_PROCESSING_DAYS
        );
        returnInfo.estimatedRefundDate = estimatedRefundDate;
      }

      return returnInfo;
    }

    return {
      orderId,
      returnStatus: "none",
      refundAmount: 0,
    };
  }
}

function getReturnOrderFromLocalStorage(orderId: string): Order | null {
  try {
    const orders = JSON.parse(localStorage.getItem("returns_orders") || "[]");
    return orders.find((o: Order) => o.id === orderId || o.orderId === orderId);
  } catch {
    return null;
  }
}

function getAllOrdersFromLocalStorage(): Order[] {
  try {
    return JSON.parse(localStorage.getItem("returns_orders") || "[]");
  } catch {
    return [];
  }
}

function saveReturnOrderToLocalStorage(order: Order): void {
  try {
    const orders = getAllOrdersFromLocalStorage();
    const index = orders.findIndex(
      (o: Order) => o.id === order.id || o.orderId === order.orderId
    );
    if (index >= 0) {
      orders[index] = order;
    } else {
      orders.push(order);
    }
    localStorage.setItem("returns_orders", JSON.stringify(orders));
  } catch (error) {
    console.error("Error saving return order to localStorage:", error);
  }
}

export default {
  requestReturn,
  getReturnableOrders,
  getReturnStatus,
  isWithinReturnWindow,
  RETURN_WINDOW_DAYS,
  REFUND_PROCESSING_DAYS,
};
