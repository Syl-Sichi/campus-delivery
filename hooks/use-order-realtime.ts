"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRealtimeConfig, channels } from "@/lib/realtime";

/**
 * Subscribe to order status updates.
 * Uses Pusher when configured; otherwise relies on AutoRefresh / manual refresh.
 */
export function useOrderRealtime(orderId: string | null) {
  const router = useRouter();
  const config = getRealtimeConfig();

  useEffect(() => {
    if (!orderId || !config.enabled || !config.pusherKey) return;

    let pusher: any;
    let channel: any;

    async function connect() {
      try {
        const Pusher = (await import("pusher-js")).default;
        pusher = new Pusher(config.pusherKey!, {
          cluster: config.pusherCluster,
        });

        channel = pusher.subscribe(channels.order(orderId!));
        channel.bind("status-changed", () => {
          router.refresh();
        });
      } catch (e) {
        console.warn("Realtime connection failed, falling back to polling", e);
      }
    }

    connect();

    return () => {
      if (channel && orderId) {
        channel.unbind_all();
        pusher?.unsubscribe(channels.order(orderId));
      }
      pusher?.disconnect();
    };
  }, [orderId, config.enabled, config.pusherKey, config.pusherCluster, router]);
}
