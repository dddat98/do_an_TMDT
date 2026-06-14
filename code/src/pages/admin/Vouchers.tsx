import { useState } from "react";
import { Search, Plus, Edit2, Trash2 } from "lucide-react";

interface Voucher {
  id: string;
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrder: number;
  maxUses: number;
  currentUses: number;
  status: "active" | "inactive";
  expiryDate: string;
}

export default function AdminVouchers() {
  const [vouchers] = useState<Voucher[]>([
    {
      id: "1",
      code: "FRUIT10",
      description: "Giảm 10% cho đơn hàng đầu tiên",
      discountType: "percentage",
      discountValue: 10,
      minOrder: 0,
      maxUses: 999,
      currentUses: 0,
      status: "active",
      expiryDate: "2099-12-31",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");

  const filteredVouchers = vouchers.filter((v) =>
    v.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản Lý Voucher</h1>
          <p className="text-slate-600 mt-1">Tổng: {vouchers.length} voucher</p>
        </div>
        <button
          onClick={() => alert("Tính năng đang phát triển")}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition"
        >
          <Plus size={20} /> Thêm Voucher
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Tìm kiếm voucher..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Mã Voucher</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Mô Tả</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Giảm Giá</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Lượt Sử Dụng</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Trạng Thái</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Hành Động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredVouchers.map((voucher) => (
              <tr key={voucher.id} className="hover:bg-slate-50 transition">
                <td className="px-6 py-4 text-sm text-slate-900 font-bold">{voucher.code}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{voucher.description}</td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {voucher.discountType === "percentage" ? `${voucher.discountValue}%` : `${voucher.discountValue.toLocaleString()}đ`}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {voucher.currentUses} / {voucher.maxUses}
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Hoạt Động</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center gap-2">
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                      <Edit2 size={18} />
                    </button>
                    <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
