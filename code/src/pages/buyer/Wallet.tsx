import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CreditCard, History, Landmark, Wallet as WalletIcon, X } from "lucide-react";
import toast from "react-hot-toast";
import { useWallet } from "../../context/WalletContext";
import type { Transaction } from "../../types";

const formatCurrency = (value: number) => value.toLocaleString("vi-VN");

function transactionBadge(type: Transaction["type"]) {
  switch (type) {
    case "deposit":
      return "bg-emerald-100 text-emerald-700";
    case "payment":
      return "bg-blue-100 text-blue-700";
    case "refund":
      return "bg-violet-100 text-violet-700";
    case "withdraw":
      return "bg-rose-100 text-rose-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export default function WalletPage() {
  const { balance, transactions, deposit } = useWallet();
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [amount, setAmount] = useState(100000);
  const [method, setMethod] = useState<"paypal" | "fake">("paypal");

  const recentTransactions = useMemo(() => transactions.slice(0, 8), [transactions]);

  const handleDeposit = () => {
    const normalizedAmount = Math.round(Number(amount));
    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      toast.error("Vui lòng nhập số tiền hợp lệ");
      return;
    }

    const label = method === "paypal" ? "Nạp tiền qua PayPal (mock)" : "Nạp tiền thủ công";
    deposit(normalizedAmount, label);
    toast.success(`Đã nạp ${formatCurrency(normalizedAmount)}₫ vào ví`);
    setIsDepositOpen(false);
  };

  const handleWithdraw = () => {
    toast("Rút tiền sẽ được mở cho seller ở giai đoạn sau", {
      icon: "ℹ️",
    });
  };

  return (
    <div className="mx-auto max-w-6xl py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-emerald-700">Ví điện tử</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Quản lý số dư và giao dịch
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Theo dõi số dư, nạp tiền nhanh và xem lịch sử giao dịch trực tiếp từ ví của bạn.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setIsDepositOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition hover:-translate-y-0.5 hover:bg-emerald-700"
          >
            <ArrowUpRight size={18} />
            Nạp tiền
          </button>

          <button
            type="button"
            onClick={handleWithdraw}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-rose-700"
          >
            <ArrowDownLeft size={18} />
            Rút tiền
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="overflow-hidden rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-emerald-600 via-emerald-500 to-lime-500 p-8 text-white shadow-2xl shadow-emerald-100">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-emerald-50/85">Current Balance</p>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-5xl font-black tracking-tight sm:text-6xl">
                  {formatCurrency(balance)}
                </span>
                <span className="pb-2 text-lg font-semibold text-emerald-50">₫</span>
              </div>
              <p className="mt-3 max-w-md text-sm leading-6 text-emerald-50/90">
                Số dư hiện tại được đồng bộ và lưu trên trình duyệt bằng localStorage.
              </p>
            </div>

            <div className="rounded-3xl bg-white/15 p-4 backdrop-blur">
              <WalletIcon size={34} />
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-50/80">Tổng giao dịch</p>
              <p className="mt-2 text-2xl font-bold">{transactions.length}</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-50/80">Nạp gần đây</p>
              <p className="mt-2 text-2xl font-bold">{transactions.filter((item) => item.type === "deposit").length}</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-50/80">Hoàn tiền</p>
              <p className="mt-2 text-2xl font-bold">{transactions.filter((item) => item.type === "refund").length}</p>
            </div>
          </div>
        </section>

        <aside className="space-y-4 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
              <CreditCard size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Nạp tiền nhanh</h2>
              <p className="text-sm text-slate-500">Mở modal để chọn PayPal hoặc form giả.</p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <History size={18} />
              Giao dịch gần nhất được sắp xếp mới nhất lên đầu.
            </div>
            <div className="mt-4 space-y-3">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-start justify-between gap-4 rounded-2xl bg-white p-3 shadow-sm">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{transaction.description}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(transaction.createdAt).toLocaleString("vi-VN")}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${transactionBadge(transaction.type)}`}>
                        {transaction.type}
                      </span>
                      <p className="mt-2 text-sm font-bold text-slate-900">
                        {transaction.type === "withdraw" || transaction.type === "payment" ? "-" : "+"}
                        {formatCurrency(transaction.amount)}₫
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-5 text-sm text-slate-500">
                  Chưa có giao dịch nào.
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleWithdraw}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-500"
          >
            <Landmark size={18} />
            Rút tiền dành cho seller - sắp ra mắt
          </button>
        </aside>
      </div>

      <section className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Lịch sử giao dịch</h2>
            <p className="mt-1 text-sm text-slate-500">Bảng dữ liệu đầy đủ của ví điện tử.</p>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Loại</th>
                  <th className="px-4 py-3 font-semibold">Mô tả</th>
                  <th className="px-4 py-3 font-semibold">Số tiền</th>
                  <th className="px-4 py-3 font-semibold">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {transactions.length > 0 ? (
                  transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{transaction.id}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${transactionBadge(transaction.type)}`}>
                          {transaction.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{transaction.description}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {transaction.type === "withdraw" || transaction.type === "payment" ? "-" : "+"}
                        {formatCurrency(transaction.amount)}₫
                      </td>
                      <td className="px-4 py-3 text-slate-500">{new Date(transaction.createdAt).toLocaleString("vi-VN")}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-4 py-8 text-center text-slate-500" colSpan={5}>
                      Chưa có giao dịch nào trong ví.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {isDepositOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Nạp tiền vào ví</h3>
                <p className="mt-1 text-sm text-slate-500">Chọn cách nạp PayPal hoặc mô phỏng form nhanh.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsDepositOpen(false)}
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Số tiền nạp</label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={amount}
                  onChange={(event) => setAmount(Number(event.target.value))}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Phương thức</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setMethod("paypal")}
                    className={`rounded-2xl border px-4 py-3 text-left transition ${
                      method === "paypal"
                        ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-sm font-semibold">PayPal</div>
                    <div className="mt-1 text-xs text-slate-500">Luồng nạp giả lập qua PayPal.</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod("fake")}
                    className={`rounded-2xl border px-4 py-3 text-left transition ${
                      method === "fake"
                        ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-sm font-semibold">Form giả</div>
                    <div className="mt-1 text-xs text-slate-500">Nạp nhanh để test ví nội bộ.</div>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <CreditCard size={18} className="shrink-0 text-emerald-600" />
                Số dư sẽ được lưu ngay trong localStorage của trình duyệt.
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsDepositOpen(false)}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleDeposit}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Nạp {formatCurrency(Math.max(0, Math.round(Number(amount) || 0)))}₫
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}