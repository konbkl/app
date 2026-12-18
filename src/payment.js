import * as WebBrowser from 'expo-web-browser';
import { api } from './api';

// Opens the GlobalNexPay payment page, then polls the website backend until the payment is confirmed.
// Resolves with the confirmed result (has utr) or null if it failed / timed out.
export async function runPayment({ amount, name, phone, remark, orderId }) {
  const created = await api.createPayment({
    amount,
    customer_name: name,
    customer_mobile: phone,
    order_id: orderId,
    remark1: remark
  });
  const pay = created && created.result;
  if (!pay || !pay.payment_url) {
    throw new Error('Payment link could not be created. Please try again shortly.');
  }
  const gatewayOrderId = pay.orderId || orderId;

  await WebBrowser.openBrowserAsync(pay.payment_url);

  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const st = await api.checkPayment(gatewayOrderId);
      const r = st && st.result;
      if (r && r.txnStatus === 'SUCCESS') return { ...r, gatewayOrderId };
      if (r && (r.txnStatus === 'FAILED' || r.txnStatus === 'FAILURE')) return null;
    } catch (e) {}
  }
  return null;
}
