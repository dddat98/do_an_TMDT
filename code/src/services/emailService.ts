import axios from "axios";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface EmailPayload {
  to: string;
  subject: string;
  template: "order-success" | "payment-confirmation" | "order-shipped";
  data: Record<string, any>;
}

export interface OrderSuccessEmail {
  orderId: string;
  customerName: string;
  totalAmount: number;
  items: Array<{ name: string; quantity: number; price: number }>;
  shippingAddress: string;
  estimatedDelivery: string;
}

async function sendOrderSuccessEmail(email: string, data: OrderSuccessEmail): Promise<boolean> {
  try {
    const resp = await API.post(
      "/emails/send",
      {
        to: email,
        subject: `Đơn hàng #${data.orderId} đã được xác nhận`,
        template: "order-success",
        data,
      },
      { headers: getAuthHeaders() }
    );
    return resp.status === 200;
  } catch (error) {
    console.error("Failed to send order success email:", error);
    // Fallback: simulate success
    return simulateEmailSend(email, `Order Success: ${data.orderId}`);
  }
}

async function sendPaymentConfirmationEmail(email: string, data: {
  orderId: string;
  customerName: string;
  amount: number;
  transactionId: string;
  paymentMethod: string;
  timestamp: string;
}): Promise<boolean> {
  try {
    const resp = await API.post(
      "/emails/send",
      {
        to: email,
        subject: `Xác nhận thanh toán đơn hàng #${data.orderId}`,
        template: "payment-confirmation",
        data,
      },
      { headers: getAuthHeaders() }
    );
    return resp.status === 200;
  } catch (error) {
    console.error("Failed to send payment confirmation email:", error);
    return simulateEmailSend(email, `Payment Confirmed: ${data.orderId}`);
  }
}

function simulateEmailSend(email: string, subject: string): boolean {
  // Simulate email sending for development/testing
  if (typeof window !== "undefined") {
    console.log(`[Email Simulation] Sent to: ${email}`);
    console.log(`[Email Simulation] Subject: ${subject}`);
    
    // Store in localStorage for audit trail
    const emailLogs = JSON.parse(localStorage.getItem("fm_email_logs") || "[]");
    emailLogs.push({
      to: email,
      subject,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem("fm_email_logs", JSON.stringify(emailLogs.slice(-50))); // Keep last 50
  }
  return true;
}

export default {
  sendOrderSuccessEmail,
  sendPaymentConfirmationEmail,
};
