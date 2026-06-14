import { useEffect, useState } from "react";
import { Search, Plus, Edit2, Trash2, Star } from "lucide-react";
import toast from "react-hot-toast";
import sellerService, { type Seller } from "../../services/sellerService";

export default function AdminSellers() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    businessName: string;
    status: "active" | "inactive" | "suspended";
  }>({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    status: "active",
  });

  useEffect(() => {
    loadSellers();
  }, []);

  const loadSellers = async () => {
    setIsLoading(true);
    try {
      const data = await sellerService.getAllSellers();
      setSellers(data);
    } catch (error) {
      toast.error("Không thể tải danh sách người bán");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSellers = sellers.filter(
    (seller) =>
      seller.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ name: "", email: "", phone: "", businessName: "", status: "active" });
    setShowModal(true);
  };

  const handleEdit = (seller: Seller) => {
    setEditingId(seller.id);
    setFormData({
      name: seller.name,
      email: seller.email,
      phone: seller.phone || "",
      businessName: seller.businessName || "",
      status: seller.status as "active" | "inactive" | "suspended",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        const updated = await sellerService.updateSeller(editingId, formData);
        setSellers(sellers.map((s) => (s.id === editingId ? updated : s)));
        toast.success("✅ Cập nhật người bán thành công");
      } else {
        const newSeller = await sellerService.createSeller({
          ...formData,
          rating: 5,
          totalOrders: 0,
        });
        setSellers([...sellers, newSeller]);
        toast.success("✅ Thêm người bán thành công");
      }
      setShowModal(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Lỗi khi lưu");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn chắc chắn muốn xóa người bán này?")) return;

    try {
      await sellerService.deleteSeller(id);
      setSellers(sellers.filter((s) => s.id !== id));
      toast.success("✅ Xóa người bán thành công");
    } catch (error) {
      toast.error("Lỗi khi xóa người bán");
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: "bg-emerald-100 text-emerald-800",
      inactive: "bg-slate-100 text-slate-800",
      suspended: "bg-orange-100 text-orange-800",
    };
    return colors[status] || "bg-slate-100 text-slate-800";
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
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản Lý Người Bán</h1>
          <p className="text-slate-600 mt-1">Tổng: {sellers.length} người bán</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition"
        >
          <Plus size={20} /> Thêm Người Bán
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Tìm kiếm theo tên hoặc email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Table */}
      {filteredSellers.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
          <p className="text-slate-600">Không có người bán nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Tên</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Tên Cửa Hàng</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Đơn Hàng</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Đánh Giá</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Trạng Thái</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Hành Động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSellers.map((seller) => (
                <tr key={seller.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 text-sm text-slate-900 font-medium">{seller.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{seller.email}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{seller.businessName || "-"}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{seller.totalOrders}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-medium text-slate-900">{seller.rating.toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(seller.status)}`}>
                      {seller.status === "active" ? "Hoạt Động" : seller.status === "inactive" ? "Không Hoạt Động" : "Bị Khóa"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(seller)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Chỉnh sửa"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(seller.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Xóa"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {editingId ? "Chỉnh Sửa Người Bán" : "Thêm Người Bán Mới"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tên *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập tên"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Số Điện Thoại</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập số điện thoại"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tên Cửa Hàng</label>
                <input
                  type="text"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập tên cửa hàng"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Trạng Thái</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">Hoạt Động</option>
                  <option value="inactive">Không Hoạt Động</option>
                  <option value="suspended">Bị Khóa</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                disabled={isSaving}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-900 rounded-lg hover:bg-slate-50 font-medium transition disabled:bg-slate-100"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition disabled:bg-slate-400"
              >
                {isSaving ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
