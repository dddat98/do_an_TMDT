import { useState } from "react";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

type ChatMessage = {
  role: "user" | "bot";
  text: string;
};

export default function ChatbotWidget() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "bot", text: "Xin chào! Tôi có thể tư vấn sản phẩm, đơn hàng và thanh toán cho bạn." },
  ]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;

    if (!isAuthenticated) {
      setMessages((prev) => [...prev, { role: "bot", text: "Bạn cần đăng nhập để dùng chatbot." }]);
      return;
    }

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const token = localStorage.getItem("fm_auth_token");
      const response = await fetch("/api/chatbot/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: text }),
      });

      const data = await response.json().catch(() => ({}));
      const reply = data?.data?.botResponse?.message_text || data?.message || "Xin lỗi, tôi chưa thể trả lời ngay.";
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "Không thể kết nối chatbot lúc này." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="mb-3 flex h-[480px] w-[360px] flex-col overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2 font-semibold">
              <Bot size={18} /> Chatbot hỗ trợ
            </div>
            <button onClick={() => setOpen(false)} className="rounded-full p-1 hover:bg-white/10">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 text-sm">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[85%] rounded-2xl px-3 py-2 ${message.role === "user" ? "ml-auto bg-emerald-600 text-white" : "bg-white text-slate-700"}`}
              >
                {message.text}
              </div>
            ))}
            {loading ? <div className="text-slate-500">Đang trả lời...</div> : null}
          </div>

          <div className="border-t border-slate-200 p-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
                placeholder="Nhập câu hỏi về trái cây, đơn hàng, thanh toán..."
                className="flex-1 rounded-2xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={sendMessage}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-600 px-4 text-white hover:bg-emerald-700"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 font-semibold text-white shadow-lg hover:bg-emerald-700"
      >
        <MessageCircle size={18} /> Chat
      </button>
    </div>
  );
}