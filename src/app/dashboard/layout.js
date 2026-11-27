"use client";
import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  Briefcase,
  UserCheck,
  ArrowLeftRight,
  LogOut,
} from "lucide-react";
import { useGetMeQuery } from "@/store/apiSlice";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const isAuthenticated =
      sessionStorage.getItem("admin_authenticated") === "true" &&
      Boolean(sessionStorage.getItem("token"));
    if (!isAuthenticated) {
      sessionStorage.removeItem("admin_authenticated");
      sessionStorage.removeItem("token");
      router.replace("/login");
    } else {
      setHasToken(true);
    }
    setMounted(true);
  }, [router]);

  const { isLoading: isVerifying, isError: isAuthError } = useGetMeQuery(
    undefined,
    { skip: !hasToken }
  );

  useEffect(() => {
    if (isAuthError) {
      sessionStorage.removeItem("admin_authenticated");
      sessionStorage.removeItem("token");
      router.replace("/login");
    }
  }, [isAuthError, router]);

  const handleLogout = () => {
    sessionStorage.removeItem("admin_authenticated");
    sessionStorage.removeItem("token");
    window.location.href = "/login";
  };

  const menuItems = [
    { name: "Overview & Inbox", path: "/dashboard", icon: <LayoutDashboard size={18} /> },
    { name: "Manage Projects", path: "/dashboard/projects", icon: <FolderKanban size={18} /> },
    { name: "Manage Services", path: "/dashboard/services", icon: <Wrench size={18} /> },
    { name: "Manage Experience", path: "/dashboard/experience", icon: <Briefcase size={18} /> },
    { name: "Edit Personal Profile", path: "/dashboard/profile", icon: <UserCheck size={18} /> },
  ];

  const isActive = (path) => {
    if (path === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(path);
  };

  if (!mounted || !hasToken || isVerifying || isAuthError) {
    return (
      <div className="w-full min-h-screen bg-[#F7FAFE] dark:bg-[#021329] text-[#041E42] dark:text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#0084FF] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[#526680] dark:text-slate-400">
            Authenticating session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#F7FAFE] dark:bg-[#021329] text-[#041E42] dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-300">
      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 md:sticky md:top-0 md:h-screen shrink-0 bg-white dark:bg-[#051B38] border-b md:border-b-0 md:border-r border-[#E2ECF7] dark:border-[#123361] p-4 md:p-6 space-y-6 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="pb-4 border-b border-[#E2ECF7] dark:border-[#123361]">
            <h2 className="text-sm font-black text-[#006EE6] dark:text-[#38A3FF] uppercase tracking-widest">
              Admin Dashboard
            </h2>
            <p className="text-[11px] text-[#526680] dark:text-slate-400 mt-1">
              Manage public profile dynamically
            </p>
          </div>

          <nav className="space-y-1 flex flex-col">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition-all ${
                  isActive(item.path)
                    ? "bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] border border-[#0084FF]/25"
                    : "text-[#3B4F6B] dark:text-slate-300 hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] hover:text-[#041E42] dark:hover:text-white"
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-2 pt-6 border-t border-[#E2ECF7] dark:border-[#123361] mt-6 md:mt-0">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl text-[#006EE6] dark:text-[#38A3FF] hover:bg-[#0084FF]/8 transition-all"
          >
            <ArrowLeftRight size={16} />
            View Public Site
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-semibold rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/8 transition-all text-left cursor-pointer"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main dashboard content area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
