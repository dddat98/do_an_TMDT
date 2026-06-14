import { ArrowRight, Package, Truck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CartItem from "../../components/cart/CartItem";
import { useCart } from "../../context/CartContext";

function Cart() {
  const navigate = useNavigate();
  const { cart, updateItem, removeItem, applyDiscount, discountPercent } = useCart();

  const shippingFee = 30000; // Fixed shipping for demo
  const subtotal = cart.totalPrice;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const total = subtotal - discountAmount + shippingFee;
  const invoiceSnapshot = {
    items: cart.items,
    subtotal,
    shippingFee,
    discountPercent,
    discountAmount,
    total,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-800">Giỏ hàng của bạn</h1>
        <p className="mt-1 text-slate-500">{cart.totalItems} sản phẩm</p>
      </div>

      {cart.items.length === 0 ? (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-12 text-center">
          <Package size={48} className="mx-auto mb-4 text-emerald-600" />
          <h2 className="text-xl font-bold text-slate-800">Giỏ hàng trống</h2>
          <p className="mt-2 text-slate-600">Hãy thêm sản phẩm để tiếp tục mua sắm</p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Quay lại mua sắm
            <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdate={updateItem}
                onRemove={removeItem}
              />
            ))}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800">Tóm tắt đơn hàng</h2>

              <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Tổng số lượng</span>
                  <span className="font-semibold text-slate-800">{cart.totalItems} sp</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tổng tiền hàng</span>
                  <span className="font-semibold text-slate-800">
                    {new Intl.NumberFormat("vi-VN").format(subtotal)}d
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Phí vận chuyển</span>
                  <span className="font-semibold text-emerald-600">
                    +{new Intl.NumberFormat("vi-VN").format(shippingFee)}d
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Truck size={16} className="text-emerald-600" />
                  <span className="text-xs text-slate-500">Giao hôm nay hoặc mai</span>
                </div>
              </div>

              {discountPercent > 0 && (
                <div className="mt-4 border-t border-slate-200 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Giảm {discountPercent}%</span>
                    <span className="font-semibold text-rose-600">
                      -{new Intl.NumberFormat("vi-VN").format(discountAmount)}d
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-800">Mã giảm giá</h3>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Nhập mã..."
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={() => applyDiscount(10)}
                  className="rounded-lg bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-200"
                >
                  Áp dụng
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">Mã: FRUIT30 (demo: -10%)</p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-lime-50 p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-lg font-bold text-slate-800">Tổng thanh toán</span>
                <span className="text-2xl font-black text-emerald-600">
                  {new Intl.NumberFormat("vi-VN").format(total)}d
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/invoice", { state: { invoice: invoiceSnapshot } })}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700"
              >
                Tiếp tục thanh toán
                <ArrowRight size={18} />
              </button>

              <Link
                to="/"
                className="mt-2 flex w-full items-center justify-center text-sm font-semibold text-emerald-600 hover:underline"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
