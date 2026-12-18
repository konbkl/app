import { API_BASE } from './config';

async function request(path, options = {}) {
  const init = { method: options.method || 'GET', headers: { 'Content-Type': 'application/json' } };
  if (options.body !== undefined) init.body = JSON.stringify(options.body);
  const res = await fetch(API_BASE + path, init);
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) {
    throw new Error((data && (data.error || data.message)) || 'Request failed (' + res.status + ')');
  }
  return data;
}

export const api = {
  // Catalog (services, prices, settings)
  catalog: () => request('/api/catalog'),

  // Customer account (same endpoints the website uses)
  login: (email, password) => request('/api/premium?action=auth-login', { method: 'POST', body: { email, password } }),
  signup: (payload) => request('/api/premium?action=auth-signup', { method: 'POST', body: payload }),
  verifyEmail: (email, code) => request('/api/premium?action=auth-verify', { method: 'POST', body: { email, code } }),
  getUser: (email) => request('/api/users?email=' + encodeURIComponent(email)),

  // Orders
  getOrders: (email) => request('/api/orders?email=' + encodeURIComponent(email)),
  saveOrder: (order) => request('/api/orders', { method: 'POST', body: { order } }),

  // Payment (GlobalNexPay via the website's backend)
  createPayment: (payload) => request('/api/create-order', { method: 'POST', body: payload }),
  checkPayment: (orderId) => request('/api/check-order', { method: 'POST', body: { order_id: orderId } }),

  // Instant delivery (Silvex reseller)
  fulfil: (payload) => request('/api/silvex', { method: 'POST', body: { action: 'order', ...payload } }),

  // Admin notification for wallet top-ups
  notifyDeposit: (payload) => request('/api/telegram', { method: 'POST', body: { action: 'notify_wallet_deposit', ...payload } })
};
