import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  X,
  Home,
  Users,
  ShoppingCart,
  Package,
  Tag,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import ProtectedRoute from "../routes/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

type Props = { children: ReactNode };

const menu = [
  { name: "Dashboard", to: "/admin", icon: Home },
  { name: "Quản lý Người dùng", to: "/admin/users", icon: Users },
  { name: "Quản lý Người bán", to: "/admin/sellers", icon: Users },
  { name: "Quản lý Sản phẩm", to: "/admin/products", icon: Package },
  { name: "Quản lý Đơn hàng", to: "/admin/orders", icon: ShoppingCart },
  { name: "Quản lý Voucher", to: "/admin/vouchers", icon: Tag },
  { name: "Báo cáo & Thống kê", to: "/admin/reports", icon: BarChart3 },
  { name: "Cài đặt Hệ thống", to: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-20 w-64 bg-gradient-to-b from-blue-900 to-blue-800 border-r border-blue-700 transform transition-transform duration-200 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex h-20 items-center gap-3 border-b border-blue-700 px-4">
          <div className="rounded-md bg-blue-400 p-2 text-white">
            <BarChart3 size={24} />
          </div>
          <div>
            <div className="text-sm font-bold text-white">FruitMart Admin</div>
            <div className="text-xs text-blue-200">Quản trị hệ thống</div>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setIsOpen(false)} aria-label="Close menu">
            <X className="text-white" size={20} />
          </button>
        </div>

        <nav className="px-2 py-4">
          <ul className="space-y-1">
            {menu.map((m) => (
              <li key={m.to}>
                <Link
                  to={m.to}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  <m.icon size={18} className="text-blue-300" />
                  <span className="font-medium">{m.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-blue-700 bg-blue-900 p-4">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
          >
            <LogOut size={18} className="text-blue-300" />
            <span className="font-medium">Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Content area */}
      <div className="flex flex-1 flex-col lg:ml-64">
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
          <button
            className="inline-flex items-center gap-2 rounded-md bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 lg:hidden hover:bg-blue-100"
            onClick={() => setIsOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
            Menu
          </button>

          <div className="hidden lg:flex items-center gap-3 ml-auto">
            <div className="text-right">
              <div className="text-sm font-semibold text-slate-900">{user?.fullName || "Admin"}</div>
              <div className="text-xs text-slate-500">Quản trị viên</div>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
              A
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-80px)] p-6">{children}</main>
      </div>
    </div>
  );
}

export function AdminProtectedRoute({ children }: Props) {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}
