import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  X,
  Home,
  Plus,
  Box,

  FileText,
  Tag,
  BarChart2,
  CreditCard,
  Settings,
  User,
} from "lucide-react";
import ProtectedRoute from "../routes/ProtectedRoute";
import { useAuth } from "../context/AuthContext";

type Props = { children: ReactNode };

const menu = [
  { name: "Dashboard", to: "/seller/dashboard", icon: Home },
  { name: "📝 Đăng Bài", to: "/seller/add-product", icon: Plus, highlight: true },
  { name: "Quản lý sản phẩm", to: "/seller/products", icon: Box },
  { name: "Đơn hàng", to: "/seller/orders", icon: FileText },
  { name: "Mã giảm giá", to: "/seller/vouchers", icon: Tag },
  { name: "Doanh thu", to: "/seller/revenue", icon: BarChart2 },
  { name: "Rút tiền", to: "/seller/withdraw", icon: CreditCard },
  { name: "Cài đặt", to: "/seller/settings", icon: Settings },
];

export default function SellerLayout({ children }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-20 w-full bg-white border-b border-slate-100 lg:static lg:w-64 lg:border-r lg:border-b-0 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} transform transition-transform duration-200`}>
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-4">
          <div className="rounded-md bg-emerald-600 p-2 text-white">
            <User size={20} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{user?.fullName || "Seller"}</div>
            <div className="text-xs text-slate-500">Người bán</div>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setIsOpen(false)} aria-label="Close menu">
            <X />
          </button>
        </div>

        <nav className="px-2 py-4">
          <ul className="space-y-1">
            {menu.map((m: any) => (
              <li key={m.to}>
                <Link
                  to={m.to}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    m.highlight
                      ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                      : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <m.icon size={18} />
                  <span>{m.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Content area */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-slate-100 bg-white px-4">
          <button className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700 lg:hidden" onClick={() => setIsOpen((s) => !s)} aria-label="Open menu">
            <Menu />
            Menu
          </button>

          <div className="ml-2 text-sm text-slate-600">Bảng điều khiển Người bán</div>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700 sm:flex">
              <div className="text-xs text-slate-500">Xin chào,</div>
              <div className="font-semibold text-slate-900">{user?.fullName || "Seller"}</div>
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-64px)] p-6">{children}</main>
      </div>
    </div>
  );
}

export function SellerProtectedRoute({ children }: Props) {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerLayout>{children}</SellerLayout>
    </ProtectedRoute>
  );
}
