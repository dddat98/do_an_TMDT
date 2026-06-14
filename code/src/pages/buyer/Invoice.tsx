import { useMemo, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, CreditCard, DollarSign, QrCode } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "../../context/CartContext";
import { useWallet } from "../../context/WalletContext";
import VoucherInput from "../../components/checkout/VoucherInput";
import QRPaymentModal from "../../components/checkout/QRPaymentModal";
import emailService from "../../services/emailService";
import orderService from "../../services/orderService";
import shippingService from "../../services/shippingService";
import { useAuth } from "../../context/AuthContext";

export default function Invoice() {
  const { cart, clearCart } = useCart();
  const { balance, withdraw } = useWallet();
  const auth = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"paypal" | "wallet" | "cod" | "qr">("cod");
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [appliedVoucherCode, setAppliedVoucherCode] = useState("");
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrOrderData, setQROrderData] = useState<any>(null);
  const [shippingFee, setShippingFee] = useState(30000);
  const [shippingDistance, setShippingDistance] = useState(0);
  const [calculatingShipping, setCalculatingShipping] = useState(false);

  const taxRate = 0.1;

  const subtotal = cart.totalPrice ?? 0;
  const tax = Math.round(subtotal * taxRate);
  const total = Math.max(0, subtotal + shippingFee + tax - voucherDiscount);
  const paypalAmount = useMemo(() => Math.max(0.01, Number((total / 25000).toFixed(2))), [total]);

  const shippingAddress = { fullName, phone, address, city, district };

  // Calculate shipping fee when address changes
  useEffect(() => {
    if (!address || !city || !district) {
      setShippingFee(30000);
      setShippingDistance(0);
      return;
    }

    const calculateShipping = async () => {
      setCalculatingShipping(true);
      try {
        const fullAddress = `${address}, ${district}, ${city}`;
        const result = await shippingService.calculateShippingFee(undefined, fullAddress);
        setShippingFee(result.fee);
        setShippingDistance(result.distance);
      } catch (error) {
        console.error("Error calculating shipping:", error);
        setShippingFee(30000);
        setShippingDistance(0);
      } finally {
        setCalculatingShipping(false);
      }
    };

    const debounceTimer = setTimeout(calculateShipping, 500);
    return () => clearTimeout(debounceTimer);
  }, [address, city, district]);

  const validate = () => {
    if (!fullName.trim()) return toast.error("Vui lòng nhập họ và tên");
    if (!phone.trim()) return toast.error("Vui lòng nhập số điện thoại");
    if (!address.trim()) return toast.error("Vui lòng nhập địa chỉ");
    if (!city.trim()) return toast.error("Vui lòng nhập tỉnh/thành phố");
    if (!district.trim()) return toast.error("Vui lòng nhập quận/huyện");
    if (cart.items.length === 0) return toast.error("Giỏ hàng đang trống");
    return true;
  };

  const handlePayment = async (method: "paypal" | "wallet" | "cod" | "qr") => {
    if (!validate()) return;
    if (!auth.isAuthenticated) return toast.error("Vui lòng đăng nhập để thanh toán");
    if (!auth.user?.id) return toast.error("Không thể xác định user ID");

    // For QR payment, show QR modal instead
    if (method === "qr") {
      setQROrderData({
        items: cart.items,
        totalAmount: subtotal,
        shippingFee,
        tax,
        discount: voucherDiscount,
        finalAmount: total,
        paymentMethod: "qr",
        shippingAddress,
        createdAt: new Date(),
      });
      setShowQRModal(true);
      return;
    }

    try {
      if (method === "wallet") {
        if (total > balance) {
          toast.error(`Ví không đủ. Cần thêm ${(total - balance).toLocaleString("vi-VN")}₫`);
          return;
        }

        const success = await withdraw(total, `Thanh toán đơn hàng${appliedVoucherCode ? ` - ${appliedVoucherCode}` : ""}`);
        if (!success) {
          toast.error("Không thể trừ tiền từ ví");
          return;
        }
      }

      const order = await orderService.createOrder({
        userId: Number(auth.user.id),
        items: cart.items,
        totalAmount: subtotal,
        shippingFee,
        tax,
        discount: voucherDiscount,
        finalAmount: total,
        status: method === "wallet" ? "paid" : "pending",
        paymentMethod: method,
        shippingAddress,
        createdAt: new Date(),
      });

      if (!order?.orderId && !order?.id) throw new Error("Không thể tạo đơn hàng");

      clearCart();
      toast.success(
        method === "wallet" ? "Thanh toán bằng ví thành công" :
        method === "cod" ? "Đơn hàng đã được đặt, thanh toán khi nhận hàng" :
        "Thanh toán thành công"
      );
      navigate("/orders");
    } catch (err: any) {
      toast.error(err?.message || "Không thể hoàn tất đơn hàng");
    }
  };

  const handleQRPaymentSuccess = async (transactionId: string) => {
    if (!auth.isAuthenticated || !auth.user?.id) {
      toast.error("Lỗi xác thực");
      return;
    }

    try {
      const order = await orderService.createOrder({
        userId: Number(auth.user.id),
        items: cart.items,
        totalAmount: subtotal,
        shippingFee,
        tax,
        discount: voucherDiscount,
        finalAmount: total,
        status: "paid",
        paymentMethod: "qr",
        shippingAddress,
        createdAt: new Date(),
      });

      if (!order?.orderId && !order?.id) throw new Error("Không thể tạo đơn hàng");

      // Send success email
      try {
        await emailService.sendOrderSuccessEmail(auth.user.email || "", {
          orderId: String(order.id || order.orderId || transactionId),
          customerName: fullName,
          totalAmount: total,
          items: cart.items.map((it) => ({
            name: it.name,
            quantity: it.quantity,
            price: it.price,
          })),
          shippingAddress: `${address}, ${district}, ${city}`,
          estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("vi-VN"),
        });
      } catch (emailError) {
        console.error("Failed to send email:", emailError);
      }

      clearCart();
      setShowQRModal(false);
      toast.success("✅ Thanh toán thành công! Đơn hàng sẽ được xử lý trong 5 phút");
      navigate("/orders");
    } catch (err: any) {
      toast.error(err?.message || "Không thể hoàn tất đơn hàng");
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <div className="rounded-3xl border border-emerald-100 bg-white p-10 text-center shadow-sm">
          <h1 className="text-3xl font-black text-slate-900">Thanh toán</h1>
          <p className="mt-3 text-slate-600">Giỏ hàng đang trống, vui lòng thêm sản phẩm trước khi thanh toán.</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Quay lại mua sắm
          </Link>
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <div className="rounded-3xl border border-blue-100 bg-blue-50 p-10 text-center shadow-sm">
          <h1 className="text-3xl font-black text-slate-900">Vui lòng đăng nhập</h1>
          <p className="mt-3 text-slate-600">Bạn cần đăng nhập để tiếp tục thanh toán.</p>
          <div className="mt-6 flex gap-3 justify-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Đăng nhập
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Đăng ký
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">Thanh toán</p>
          <h1 className="text-3xl font-black text-slate-900">Kiểm tra đơn hàng và chọn phương thức thanh toán</h1>
        </div>
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Quay lại giỏ hàng
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-slate-900">Thông tin nhận hàng</h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Họ và tên</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Số điện thoại</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Địa chỉ</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Tỉnh/Thành phố</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Quận/Huyện</label>
                <input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
          </div>

          <VoucherInput
            subtotal={subtotal}
            shippingFee={shippingFee}
            onApply={({ voucher, discountAmount, finalTotal }) => {
              setVoucherDiscount(discountAmount);
              setAppliedVoucherCode(voucher.code);
              toast.success(`Tổng sau giảm: ${finalTotal.toLocaleString("vi-VN")}₫`);
            }}
            onRemove={() => {
              setVoucherDiscount(0);
              setAppliedVoucherCode("");
            }}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-bold text-slate-900">Phương thức thanh toán</h2>
            <p className="mb-4 text-sm text-slate-500">Chọn một trong các phương thức thanh toán bên dưới.</p>

            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "qr" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"
                }`}
              >
                <input type="radio" name="pay" checked={paymentMethod === "qr"} onChange={() => setPaymentMethod("qr")} className="mt-1" />
                <div className="flex items-start gap-3">
                  <QrCode size={18} className="mt-0.5 text-emerald-600" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Thanh toán qua QR Banking</div>
                    <div className="text-xs text-slate-500">Quét mã QR hoặc nhập thông tin chuyển khoản</div>
                    <div className="text-xs text-emerald-600 font-medium">Nhanh chóng và an toàn</div>
                  </div>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "paypal" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"
                }`}
              >
                <input type="radio" name="pay" checked={paymentMethod === "paypal"} onChange={() => setPaymentMethod("paypal")} className="mt-1" />
                <div className="flex items-start gap-3">
                  <CreditCard size={18} className="mt-0.5 text-emerald-600" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">PayPal</div>
                    <div className="text-xs text-slate-500">Thanh toán an toàn qua PayPal</div>
                    <div className="text-xs text-slate-500">Tương đương: {paypalAmount.toFixed(2)} USD</div>
                  </div>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "wallet" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"
                }`}
              >
                <input type="radio" name="pay" checked={paymentMethod === "wallet"} onChange={() => setPaymentMethod("wallet")} className="mt-1" />
                <div className="flex items-start gap-3">
                  <DollarSign size={18} className="mt-0.5 text-emerald-600" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Ví điện tử</div>
                    <div className="text-xs text-slate-500">Thanh toán nhanh qua ví</div>
                    <div className="text-xs text-slate-500">Số dư hiện tại: {balance.toLocaleString("vi-VN")}₫</div>
                  </div>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "cod" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"
                }`}
              >
                <input type="radio" name="pay" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} className="mt-1" />
                <div className="flex items-start gap-3">
                  <Check size={18} className="mt-0.5 text-emerald-600" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Thanh toán khi nhận hàng (COD)</div>
                    <div className="text-xs text-slate-500">Thanh toán tại nhà khi nhận hàng</div>
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-slate-900">Hóa đơn</h2>

            <div className="space-y-3">
              {cart.items.map((it) => (
                <div key={it.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center gap-3">
                    <img src={it.image} alt={it.name} className="h-12 w-12 rounded-lg object-cover" />
                    <div>
                      <div className="text-sm font-medium text-slate-900">{it.name}</div>
                      <div className="text-xs text-slate-500">
                        {it.quantity} x {it.unit}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{(it.price * it.quantity).toLocaleString("vi-VN")}₫</div>
                </div>
              ))}
            </div>

            <hr className="my-4 border-slate-200" />

            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex items-center justify-between">
                <span>Tạm tính</span>
                <span>{subtotal.toLocaleString("vi-VN")}₫</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Phí vận chuyển {shippingDistance > 0 && `(${shippingDistance}km)`}</span>
                <span>{shippingFee.toLocaleString("vi-VN")}₫ {calculatingShipping && <span className="text-xs text-slate-500">đang tính...</span>}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Thuế (10%)</span>
                <span>{tax.toLocaleString("vi-VN")}₫</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Giảm giá</span>
                <span>-{voucherDiscount.toLocaleString("vi-VN")}₫</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">Tổng thanh toán</div>
                <div className="text-xs text-slate-500">Đã bao gồm phí ship và thuế</div>
              </div>
              <div className="text-2xl font-black text-emerald-600">{total.toLocaleString("vi-VN")}₫</div>
            </div>

            {appliedVoucherCode ? (
              <p className="mt-3 text-xs text-emerald-700">
                Đã áp dụng voucher <span className="font-semibold">{appliedVoucherCode}</span>
              </p>
            ) : null}

            {paymentMethod === "wallet" && total > balance ? (
              <p className="mt-3 text-sm font-medium text-rose-600">
                Ví không đủ. Cần thêm {(total - balance).toLocaleString("vi-VN")}₫
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Link
          to="/cart"
          className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Quay lại
        </Link>
        <button
          onClick={() => handlePayment(paymentMethod)}
          className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          Xác nhận thanh toán
        </button>
      </div>

      {/* QR Payment Modal */}
      {showQRModal && qrOrderData && auth.user && (
        <QRPaymentModal
          orderId={`ORD_${Date.now()}`}
          amount={total}
          description={`Thanh toan don hang - ${fullName}`}
          buyerEmail={auth.user.email || ""}
          buyerName={fullName}
          onSuccess={handleQRPaymentSuccess}
          onClose={() => setShowQRModal(false)}
        />
      )}
    </div>
  );
}
