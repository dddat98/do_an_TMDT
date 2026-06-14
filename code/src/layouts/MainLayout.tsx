import { useState, type ReactNode } from "react";
import {
  Grid2x2,
  Menu,
  Search,
  ShoppingCart,
  UserCircle2,
  X,
  LogIn,
  LogOut,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import ChatbotWidget from "../components/chatbot/ChatbotWidget";

type MainLayoutProps = {
  children: ReactNode;
};

function MainLayout({ children }: MainLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cart } = useCart();
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-lime-50 via-white to-emerald-50 text-slate-800">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-20 lg:px-8">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600 lg:hidden"
            aria-label="Mo menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link
            to="/"
            className="shrink-0 text-xl font-extrabold tracking-tight text-emerald-600 lg:text-2xl"
          >
            FruitMart
          </Link>

          <div className="relative hidden flex-1 lg:block">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Tim kiem trai cay tuoi, combo uu dai..."
              className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />
          </div>

          <nav className="ml-auto hidden items-center gap-2 sm:flex lg:gap-3">
            <Link
              to="/categories"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
              aria-label="Danh muc"
            >
              <Grid2x2 size={20} />
            </Link>
            <Link
              to="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
              aria-label="Gio hang"
            >
              <ShoppingCart size={20} />
              {cart.totalItems > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-xs font-semibold leading-none text-white">
                  {cart.totalItems}
                </span>
              ) : null}
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to={
                    user?.role === 'admin'
                      ? '/admin'
                      : user?.role === 'seller'
                      ? '/seller/dashboard'
                      : '/wallet'
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
                  aria-label="Tai khoan"
                >
                  <UserCircle2 size={21} />
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
                >
                  <LogOut size={18} /> Dang xuat
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                <LogIn size={18} /> Dang nhap
              </Link>
            )}
          </nav>
        </div>

        <div className="border-t border-slate-100 px-4 pb-4 pt-3 lg:hidden">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Tim kiem san pham..."
              className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />
          </div>

          {isMobileMenuOpen ? (
            <nav className="mt-3 grid grid-cols-3 gap-2">
              <Link
                to="/categories"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700"
              >
                <Grid2x2 size={16} /> Danh muc
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700"
              >
                <ShoppingCart size={16} /> Gio hang
              </Link>
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                    setIsMobileMenuOpen(false);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-white"
                >
                  <LogOut size={16} /> Dang xuat
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-white"
                >
                  <LogIn size={16} /> Dang nhap
                </Link>
              )}
            </nav>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-10 pt-24 sm:px-6 lg:px-8 lg:pt-28">
        {children}
      </main>

      <footer className="border-t border-emerald-100 bg-white/85">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-slate-600 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} FruitMart. Trai cay tuoi moi ngay.</p>
          <p className="text-slate-500">Nhanh - Sach - An tam tu nong trai den nha ban</p>
        </div>
      </footer>

      <ChatbotWidget />
    </div>
  );
}

export default MainLayout;
