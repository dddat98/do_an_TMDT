import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, AlertCircle, CheckCircle, Clock, DollarSign } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import returnService from "../../services/returnService";
import type { Order, ReturnInfo } from "../../types";

export default function Returns() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [returnStatuses, setReturnStatuses] = useState<Record<string, ReturnInfo>>({});

  useEffect(() => {
    if (!auth.isAuthenticated || !auth.user?.id) {
      toast.error("Vui lòng đăng nhập để xem hoàn trả");
      navigate("/login");
      return;
    }

    loadReturnableOrders();
  }, [auth, navigate]);

  const loadReturnableOrders = async () => {
    setIsLoading(true);
    try {
      const returnableOrders = await returnService.getReturnableOrders(
        Number(auth.user?.id)
      );
      setOrders(returnableOrders);

      // Load return status for each order
      const statuses: Record<string, ReturnInfo> = {};
      for (const order of returnableOrders) {
        const status = await returnService.getReturnStatus(
          String(order.id || order.orderId)
        );
        statuses[String(order.id || order.orderId)] = status;
      }
      setReturnStatuses(statuses);
    } catch (error) {
      console.error("Error loading returnable orders:", error);
      toast.error("Không thể tải danh sách hoàn trả");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReturnClick = (order: Order) => {
    setSelectedOrder(order);
    setShowReturnForm(true);
  };

  const handleSubmitReturn = async () => {
    if (!selectedOrder || !returnReason.trim()) {
      toast.error("Vui lòng nhập lý do hoàn trả");
      return;
    }

    setSubmittingReturn(true);
    try {
      const orderId = String(selectedOrder.id || selectedOrder.orderId);
      const result = await returnService.requestReturn(orderId, returnReason);

      // Update status
      const status = await returnService.getReturnStatus(orderId);
      setReturnStatuses((prev) => ({
        ...prev,
        [orderId]: status,
      }));

      // Update order list
      setOrders((prev) =>
        prev.map((o) =>
          (o.id === selectedOrder.id || o.orderId === selectedOrder.orderId)
            ? result
            : o
        )
      );

      toast.success("Yêu cầu hoàn trả đã được gửi. Chúng tôi sẽ xử lý trong 24 giờ.");
      setShowReturnForm(false);
      setReturnReason("");
      setSelectedOrder(null);
    } catch (error: any) {
      toast.error(
        error?.message || "Không thể gửi yêu cầu hoàn trả"
      );
    } finally {
      setSubmittingReturn(false);
    }
  };

  const getReturnStatusBadge = (
    status: "none" | "requesting" | "approved" | "shipped_back" | "refunded"
  ) => {
    switch (status) {
      case "none":
        return (
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
            Chưa hoàn trả
          </span>
        );
      case "requesting":
        return (
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
            ⏳ Đang xử lý
          </span>
        );
      case "approved":
        return (
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
            ✓ Đã duyệt
          </span>
        );
      case "shipped_back":
        return (
          <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
            📦 Đang gửi hoàn
          </span>
        );
      case "refunded":
        return (
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
            ✓ Đã hoàn tiền
          </span>
        );
      default:
        return null;
    }
  };

  const getDaysRemaining = (deliveryDate: Date | string | undefined) => {
    if (!deliveryDate) return 0;
    const delivery = new Date(deliveryDate);
    const now = new Date();
    const daysSinceDelivery = Math.floor(
      (now.getTime() - delivery.getTime()) / (1000 * 60 * 60 * 24)
    );
    return Math.max(0, returnService.RETURN_WINDOW_DAYS - daysSinceDelivery);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate("/orders")}
            className="p-2 hover:bg-slate-200 rounded-lg transition"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Hoàn Trả Hàng</h1>
            <p className="text-slate-600 mt-1">
              Quản lý các yêu cầu hoàn trả sản phẩm của bạn
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <Package className="mx-auto mb-4 text-slate-400" size={48} />
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              Không có đơn hàng để hoàn trả
            </h2>
            <p className="text-slate-600">
              Bạn chỉ có thể hoàn trả các đơn hàng đã giao trong vòng{" "}
              {returnService.RETURN_WINDOW_DAYS} ngày
            </p>
            <button
              onClick={() => navigate("/orders")}
              className="mt-6 inline-block px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
            >
              Xem Tất Cả Đơn Hàng
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const orderId = String(order.id || order.orderId);
              const status = returnStatuses[orderId];
              const daysLeft = getDaysRemaining(order.deliveryDate);

              return (
                <div
                  key={orderId}
                  className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        Đơn hàng #{orderId}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        Giao lúc:{" "}
                        {order.deliveryDate
                          ? new Date(order.deliveryDate).toLocaleDateString("vi-VN")
                          : "Chưa giao"}
                      </p>
                    </div>
                    {getReturnStatusBadge(status?.returnStatus || "none")}
                  </div>

                  {/* Order Items */}
                  <div className="mb-4 pb-4 border-b border-slate-200">
                    {order.items.map((item) => (
                      <div
                        key={`${item.id}-${item.productId}`}
                        className="flex gap-3 py-2"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-sm text-slate-600">
                            x{item.quantity} × {item.price.toLocaleString("vi-VN")}₫
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="text-sm text-slate-600">Tổng tiền</p>
                      <p className="text-lg font-bold text-slate-900">
                        {order.finalAmount.toLocaleString("vi-VN")}₫
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Thời gian hoàn trả còn lại</p>
                      <p
                        className={`text-lg font-bold ${
                          daysLeft === 0 ? "text-red-600" : "text-emerald-600"
                        }`}
                      >
                        {daysLeft} ngày
                      </p>
                    </div>
                  </div>

                  {/* Return Status Details */}
                  {status && status.returnStatus !== "none" && (
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-blue-600" />
                          <p className="text-sm text-slate-700">
                            <span className="font-semibold">Lý do:</span>{" "}
                            {status.returnReason || "Không xác định"}
                          </p>
                        </div>
                        {status.returnRequestDate && (
                          <p className="text-xs text-slate-600 ml-6">
                            Yêu cầu lúc:{" "}
                            {new Date(status.returnRequestDate).toLocaleDateString(
                              "vi-VN"
                            )}
                          </p>
                        )}
                        {status.returnApprovedDate && (
                          <div className="flex items-center gap-2 ml-0">
                            <CheckCircle size={16} className="text-emerald-600" />
                            <p className="text-sm text-slate-700">
                              Duyệt vào:{" "}
                              {new Date(status.returnApprovedDate).toLocaleDateString(
                                "vi-VN"
                              )}
                            </p>
                          </div>
                        )}
                        {status.estimatedRefundDate && (
                          <div className="flex items-center gap-2 ml-0">
                            <DollarSign size={16} className="text-emerald-600" />
                            <p className="text-sm text-slate-700">
                              Dự kiến hoàn tiền:{" "}
                              {new Date(status.estimatedRefundDate).toLocaleDateString(
                                "vi-VN"
                              )}
                            </p>
                          </div>
                        )}
                        {status.refundAmount && (
                          <p className="text-sm font-semibold text-emerald-700 ml-6">
                            Số tiền hoàn lại:{" "}
                            {status.refundAmount.toLocaleString("vi-VN")}₫
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  {status?.returnStatus === "none" && daysLeft > 0 && (
                    <button
                      onClick={() => handleReturnClick(order)}
                      className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                    >
                      Yêu Cầu Hoàn Trả
                    </button>
                  )}
                  {daysLeft === 0 && status?.returnStatus === "none" && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <AlertCircle size={16} className="text-red-600" />
                      <p className="text-sm text-red-700">
                        Hết thời gian hoàn trả. Bạn không thể hoàn trả đơn hàng này nữa.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Return Form Modal */}
      {showReturnForm && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Yêu Cầu Hoàn Trả - Đơn #{selectedOrder.id || selectedOrder.orderId}
            </h2>

            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 <span className="font-semibold">Lưu ý:</span> Bạn sẽ cần gửi hàng hoàn trả về warehouse của chúng tôi. Chúng tôi sẽ cấp link gửi chứng từ miễn phí.
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Lý do hoàn trả *
              </label>
              <textarea
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="VD: Sản phẩm bị hư hỏng, không giống như mô tả, giao nhầm..."
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                rows={4}
              />
              <p className="text-xs text-slate-500 mt-2">
                Vui lòng mô tả chi tiết lý do hoàn trả
              </p>
            </div>

            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-900">
                <span className="font-semibold">Chính sách hoàn trả:</span>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Miễn phí vận chuyển hoàn hàng</li>
                  <li>Xử lý yêu cầu trong 24 giờ</li>
                  <li>Hoàn tiền trong 7 ngày kể từ khi nhân được hàng</li>
                </ul>
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReturnForm(false);
                  setReturnReason("");
                  setSelectedOrder(null);
                }}
                disabled={submittingReturn}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-900 rounded-lg hover:bg-slate-50 font-medium transition disabled:bg-slate-100"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmitReturn}
                disabled={submittingReturn || !returnReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition disabled:bg-slate-400"
              >
                {submittingReturn ? "⏳ Đang gửi..." : "Gửi Yêu Cầu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
