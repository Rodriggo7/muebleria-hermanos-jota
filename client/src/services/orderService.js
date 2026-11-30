import { apiFetch, USE_MOCK } from './api.js';

const MOCK_DELAY_MS = 300;

export async function createOrder(order) {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
    return { _id: 'mock-order', ...order, status: 'pending' };
  }

  return apiFetch('/orders', { method: 'POST', body: order });
}

export async function getMyOrders() {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
    return [];
  }

  return apiFetch('/orders/my-orders');
}

export async function cancelMyOrder(orderId) {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
    return { _id: orderId, status: 'cancelled' };
  }

  return apiFetch(`/orders/${orderId}/cancel`, {
    method: 'PATCH',
  });
}

export async function hideMyOrderFromHistory(orderId) {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
    return { success: true };
  }

  return apiFetch(`/orders/${orderId}/history`, {
    method: 'DELETE',
  });
}