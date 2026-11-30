"use client";
import React, { useState, useEffect, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  Briefcase,
  UserCheck,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { useGetMeQuery } from "@/store/apiSlice";
import { useTheme } from "@/context/ThemeContext";

const emptySubscribe = () => () => {};

function getStoredToken() {
  if (typeof window === "undefined") return undefined;
  return sessionStorage.getItem("admin_authenticated") === "true"
    ? sessionStorage.getItem("token") || null
    : null;
}

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const token = useSyncExternalStore(
    emptySubscribe,
    getStoredToken,
    () => undefined
  );

  useEffect(() => {
    if (token === null) {
      sessionStorage.removeItem("admin_authenticated");
      sessionStorage.removeItem("token");
      router.replace("/login");
    }
  }, [token, router]);

  const {
    data: meData,
    isLoading: isVerifying,
    isError: isAuthError,
  } = useGetMeQuery(undefined, { skip: !token });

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
    { name: "Overview & Inbox", path: "/dashboard", icon: <LayoutDashboard size={17} /> },
    { name: "Analytics & Geo", path: "/dashboard/analytics", icon: <BarChart3 size={17} /> },
    { name: "SEO Command", path: "/dashboard/seo", icon: <ShieldCheck size={17} /> },
    { name: "Projects", path: "/dashboard/projects", icon: <FolderKanban size={17} /> },
    { name: "Services", path: "/dashboard/services", icon: <Wrench size={17} /> },
    { name: "Experience", path: "/dashboard/experience", icon: <Briefcase size={17} /> },
    { name: "Personal Profile", path: "/dashboard/profile", icon: <UserCheck size={17} /> },
  ];

  const isActive = (path) => {
    if (path === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(path);
  };

  if (!token || isVerifying || isAuthError) {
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

  const adminEmail = meData?.user?.email || meData?.user?.username || "Admin";

  return (
    <div className="w-full min-h-screen bg-[#F7FAFE] dark:bg-[#021329] text-[#041E42] dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-300">
      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-14 bg-white/95 dark:bg-[#051B38]/95 backdrop-blur-md border-b border-[#E2ECF7] dark:border-[#123361]">
        <Link href="/dashboard" className="flex items-center gap-2 font-black text-sm text-[#041E42] dark:text-white">
          <span className="text-[#0084FF]">&lt;P/&gt;</span>
          <span>Admin Studio</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg text-[#3B4F6B] dark:text-slate-300 hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg text-[#041E42] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] cursor-pointer"
            aria-label="Toggle Dashboard Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-[#041E42]/45 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-68 md:w-64 shrink-0 bg-white dark:bg-[#051B38] border-r border-[#E2ECF7] dark:border-[#123361] p-5 flex flex-col justify-between transition-transform duration-300 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2ECF7] dark:border-[#123361]">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[#0084FF] text-white text-[11px] font-black">
                  &lt;P/&gt;
                </span>
                <h2 className="text-sm font-black text-[#041E42] dark:text-white tracking-tight">
                  Admin Studio
                </h2>
              </div>
              <p className="text-[11px] text-[#526680] dark:text-slate-400 mt-1.5 truncate max-w-[190px]">
                {adminEmail}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="hidden md:flex p-2 rounded-lg text-[#3B4F6B] dark:text-slate-300 hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] transition-colors cursor-pointer"
              title="Toggle Light / Dark Mode"
              aria-label="Toggle Theme"
            >
              {theme === "dark" ? (
                <Sun size={16} className="text-amber-400" />
              ) : (
                <Moon size={16} className="text-[#041E42]" />
              )}
            </button>
          </div>

          <nav className="space-y-1.5 flex flex-col">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  isActive(item.path)
                    ? "bg-[#0084FF] text-white shadow-md shadow-[#0084FF]/25"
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
        <div className="space-y-2 pt-5 border-t border-[#E2ECF7] dark:border-[#123361]">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-xl text-[#006EE6] dark:text-[#38A3FF] bg-[#0084FF]/8 hover:bg-[#0084FF]/15 transition-all"
          >
            <span>View Live Site</span>
            <ExternalLink size={14} />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3.5 py-2.5 text-xs font-bold rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/8 transition-all text-left cursor-pointer"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main dashboard content area */}
      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
