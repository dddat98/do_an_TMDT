import { useEffect, useState } from "react";
import { Users, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

interface Stats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    // TODO: Fetch real stats from API
    setStats({
      totalUsers: 3,
      totalProducts: 4,
      totalOrders: 0,
      totalRevenue: 0,
    });
  }, []);

  const statCards = [
    {
      title: "Tổng Người Dùng",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      link: "/admin/users",
    },
    {
      title: "Tổng Sản Phẩm",
      value: stats.totalProducts,
      icon: Package,
      color: "bg-emerald-50 text-emerald-600",
      link: "/admin/products",
    },
    {
      title: "Tổng Đơn Hàng",
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: "bg-orange-50 text-orange-600",
      link: "/admin/orders",
    },
    {
      title: "Doanh Thu",
      value: `${stats.totalRevenue.toLocaleString()}đ`,
      icon: TrendingUp,
      color: "bg-purple-50 text-purple-600",
      link: "/admin/reports",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Bảng Điều Khiển Quản Trị</h1>
        <p className="text-slate-600 mt-1">Chào mừng đến với hệ thống quản lý FruitMart</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.link}
              className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">{card.title}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{card.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Hành Động Nhanh</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/users"
            className="p-4 border border-slate-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Users size={20} className="text-blue-600" />
              <span className="font-medium text-slate-700">Quản Lý Người Dùng</span>
            </div>
          </Link>

          <Link
            to="/admin/products"
            className="p-4 border border-slate-200 rounded-lg hover:border-emerald-400 hover:bg-emerald-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Package size={20} className="text-emerald-600" />
              <span className="font-medium text-slate-700">Quản Lý Sản Phẩm</span>
            </div>
          </Link>

          <Link
            to="/admin/orders"
            className="p-4 border border-slate-200 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ShoppingCart size={20} className="text-orange-600" />
              <span className="font-medium text-slate-700">Quản Lý Đơn Hàng</span>
            </div>
          </Link>

          <Link
            to="/admin/vouchers"
            className="p-4 border border-slate-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Package size={20} className="text-purple-600" />
              <span className="font-medium text-slate-700">Quản Lý Voucher</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <h3 className="font-bold text-blue-900 mb-2">Hệ Thống</h3>
          <p className="text-sm text-blue-800">FruitMart E-commerce Platform v1.0</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
          <h3 className="font-bold text-emerald-900 mb-2">Trạng Thái</h3>
          <p className="text-sm text-emerald-800">✓ Hệ thống hoạt động bình thường</p>
        </div>
      </div>
    </div>
  );
}
