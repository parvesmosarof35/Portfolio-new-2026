import React from "react";
import { headers } from "next/headers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import AnalyticsBeacon from "@/components/AnalyticsBeacon";
import { getProfile } from "@/lib/getPublicData";
import { logCrawlerIfBot } from "@/lib/analyticsHelpers";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }) {
  const [reqHeaders, profile] = await Promise.all([headers(), getProfile()]);
  const userAgent = reqHeaders.get("user-agent") || "";
  const invokePath =
    reqHeaders.get("x-invoke-path") || reqHeaders.get("x-matched-path") || "/";

  // Log search engine crawler hits silently without blocking SSR
  logCrawlerIfBot({ userAgent, path: invokePath, status: 200 }).catch(() => {});

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile?.name || "Parves Mosarof",
    jobTitle: profile?.title || "Full-Stack Developer",
    description: profile?.shortBio || "",
    email: profile?.email || "",
    url: "https://parvesmosarof-l9hmcb-6ebc9d-72-61-73-189.sslip.io",
    sameAs: [profile?.github, profile?.linkedin, profile?.facebook].filter(
      Boolean
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="flex-1 animate-fade-in">{children}</main>
      <Footer />
      <FloatingWhatsApp />
      <AnalyticsBeacon />
    </>
  );
}
