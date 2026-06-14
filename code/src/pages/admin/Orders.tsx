import { useEffect, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import orderService from "../../services/orderService";
import type { Order } from "../../types";

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const data = await orderService.getMyOrders();
      setOrders(data);
    } catch (error) {
      console.error("Failed to load orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shippingAddress?.fullName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      processing: "bg-blue-100 text-blue-800",
      shipped: "bg-purple-100 text-purple-800",
      delivered: "bg-emerald-100 text-emerald-800",
      cancelled: "bg-red-100 text-red-800",
      returned: "bg-orange-100 text-orange-800",
    };
    return colors[status] || "bg-slate-100 text-slate-800";
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "Chờ Xác Nhận",
      processing: "Đang Xử Lý",
      shipped: "Đang Giao",
      delivered: "Đã Giao",
      cancelled: "Đã Hủy",
      returned: "Đã Trả",
    };
    return labels[status] || status;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
        <p className="text-slate-600">⏳ Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quản Lý Đơn Hàng</h1>
        <p className="text-slate-600 mt-1">Tổng: {orders.length} đơn hàng</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Tìm kiếm đơn hàng..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="relative">
          <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={20} />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full pr-10 pl-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
          >
            <option value="all">Tất Cả Trạng Thái</option>
            <option value="pending">Chờ Xác Nhận</option>
            <option value="processing">Đang Xử Lý</option>
            <option value="shipped">Đang Giao</option>
            <option value="delivered">Đã Giao</option>
            <option value="cancelled">Đã Hủy</option>
            <option value="returned">Đã Trả</option>
          </select>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
          <p className="text-slate-600">Không có đơn hàng nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Mã Đơn Hàng</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Khách Hàng</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Số Lượng</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Tổng Tiền</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Trạng Thái</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Ngày Tạo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">#{order.id}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{order.shippingAddress?.fullName || "N/A"}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{order.items?.length || 0} sản phẩm</td>
                  <td className="px-6 py-4 text-sm font-medium text-emerald-600">
                    {order.finalAmount.toLocaleString("vi-VN")}₫
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
