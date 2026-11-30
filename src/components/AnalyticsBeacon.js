"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { sendTelemetry } from "@/lib/telemetry";

export default function AnalyticsBeacon() {
  const pathname = usePathname();
  const stateRef = useRef({
    path: "",
    title: "",
    enteredAt: 0,
    maxScroll: 0,
    flushed: false,
  });

  useEffect(() => {
    let lastScrollCheck = 0;

    const updateScroll = () => {
      const now = Date.now();
      if (now - lastScrollCheck < 250) return;
      lastScrollCheck = now;

      const docEl = document.documentElement;
      const scrollHeight = docEl.scrollHeight - window.innerHeight;
      const depth =
        scrollHeight <= 0
          ? 100
          : Math.min(100, Math.round((window.scrollY / scrollHeight) * 100));
      if (depth > stateRef.current.maxScroll) {
        stateRef.current.maxScroll = depth;
      }
    };

    const flushCurrent = () => {
      const cur = stateRef.current;
      if (!cur.path || cur.flushed) return;
      cur.flushed = true;
      const seconds = Math.max(
        1,
        Math.round((Date.now() - cur.enteredAt) / 1000)
      );
      sendTelemetry({
        eventType: "pageview",
        path: cur.path,
        title: cur.title || document.title || cur.path,
        timeSpentSeconds: Math.min(seconds, 3600),
        scrollDepth: cur.maxScroll,
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushCurrent();
      }
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", flushCurrent);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", flushCurrent);
    };
  }, []);

  useEffect(() => {
    const prev = stateRef.current;
    if (prev.path && prev.path !== pathname && !prev.flushed) {
      const seconds = Math.max(
        1,
        Math.round((Date.now() - prev.enteredAt) / 1000)
      );
      sendTelemetry({
        eventType: "pageview",
        path: prev.path,
        title: prev.title || prev.path,
        timeSpentSeconds: Math.min(seconds, 3600),
        scrollDepth: prev.maxScroll,
      });
    }

    stateRef.current = {
      path: pathname || "/",
      title: typeof document !== "undefined" ? document.title : pathname,
      enteredAt: Date.now(),
      maxScroll: 0,
      flushed: false,
    };

    // Also record an immediate lightweight visit ping so live visitors & single-page hits are captured
    sendTelemetry({
      eventType: "pageview",
      path: pathname || "/",
      title: typeof document !== "undefined" ? document.title : pathname,
      timeSpentSeconds: 0,
      scrollDepth: 0,
      isInitialPing: true,
    });
  }, [pathname]);

  return null;
}
