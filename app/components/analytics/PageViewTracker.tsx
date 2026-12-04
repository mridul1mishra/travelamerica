"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageView } from "@/app/lib/track";

// Reports client-side moves between pages. The first page of a visit is logged by the server
// (proxy.ts), so only later path changes are sent. Prefetches never change the path, so links
// that are merely on screen are no longer counted as page views.
export default function PageViewTracker() {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    const url = window.location.href;
    if (previous.current !== null && previous.current !== url && pathname) {
      const before = new URL(previous.current);
      if (before.pathname !== pathname) trackPageView(pathname, previous.current);
    }
    previous.current = url;
  }, [pathname]);
  return null;
}
