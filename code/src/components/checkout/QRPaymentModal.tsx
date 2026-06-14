import { useState, useEffect } from "react";
import { QrCode, Copy, Check, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import qrPaymentService, { type QRPaymentSession } from "../../services/qrPaymentService";

type Props = {
  orderId: string;
  amount: number;
  description: string;
  buyerEmail: string;
  buyerName: string;
  onSuccess?: (transactionId: string) => void;
  onClose?: () => void;
};

export default function QRPaymentModal({
  orderId,
  amount,
  description,
  buyerEmail,
  buyerName,
  onSuccess,
  onClose,
}: Props) {
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<QRPaymentSession | null>(null);
  const [copied, setCopied] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    initializeSession();
  }, []);

  const initializeSession = async () => {
    setIsLoading(true);
    try {
      const qrSession = await qrPaymentService.createQRPaymentSession(
        orderId,
        amount,
        description
      );
      setSession(qrSession);
    } catch (error) {
      toast.error("Không thể tạo phiên thanh toán QR");
      onClose?.();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyAccountNumber = () => {
    if (session?.accountNumber) {
      navigator.clipboard.writeText(session.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Đã sao chép số tài khoản");
    }
  };

  const handleConfirmPayment = async () => {
    if (!transactionId.trim()) {
      toast.error("Vui lòng nhập mã giao dịch");
      return;
    }

    setIsConfirming(true);
    try {
      const success = await qrPaymentService.confirmPayment(
        session?.sessionId || "",
        transactionId,
        buyerEmail,
        buyerName
      );

      if (success) {
        toast.success("✅ Xác nhận thanh toán thành công");
        onSuccess?.(transactionId);
      } else {
        toast.error("Không thể xác nhận thanh toán");
      }
    } catch (error) {
      toast.error("Lỗi khi xác nhận thanh toán");
    } finally {
      setIsConfirming(false);
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <p className="text-slate-600">⏳ Đang tạo mã QR...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-emerald-100 p-3 rounded-full">
            <QrCode className="text-emerald-600" size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Thanh toán bằng QR</h2>
        </div>

        {/* QR Code Display */}
        <div className="mb-6 p-4 bg-slate-50 rounded-xl text-center">
          <img
            src={session.qrCode}
            alt="QR Code"
            className="w-48 h-48 mx-auto mb-3"
          />
          <p className="text-sm text-slate-600">Quét mã QR để chuyển khoản</p>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-slate-500 font-medium">HOẶC</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {/* Bank Details */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
          <div className="mb-4">
            <div className="text-xs text-slate-600 uppercase font-semibold mb-2">Thông tin ngân hàng</div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-600 mb-1">Ngân hàng</p>
                <p className="text-sm font-semibold text-slate-900">{session.accountName}</p>
              </div>

              <div>
                <p className="text-xs text-slate-600 mb-1">Số tài khoản</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono font-semibold text-slate-900">
                    {session.accountNumber}
                  </p>
                  <button
                    onClick={handleCopyAccountNumber}
                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                    title="Sao chép"
                  >
                    {copied ? (
                      <Check size={16} />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-600 mb-1">Chủ tài khoản</p>
                <p className="text-sm font-semibold text-slate-900">
                  {session.accountName}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-600 mb-1">Số tiền</p>
                <p className="text-lg font-bold text-emerald-600">
                  {session.amount.toLocaleString("vi-VN")}₫
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-600 mb-1">Nội dung chuyển khoản</p>
                <p className="text-sm font-mono text-slate-900 break-words">
                  {session.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info Alert */}
        <div className="mb-6 flex gap-3 p-4 bg-amber-50 border border-amber-100 rounded-lg">
          <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
          <div className="text-sm text-amber-800">
            <p className="font-semibold mb-1">Lưu ý:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Hãy chắc chắn số tiền và nội dung chuyển khoản chính xác</li>
              <li>Sau khi chuyển khoản, vui lòng nhập mã giao dịch bên dưới</li>
              <li>Đơn hàng sẽ được xác nhận sau 5-10 phút</li>
            </ul>
          </div>
        </div>

        {/* Transaction ID Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Mã giao dịch / Reference *
          </label>
          <input
            type="text"
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="VD: 230518123456 hoặc IBFT20230518..."
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-xs text-slate-500 mt-2">
            Mã giao dịch có thể tìm thấy trong email xác nhận hoặc trên ứng dụng ngân hàng của bạn
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isConfirming}
            className="flex-1 px-4 py-2 border border-slate-300 text-slate-900 rounded-lg hover:bg-slate-50 font-medium transition disabled:bg-slate-100"
          >
            Hủy
          </button>
          <button
            onClick={handleConfirmPayment}
            disabled={isConfirming || !transactionId.trim()}
            className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition disabled:bg-slate-400"
          >
            {isConfirming ? "⏳ Xác nhận..." : "✅ Xác nhận thanh toán"}
          </button>
        </div>
      </div>
    </div>
  );
}
