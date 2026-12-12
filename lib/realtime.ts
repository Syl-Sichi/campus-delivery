/**
 * Real-time layer for Campus Delivery.
 *
 * On Vercel (serverless), persistent WebSockets need an external provider.
 * Supported options:
 * 1. Pusher (recommended for quick setup) — set NEXT_PUBLIC_PUSHER_KEY + PUSHER_SECRET
 * 2. Ably
 * 3. Supabase Realtime
 * 4. Custom Socket.io server on Railway/Fly.io
 *
 * This module provides a unified client interface.
 * Falls back to polling (AutoRefresh) when no provider is configured.
 */

export type RealtimeEvent =
  | { type: "order:updated"; orderId: string; status: string }
  | { type: "order:new"; orderId: string; vendorId: string }
  | { type: "rider:location"; riderId: string; lat: number; lng: number };

export function getRealtimeConfig() {
  return {
    pusherKey: process.env.NEXT_PUBLIC_PUSHER_KEY || null,
    pusherCluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "mt1",
    enabled: Boolean(process.env.NEXT_PUBLIC_PUSHER_KEY),
  };
}

/** Channel naming convention */
export const channels = {
  order: (orderId: string) => `order-${orderId}`,
  vendor: (vendorId: string) => `vendor-${vendorId}`,
  rider: (riderId: string) => `rider-${riderId}`,
  campus: "campus-global",
};
