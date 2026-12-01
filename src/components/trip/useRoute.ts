"use client";

import { useEffect, useState } from "react";
import { fetchRoute, type RouteResult } from "@/lib/route";
import type { Place } from "@/lib/types";

export function useRoute(from: Place, to: Place): { route: RouteResult | null; loading: boolean } {
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetchRoute(from, to, controller.signal)
      .then((r) => {
        setRoute(r);
        setLoading(false);
      })
      .catch(() => {
        /* aborted: a newer request is in flight */
      });
    return () => controller.abort();
  }, [from, to]);

  return { route, loading };
}
