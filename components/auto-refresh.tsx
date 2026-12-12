"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Simple polling refresh for dashboards that need near-real-time updates.
 * Interval in milliseconds (default 20 seconds).
 */
export function AutoRefresh({ intervalMs = 20000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      router.refresh();
    }, intervalMs);

    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
