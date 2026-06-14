import { useEffect, useMemo, useState } from "react";
import { BadgePercent, CalendarDays, Edit2, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import type { Voucher } from "../../types";

const STORAGE_KEY = "fm_vouchers";

type VoucherFormState = {
  id?: string;
  code: string;
  discountType: Voucher["discountType"];
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: string;
  expiryDate: string;
  quantity: number;
  usedCount: number;
};

const DEFAULT_VOUCHERS: Voucher[] = [
  {
    id: "vch_001",
    code: "FRUIT10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscount: 100000,
    expiryDate: new Date("2099-12-31T23:59:59"),
    quantity: 1000,
    usedCount: 24,
  },
  {
    id: "vch_002",
    code: "FRUIT30",
    discountType: "fixed",
    discountValue: 30000,
    minOrderAmount: 300000,
    maxDiscount: undefined,
    expiryDate: new Date("2099-12-31T23:59:59"),
    quantity: 200,
    usedCount: 18,
  },
  {
    id: "vch_003",
    code: "SHIPFREE",
    discountType: "fixed",
    discountValue: 30000,
    minOrderAmount: 200000,
    maxDiscount: 30000,
    expiryDate: new Date("2099-12-31T23:59:59"),
    quantity: 50,
    usedCount: 6,
  },
];

function isBrowser() {
  return typeof window !== "undefined";
}

function serializeVouchers(vouchers: Voucher[]) {
  return vouchers.map((voucher) => ({
    ...voucher,
    expiryDate: voucher.expiryDate.toISOString(),
  }));
}

function normalizeVoucher(voucher: Voucher) {
  return {
    ...voucher,
    code: voucher.code.trim().toUpperCase(),
    expiryDate: new Date(voucher.expiryDate),
  } satisfies Voucher;
}

function readVouchers(): Voucher[] {
  if (!isBrowser()) return DEFAULT_VOUCHERS;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_VOUCHERS;

    const parsed = JSON.parse(raw) as Array<Omit<Voucher, "expiryDate"> & { expiryDate: string }>;
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_VOUCHERS;

    return parsed.map((voucher) => ({
      ...voucher,
      expiryDate: new Date(voucher.expiryDate),
    }));
  } catch {
    return DEFAULT_VOUCHERS;
  }
}

function saveVouchers(vouchers: Voucher[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeVouchers(vouchers)));
}

function createEmptyForm(): VoucherFormState {
  return {
    code: "",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscount: "",
    expiryDate: "",
    quantity: 1,
    usedCount: 0,
  };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

function getVoucherStatus(voucher: Voucher) {
  const now = new Date();
  if (voucher.expiryDate.getTime() < now.getTime()) return { label: "Hết hạn", tone: "bg-slate-100 text-slate-700" };
  if (voucher.usedCount >= voucher.quantity) return { label: "Hết lượt", tone: "bg-rose-100 text-rose-700" };
  return { label: "Đang hoạt động", tone: "bg-emerald-100 text-emerald-700" };
}

export default function Vouchers() {
  const [vouchers, setVouchers] = useState<Voucher[]>(() => readVouchers());
  const [form, setForm] = useState<VoucherFormState>(createEmptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    saveVouchers(vouchers);
  }, [vouchers]);

  const editingVoucher = useMemo(
    () => vouchers.find((voucher) => voucher.id === editingId) ?? null,
    [editingId, vouchers]
  );

  useEffect(() => {
    if (!editingVoucher) return;

    setForm({
      id: editingVoucher.id,
      code: editingVoucher.code,
      discountType: editingVoucher.discountType,
      discountValue: editingVoucher.discountValue,
      minOrderAmount: editingVoucher.minOrderAmount,
      maxDiscount: editingVoucher.maxDiscount?.toString() ?? "",
      expiryDate: editingVoucher.expiryDate.toISOString().slice(0, 10),
      quantity: editingVoucher.quantity,
      usedCount: editingVoucher.usedCount,
    });
  }, [editingVoucher]);

  const sortedVouchers = useMemo(() => {
    return [...vouchers].sort((a, b) => b.expiryDate.getTime() - a.expiryDate.getTime());
  }, [vouchers]);

  const resetForm = () => {
    setForm(createEmptyForm());
    setEditingId(null);
  };

  const validateForm = () => {
    const code = form.code.trim().toUpperCase();
    if (!code) {
      toast.error("Mã voucher là bắt buộc");
      return null;
    }

    if (!/^[A-Z0-9_-]{4,20}$/.test(code)) {
      toast.error("Mã voucher chỉ gồm chữ, số, _ hoặc - và dài 4-20 ký tự");
      return null;
    }

    if (!form.expiryDate) {
      toast.error("Vui lòng chọn ngày hết hạn");
      return null;
    }

    if (form.discountValue <= 0) {
      toast.error("Giá trị giảm phải lớn hơn 0");
      return null;
    }

    if (form.quantity <= 0) {
      toast.error("Số lượng phải lớn hơn 0");
      return null;
    }

    if (form.usedCount < 0) {
      toast.error("Used count không hợp lệ");
      return null;
    }

    const duplicate = vouchers.find(
      (voucher) => voucher.code.toUpperCase() === code && voucher.id !== editingId
    );

    if (duplicate) {
      toast.error("Mã voucher đã tồn tại");
      return null;
    }

    return {
      id: editingId ?? `vch_${Date.now()}`,
      code,
      discountType: form.discountType,
      discountValue: form.discountValue,
      minOrderAmount: Math.max(0, form.minOrderAmount),
      maxDiscount:
        form.discountType === "percentage" && form.maxDiscount.trim()
          ? Number(form.maxDiscount)
          : undefined,
      expiryDate: new Date(`${form.expiryDate}T23:59:59`),
      quantity: form.quantity,
      usedCount: form.usedCount,
    } satisfies Voucher;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextVoucher = validateForm();
    if (!nextVoucher) return;

    const normalized = normalizeVoucher(nextVoucher);

    setVouchers((current) => {
      const exists = current.some((voucher) => voucher.id === normalized.id);
      if (exists) {
        toast.success("Đã cập nhật voucher");
        return current.map((voucher) => (voucher.id === normalized.id ? normalized : voucher));
      }

      toast.success("Đã tạo voucher mới");
      return [normalized, ...current];
    });

    resetForm();
  };

  const handleEdit = (voucher: Voucher) => {
    setEditingId(voucher.id);
    setForm({
      id: voucher.id,
      code: voucher.code,
      discountType: voucher.discountType,
      discountValue: voucher.discountValue,
      minOrderAmount: voucher.minOrderAmount,
      maxDiscount: voucher.maxDiscount?.toString() ?? "",
      expiryDate: voucher.expiryDate.toISOString().slice(0, 10),
      quantity: voucher.quantity,
      usedCount: voucher.usedCount,
    });
  };

  const handleDelete = (voucherId: string) => {
    if (!confirm("Xác nhận xóa voucher này?")) return;

    setVouchers((current) => current.filter((voucher) => voucher.id !== voucherId));
    toast.success("Đã xóa voucher");

    if (editingId === voucherId) {
      resetForm();
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-emerald-700">Seller Console</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Quản lý mã giảm giá</h1>
          <p className="mt-2 text-sm text-slate-600">
            Tạo, chỉnh sửa và theo dõi voucher đang hoạt động trong cửa hàng.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <BadgePercent size={18} />
          {vouchers.length} voucher
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Danh sách voucher</h2>
              <p className="mt-1 text-sm text-slate-500">Danh sách hiện có và trạng thái sử dụng.</p>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Mã</th>
                    <th className="px-4 py-3 font-semibold">Loại giảm</th>
                    <th className="px-4 py-3 font-semibold">Giá trị</th>
                    <th className="px-4 py-3 font-semibold">Điều kiện</th>
                    <th className="px-4 py-3 font-semibold">Hết hạn</th>
                    <th className="px-4 py-3 font-semibold">SL</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th className="px-4 py-3 font-semibold">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {sortedVouchers.length > 0 ? (
                    sortedVouchers.map((voucher) => {
                      const status = getVoucherStatus(voucher);
                      return (
                        <tr key={voucher.id} className="align-top hover:bg-slate-50/80">
                          <td className="px-4 py-4">
                            <div className="font-semibold text-slate-900">{voucher.code}</div>
                            <div className="text-xs text-slate-500">{voucher.id}</div>
                          </td>
                          <td className="px-4 py-4 text-slate-700">
                            {voucher.discountType === "percentage" ? "Phần trăm" : "Số tiền cố định"}
                          </td>
                          <td className="px-4 py-4 text-slate-700">
                            {voucher.discountType === "percentage"
                              ? `${voucher.discountValue}%${voucher.maxDiscount ? ` (tối đa ${formatCurrency(voucher.maxDiscount)}₫)` : ""}`
                              : `${formatCurrency(voucher.discountValue)}₫`}
                          </td>
                          <td className="px-4 py-4 text-slate-700">
                            Từ {formatCurrency(voucher.minOrderAmount)}₫
                          </td>
                          <td className="px-4 py-4 text-slate-700">
                            <div className="flex items-center gap-2">
                              <CalendarDays size={14} className="text-slate-400" />
                              {formatDateTime(voucher.expiryDate)}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-slate-700">
                            {voucher.usedCount}/{voucher.quantity}
                          </td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.tone}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(voucher)}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                              >
                                <Edit2 size={15} />
                                Sửa
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(voucher.id)}
                                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
                              >
                                <Trash2 size={15} />
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="px-4 py-10 text-center text-slate-500" colSpan={8}>
                        Chưa có voucher nào.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <aside className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {editingId ? "Chỉnh sửa voucher" : "Tạo voucher mới"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Nhập đầy đủ thông tin để voucher có thể được áp dụng ở checkout.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Code</label>
              <input
                value={form.code}
                onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))}
                placeholder="FRUIT10"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm uppercase outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Loại giảm</label>
                <select
                  value={form.discountType}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      discountType: event.target.value as Voucher["discountType"],
                    }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                >
                  <option value="percentage">Phần trăm</option>
                  <option value="fixed">Số tiền cố định</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Giá trị giảm</label>
                <input
                  type="number"
                  min={1}
                  value={form.discountValue}
                  onChange={(event) => setForm((current) => ({ ...current, discountValue: Number(event.target.value) }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Min order</label>
                <input
                  type="number"
                  min={0}
                  value={form.minOrderAmount}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, minOrderAmount: Number(event.target.value) }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Ngày hết hạn</label>
                <input
                  type="date"
                  value={form.expiryDate}
                  onChange={(event) => setForm((current) => ({ ...current, expiryDate: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Số lượng</label>
                <input
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(event) => setForm((current) => ({ ...current, quantity: Number(event.target.value) }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Đã dùng</label>
                <input
                  type="number"
                  min={0}
                  value={form.usedCount}
                  onChange={(event) => setForm((current) => ({ ...current, usedCount: Number(event.target.value) }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            </div>

            {form.discountType === "percentage" ? (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Max discount</label>
                <input
                  type="number"
                  min={0}
                  value={form.maxDiscount}
                  onChange={(event) => setForm((current) => ({ ...current, maxDiscount: event.target.value }))}
                  placeholder="Không giới hạn"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <Plus size={18} />
                {editingId ? "Cập nhật voucher" : "Tạo voucher"}
              </button>

              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Hủy chỉnh sửa
                </button>
              ) : null}
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}