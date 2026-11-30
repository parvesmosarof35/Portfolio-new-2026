"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function NotFoundTracker() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!pathname) return;
    fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "not_found",
        path: pathname,
        referrer: document.referrer || "",
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.redirectUrl) {
          if (data.redirectUrl.startsWith("http")) {
            window.location.replace(data.redirectUrl);
          } else {
            router.replace(data.redirectUrl);
          }
        }
      })
      .catch(() => {});
  }, [pathname, router]);

  return null;
}
