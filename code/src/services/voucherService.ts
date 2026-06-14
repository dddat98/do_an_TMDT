import axios from "axios";
import type { Voucher } from "../types";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

const defaultVouchers: Voucher[] = [
  {
    id: "vch_fruit10",
    code: "FRUIT10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscount: 100000,
    expiryDate: new Date("2099-12-31T23:59:59"),
    quantity: 999,
    usedCount: 0,
  },
  {
    id: "vch_fruit30",
    code: "FRUIT30",
    discountType: "fixed",
    discountValue: 30000,
    minOrderAmount: 300000,
    maxDiscount: undefined,
    expiryDate: new Date("2099-12-31T23:59:59"),
    quantity: 100,
    usedCount: 12,
  },
  {
    id: "vch_shipfree",
    code: "SHIPFREE",
    discountType: "fixed",
    discountValue: 30000,
    minOrderAmount: 200000,
    maxDiscount: 30000,
    expiryDate: new Date("2099-12-31T23:59:59"),
    quantity: 50,
    usedCount: 4,
  },
];

function mapVoucher(voucher: any): Voucher {
  return {
    id: String(voucher.id),
    code: String(voucher.code),
    discountType: voucher.discountType ?? voucher.discount_type ?? "fixed",
    discountValue: Number(voucher.discountValue ?? voucher.discount_value ?? 0),
    minOrderAmount: Number(voucher.minOrderAmount ?? voucher.min_order ?? 0),
    maxDiscount:
      voucher.maxDiscount ?? voucher.max_discount ?? undefined,
    expiryDate: new Date(voucher.expiryDate ?? voucher.expiry_date ?? Date.now()),
    quantity: Number(voucher.quantity ?? voucher.max_uses ?? 0),
    usedCount: Number(voucher.usedCount ?? voucher.current_uses ?? 0),
  };
}

async function getAvailableVouchers(subtotal?: number): Promise<Voucher[]> {
  try {
    const resp = await API.get("/vouchers/active", {
      params: subtotal !== undefined ? { subtotal } : undefined,
    });
    return Array.isArray(resp.data?.data) ? resp.data.data.map(mapVoucher) : defaultVouchers;
  } catch {
    return defaultVouchers;
  }
}

async function validateVoucher(code: string, subtotal: number, shippingFee = 0) {
  try {
    const resp = await API.post("/vouchers/validate", { code, subtotal, shippingFee });
    const payload = resp.data?.data ?? resp.data;
    return {
      voucher: mapVoucher(payload.voucher),
      discountAmount: Number(payload.discountAmount ?? 0),
      finalTotal: Number(payload.finalTotal ?? 0),
    };
  } catch {
    const normalizedCode = code.trim().toUpperCase();
    const voucher = defaultVouchers.find((item) => item.code.toUpperCase() === normalizedCode);
    if (!voucher) {
      throw new Error("Mã giảm giá không hợp lệ");
    }

    const discountAmount = voucher.discountType === "percentage"
      ? Math.round((subtotal * voucher.discountValue) / 100)
      : Math.min(voucher.discountValue, subtotal + shippingFee);
    return {
      voucher,
      discountAmount,
      finalTotal: Math.max(0, subtotal + shippingFee - discountAmount),
    };
  }
}

export default {
  getAvailableVouchers,
  validateVoucher,
};

export { getAvailableVouchers, validateVoucher };
