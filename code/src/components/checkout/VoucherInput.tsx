import { useEffect, useMemo, useState } from "react";
import { BadgePercent, Ticket, X } from "lucide-react";
import toast from "react-hot-toast";
import type { Voucher } from "../../types";
import voucherService from "../../services/voucherService";

type VoucherInputProps = {
  subtotal: number;
  shippingFee?: number;
  availableVouchers?: Voucher[];
  onApply?: (payload: {
    voucher: Voucher;
    discountAmount: number;
    finalTotal: number;
  }) => void;
  onRemove?: () => void;
  className?: string;
};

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

function formatCurrency(value: number) {
  return value.toLocaleString("vi-VN");
}

function calculateDiscount(voucher: Voucher, subtotal: number) {
  if (voucher.discountType === "percentage") {
    const rawDiscount = Math.round((subtotal * voucher.discountValue) / 100);
    if (typeof voucher.maxDiscount === "number") {
      return Math.min(rawDiscount, voucher.maxDiscount);
    }
    return rawDiscount;
  }

  return Math.min(voucher.discountValue, subtotal);
}

function getVoucherError(voucher: Voucher, subtotal: number) {
  const today = new Date();
  if (voucher.expiryDate.getTime() < today.getTime()) {
    return "Voucher đã hết hạn";
  }

  if (voucher.usedCount >= voucher.quantity) {
    return "Voucher đã hết lượt sử dụng";
  }

  if (subtotal < voucher.minOrderAmount) {
    return `Đơn hàng tối thiểu ${formatCurrency(voucher.minOrderAmount)}₫`;
  }

  return "";
}

export default function VoucherInput({
  subtotal,
  shippingFee = 0,
  availableVouchers = defaultVouchers,
  onApply,
  onRemove,
  className = "",
}: VoucherInputProps) {
  const [code, setCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [dynamicVouchers, setDynamicVouchers] = useState<Voucher[]>(availableVouchers);

  useEffect(() => {
    let isMounted = true;

    voucherService.getAvailableVouchers(subtotal).then((vouchers) => {
      if (isMounted) {
        setDynamicVouchers(vouchers.length > 0 ? vouchers : availableVouchers);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [availableVouchers, subtotal]);

  const finalTotal = useMemo(() => {
    return Math.max(0, subtotal + shippingFee - discountAmount);
  }, [discountAmount, shippingFee, subtotal]);

  const appliedLabel = appliedVoucher?.code ?? "Chưa áp dụng";

  const handleApply = async () => {
    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      toast.error("Nhập mã giảm giá");
      return;
    }

    const voucher = dynamicVouchers.find((item) => item.code.toUpperCase() === normalizedCode);
    if (!voucher) {
      toast.error("Mã giảm giá không hợp lệ");
      return;
    }

    const error = getVoucherError(voucher, subtotal);
    if (error) {
      toast.error(error);
      return;
    }

    let appliedDiscount = calculateDiscount(voucher, subtotal);
    let nextTotal = Math.max(0, subtotal + shippingFee - appliedDiscount);

    try {
      const validated = await voucherService.validateVoucher(normalizedCode, subtotal, shippingFee);
      appliedDiscount = validated.discountAmount;
      nextTotal = validated.finalTotal;
    } catch {
      // local fallback already computed above
    }

    setAppliedVoucher(voucher);
    setDiscountAmount(appliedDiscount);
    onApply?.({ voucher, discountAmount: appliedDiscount, finalTotal: nextTotal });
    toast.success(`Áp dụng ${voucher.code} thành công`);
  };

  const handleRemove = () => {
    setAppliedVoucher(null);
    setDiscountAmount(0);
    setCode("");
    onRemove?.();
    toast.success("Đã bỏ mã giảm giá");
  };

  return (
    <div className={`rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <BadgePercent size={16} className="text-emerald-600" />
            Mã giảm giá
          </h3>
          <p className="mt-1 text-xs text-slate-500">Kiểm tra hạn dùng, đơn tối thiểu và số lượng còn lại.</p>
        </div>

        {appliedVoucher ? (
          <button
            type="button"
            onClick={handleRemove}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:text-rose-600"
          >
            <X size={14} />
            Bỏ mã
          </button>
        ) : null}
      </div>

      <div className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <Ticket size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Nhập mã, ví dụ: FRUIT10"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
          />
        </div>

        <button
          type="button"
          onClick={handleApply}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Áp dụng
        </button>
      </div>

      <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Trạng thái</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{appliedLabel}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Giảm giá</p>
          <p className="mt-1 text-sm font-semibold text-rose-600">-{formatCurrency(discountAmount)}₫</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Tổng sau giảm</p>
          <p className="mt-1 text-sm font-semibold text-emerald-600">{formatCurrency(finalTotal)}₫</p>
        </div>
      </div>

      {appliedVoucher ? (
        <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Đã áp dụng mã <span className="font-semibold">{appliedVoucher.code}</span>. Tổng tiền được cập nhật lại ngay.
        </div>
      ) : (
        <div className="mt-4 text-xs text-slate-500">
          Mã hợp lệ sẽ được kiểm tra theo ngày hết hạn, đơn tối thiểu và số lượng còn lại.
        </div>
      )}
    </div>
  );
}