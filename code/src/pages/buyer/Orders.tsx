import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import orderService from "../../services/orderService";
import type { Order } from "../../types";

function statusColor(status: Order["status"]) {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    case "paid":
      return "bg-blue-100 text-blue-800";
    case "shipping":
      return "bg-indigo-100 text-indigo-800";
    case "delivered":
      return "bg-emerald-100 text-emerald-800";
    case "cancelled":
      return "bg-rose-100 text-rose-800";
    case "returned":
      return "bg-slate-100 text-slate-800";
    default:
      return "bg-slate-100 text-slate-800";
  }
}

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    setLoading(true);
    orderService
      .getMyOrders()
      .then((res) => setOrders(res))
      .catch(() => toast.error("Không thể tải đơn hàng"))
      .finally(() => setLoading(false));
  }, []);

  const showDetails = (o: Order) => {
    setSelected(o);
    void loadPayments(o.id || o.orderId as string);
  };
  const closeDetails = () => setSelected(null);
  const [payments, setPayments] = useState<any[]>([]);

  const loadPayments = async (orderId: string) => {
    try {
      const rows = await orderService.getPaymentsForOrder(orderId);
      setPayments(rows);
    } catch {
      setPayments([]);
    }
  };

  const requestReturn = () => {
    navigate("/orders/returns");
  };

  const cancelOrder = async (orderId: string) => {
    if (!confirm("Bạn có chắc muốn hủy đơn hàng này?")) return;

    try {
      await orderService.cancelOrder(orderId);
      setOrders((s) => s.map((o) => (o.id === orderId ? { ...o, status: "cancelled" } : o)));
      toast.success("Đơn hàng đã được hủy");
      if (selected?.id === orderId) setSelected({ ...selected, status: "cancelled" });
    } catch {
      toast.error("Không thể hủy đơn hàng");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Lịch sử đơn hàng</h1>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        {loading ? (
          <div className="py-8 text-center text-slate-600">Đang tải...</div>
        ) : orders.length === 0 ? (
          <div className="py-8 text-center text-slate-600">Bạn chưa có đơn hàng nào</div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-4 rounded-md border p-3">
                <div>
                  <div className="flex items-center gap-3">
                    <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${statusColor(o.status)}`}>
                      {o.status}
                    </div>
                    <div className="text-sm text-slate-600">{new Date(o.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="mt-2 text-sm">
                    <div className="font-medium text-slate-900">Mã đơn: {o.id}</div>
                    <div className="text-slate-600">Số sản phẩm: {o.items.length} • Tổng: {o.finalAmount.toLocaleString("vi-VN")}₫</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={() => showDetails(o)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">Chi tiết</button>
                  {o.status === "pending" || o.status === "paid" ? (
                    <button onClick={() => cancelOrder(o.id || o.orderId as string)} className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-700 hover:bg-orange-100">Hủy đơn</button>
                  ) : null}
                  {o.status === "delivered" ? (
                    <button onClick={() => requestReturn(o.id || o.orderId as string)} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 hover:bg-rose-100">Yêu cầu hoàn trả</button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="mx-4 max-w-2xl rounded-lg bg-white p-6">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Chi tiết đơn hàng</h2>
              <button onClick={closeDetails} className="text-slate-500">Đóng</button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <div><strong>Mã đơn:</strong> {selected.id}</div>
              <div><strong>Trạng thái:</strong> <span className={`rounded-full px-2 py-1 ${statusColor(selected.status)}`}>{selected.status}</span></div>
              <div><strong>Ngày:</strong> {new Date(selected.createdAt).toLocaleString()}</div>

              <div className="mt-3">
                <h3 className="font-medium">Sản phẩm</h3>
                <div className="mt-2 space-y-2">
                  {selected.items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={it.image} alt={it.name} className="h-12 w-12 rounded-md object-cover" />
                        <div>
                          <div className="font-medium text-slate-900">{it.name}</div>
                          <div className="text-xs text-slate-500">{it.quantity} x {it.unit}</div>
                        </div>
                      </div>
                      <div className="text-sm font-medium">{(it.price * it.quantity).toLocaleString("vi-VN")}₫</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-medium">Thanh toán</h3>
                <div className="mt-2 space-y-2 text-sm text-slate-700">
                  {payments.length === 0 ? (
                    <div className="text-slate-500">Không có bản ghi thanh toán</div>
                  ) : (
                    payments.map((p) => (
                      <div key={p.id} className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{p.method?.toUpperCase() ?? p.paymentMethod}</div>
                          <div className="text-xs text-slate-500">{p.transactionId || p.transaction_id}</div>
                        </div>
                        <div className="text-sm font-medium">{Number(p.amount).toLocaleString('vi-VN')}₫</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <div className="flex items-center justify-between"><span>Tạm tính</span><span>{selected.totalAmount.toLocaleString("vi-VN")}₫</span></div>
                <div className="flex items-center justify-between"><span>Phí vận chuyển</span><span>{selected.shippingFee.toLocaleString("vi-VN")}₫</span></div>
                <div className="flex items-center justify-between"><span>Thuế</span><span>{selected.tax.toLocaleString("vi-VN")}₫</span></div>
                <div className="flex items-center justify-between"><span>Giảm giá</span><span>-{selected.discount.toLocaleString("vi-VN")}₫</span></div>
                <div className="flex items-center justify-between font-semibold text-slate-900"><span>Tổng</span><span>{selected.finalAmount.toLocaleString("vi-VN")}₫</span></div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                {selected.status === "pending" || selected.status === "paid" ? (
                  <button onClick={() => { closeDetails(); cancelOrder(selected.id || selected.orderId as string); }} className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2 text-sm text-orange-700 hover:bg-orange-100">Hủy đơn</button>
                ) : null}
                {selected.status === "delivered" ? (
                  <button onClick={() => { closeDetails(); requestReturn(selected.id || selected.orderId as string); }} className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 hover:bg-rose-100">Yêu cầu hoàn trả</button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
