import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Profile() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <div className="rounded-3xl border border-blue-100 bg-blue-50 p-10 text-center shadow-sm">
          <h1 className="text-3xl font-black text-slate-900">Chưa đăng nhập</h1>
          <p className="mt-3 text-slate-600">Vui lòng đăng nhập để xem thông tin cá nhân.</p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Thông tin cá nhân</h1>
        <p className="mt-1 text-slate-600">Xem thông tin tài khoản của bạn</p>
      </div>

      <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-slate-600">ID</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{user.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-600">Tên đầy đủ</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{user.fullName}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-600">Email</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{user.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-600">Vai trò</p>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                  user.role === "admin"
                    ? "bg-red-100 text-red-700"
                    : user.role === "seller"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {user.role === "admin" ? "👨‍💼 Quản trị viên" : user.role === "seller" ? "🛍️ Người bán" : "👤 Khách hàng"}
              </span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-600">Số điện thoại</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{user.phone || "Không có"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-600">Trạng thái</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {user.isActive ? "✅ Hoạt động" : "❌ Không hoạt động"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Điều hướng theo vai trò</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {user.role === "admin" && (
            <Link
              to="/admin"
              className="rounded-lg bg-red-600 px-4 py-3 text-center font-semibold text-white hover:bg-red-700"
            >
              Bảng điều khiển Admin
            </Link>
          )}
          {user.role === "seller" && (
            <Link
              to="/seller/dashboard"
              className="rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700"
            >
              Bảng điều khiển Người bán
            </Link>
          )}
          {user.role === "buyer" && (
            <>
              <Link
                to="/cart"
                className="rounded-lg bg-emerald-600 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-700"
              >
                Giỏ hàng
              </Link>
              <Link
                to="/orders"
                className="rounded-lg bg-emerald-600 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-700"
              >
                Đơn hàng của tôi
              </Link>
              <Link
                to="/wallet"
                className="rounded-lg bg-emerald-600 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-700"
              >
                Ví điện tử
              </Link>
            </>
          )}
          <Link to="/" className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-center font-semibold text-slate-700 hover:bg-slate-50">
            Trang chủ
          </Link>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => logout()}
          className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
