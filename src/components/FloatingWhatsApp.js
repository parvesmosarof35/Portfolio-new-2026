"use client";
import React from "react";
import { Whatsapp } from "./BrandIcons";
import { useGetProfileQuery } from "@/store/apiSlice";

const FALLBACK_WHATSAPP = "https://wa.me/8801516502364";

export default function FloatingWhatsApp() {
  const { data: profile } = useGetProfileQuery();
  const whatsappUrl = profile?.whatsapp?.trim() || FALLBACK_WHATSAPP;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      suppressHydrationWarning={true}
      className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5"
    >
      <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#051B38] text-[#041E42] dark:text-slate-100 border border-[#DCE8F6] dark:border-[#123361] shadow-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 pointer-events-none">
        Chat on WhatsApp
      </span>

      <span className="relative flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-xl shadow-[#25D366]/35 hover:shadow-[#25D366]/50 group-hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-white dark:border-[#021329]">
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-30 animate-ping pointer-events-none" />
        <Whatsapp size={24} className="relative z-10" />
      </span>
    </a>
  );
}
