import axios from 'axios';

const PAYPAL_MODE = process.env.PAYPAL_MODE || 'sandbox';
const CLIENT_ID = process.env.PAYPAL_CLIENT_ID || '';
const CLIENT_SECRET = process.env.PAYPAL_SECRET || '';

const base = PAYPAL_MODE === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

async function getAccessToken(): Promise<string> {
  const resp = await axios.post(
    `${base}/v1/oauth2/token`,
    'grant_type=client_credentials',
    {
      auth: {
        username: CLIENT_ID,
        password: CLIENT_SECRET,
      },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    },
  );

  return resp.data.access_token as string;
}

export async function createOrder(purchase_units: any[], applicationContext?: any) {
  const token = await getAccessToken();
  const resp = await axios.post(
    `${base}/v2/checkout/orders`,
    {
      intent: 'CAPTURE',
      purchase_units,
      application_context: applicationContext || { brand_name: 'Fruit Shop', user_action: 'PAY_NOW' },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    },
  );

  return resp.data;
}

export async function getOrder(paypalOrderId: string) {
  const token = await getAccessToken();
  const resp = await axios.get(`${base}/v2/checkout/orders/${paypalOrderId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return resp.data;
}

export async function captureOrder(paypalOrderId: string) {
  const token = await getAccessToken();
  const resp = await axios.post(`${base}/v2/checkout/orders/${paypalOrderId}/capture`, {}, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  return resp.data;
}

export async function verifyWebhookSignature(
  transmissionId: string,
  transmissionTime: string,
  certUrl: string,
  authAlgo: string,
  transmissionSig: string,
  webhookId: string,
  webhookEvent: any,
) {
  const token = await getAccessToken();
  const payload = {
    auth_algo: authAlgo,
    cert_url: certUrl,
    transmission_id: transmissionId,
    transmission_sig: transmissionSig,
    transmission_time: transmissionTime,
    webhook_id: webhookId,
    webhook_event: webhookEvent,
  };

  const resp = await axios.post(`${base}/v1/notifications/verify-webhook-signature`, payload, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });

  return resp.data;
}

export default { createOrder, getOrder, captureOrder, verifyWebhookSignature };
