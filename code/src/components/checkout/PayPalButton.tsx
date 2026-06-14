import { useMemo, useState } from "react";
import { PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import toast from "react-hot-toast";

type Props = {
  amount: number; // USD amount
  onSuccess?: (details: any, serverResult?: any) => void | Promise<void>;
  orderIdentifier?: string | number;
  orderData?: any; // optional order payload when creating server-side order for guests
  onError?: (err: any) => void;
};

export default function PayPalButton({ amount, onSuccess, onError, orderIdentifier, orderData }: Props) {
  const [{ isPending }] = usePayPalScriptReducer();
  const [loading, setLoading] = useState(false);
  const [serverOrderIdentifier, setServerOrderIdentifier] = useState<string | number | null>(null);

  const validAmount = useMemo(() => Number(amount) > 0, [amount]);

  if (isPending) {
    return <div className="py-3 text-center text-sm text-slate-600">Đang tải PayPal...</div>;
  }

  if (!validAmount) {
    return <div className="py-3 text-center text-sm text-rose-600">Số tiền thanh toán không hợp lệ.</div>;
  }

  return (
    <div>
      {loading ? <div className="py-3 text-center text-sm text-slate-600">Đang xử lý thanh toán...</div> : null}

      <PayPalButtons
        style={{ layout: "vertical" }}
        forceReRender={[amount]}
        createOrder={async (_data: any) => {
          setLoading(true);

          try {
            // ask server to create PayPal order and return order id
            const token = typeof window !== 'undefined' ? localStorage.getItem('fm_auth_token') : null;
            const bodyPayload: any = { amount: amount.toFixed(2), currency: 'USD' };
            if (orderIdentifier) bodyPayload.orderIdentifier = orderIdentifier;
            if (!orderIdentifier && (typeof orderData !== 'undefined')) {
              bodyPayload.orderData = orderData;
            }

            const resp = await fetch('/api/paypal/create', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify(bodyPayload),
            });

            const payload = await resp.json();
            // API returns { data: { paypal: <paypalOrder>, order: <serverOrder> } }
            const paypalObj = payload?.data?.paypal ?? payload?.paypal ?? payload?.data ?? payload;
            const serverOrder = payload?.data?.order ?? payload?.order ?? null;
            const orderId = paypalObj?.id ?? null;
            if (serverOrder) {
              const serverId = serverOrder.orderNumber ?? serverOrder.id ?? serverOrder.orderId ?? null;
              setServerOrderIdentifier(serverId);
            }
            if (!orderId) {
              throw new Error('No order id from server');
            }

            return orderId;
          } catch (err: unknown) {
            setLoading(false);
            toast.error('Không thể tạo đơn hàng PayPal');
            onError?.(err);
            throw err;
          }
        }}
        onApprove={async (_data: any, actions: any) => {
          try {
            const details = await actions.order.capture();

            // determine which order identifier to send to server: prefer explicit prop, then server-created identifier
            const identifierToSend = orderIdentifier ?? serverOrderIdentifier ?? undefined;

            // send capture details to backend to record payment
            try {
              const token = typeof window !== 'undefined' ? localStorage.getItem('fm_auth_token') : null;
              const resp = await fetch('/api/paypal/capture', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ paypalOrderId: details.id, orderIdentifier: identifierToSend }),
              });
              const serverResult = await resp.json().catch(() => null);
              await Promise.resolve(onSuccess?.(details, serverResult));
            } catch (e) {
              // If backend capture fails, still call onSuccess with details so UI can react
              await Promise.resolve(onSuccess?.(details));
            }
          } catch (err: unknown) {
            toast.error("Không thể xác nhận thanh toán");
            onError?.(err);
          } finally {
            setLoading(false);
          }
        }}
        onCancel={() => {
          setLoading(false);
        }}
        onError={(err: unknown) => {
          setLoading(false);
          toast.error("Lỗi thanh toán PayPal");
          onError?.(err);
        }}
      />
    </div>
  );
}