/**
 * Shared API client for the Expo mobile app.
 * Point EXPO_PUBLIC_API_URL at your deployed Vercel backend.
 */

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export async function api<
  T = unknown
>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...init } = options;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(init.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }

  return res.json();
}

export const mobileApi = {
  login: (email: string, password: string) =>
    api("/api/auth/callback/credentials", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getVendors: () => api("/api/orders"), // replace with dedicated vendors endpoint later

  placeOrder: (payload: unknown, token: string) =>
    api("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
      token,
    }),

  updateOrderStatus: (orderId: string, status: string, token: string) =>
    api(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      token,
    }),
};
