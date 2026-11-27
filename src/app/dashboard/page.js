"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Trash2,
  Calendar,
  User,
  Eye,
  Reply,
  Search,
  FolderKanban,
  Wrench,
  UserCheck,
  Briefcase,
  ArrowUpRight,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  useGetMessagesQuery,
  useGetProjectsQuery,
  useGetServicesQuery,
  useGetExperiencesQuery,
  useMarkMessageReadMutation,
  useDeleteMessageMutation,
} from "@/store/apiSlice";
import ConfirmModal from "@/components/dashboard/ConfirmModal";

const MessagesInbox = () => {
  const { data: messagesData, isLoading: loadingMessages } =
    useGetMessagesQuery();
  const { data: projectsData } = useGetProjectsQuery();
  const { data: servicesData } = useGetServicesQuery();
  const { data: experiencesData } = useGetExperiencesQuery();

  const [markRead] = useMarkMessageReadMutation();
  const [deleteMessage, { isLoading: isDeleting }] = useDeleteMessageMutation();

  const [activeMessage, setActiveMessage] = useState(null);
  const [inboxFilter, setInboxFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const messages = Array.isArray(messagesData) ? messagesData : [];
  const unreadCount = messages.filter((m) => !m.read).length;

  const filteredMessages = messages.filter((m) => {
    if (inboxFilter === "unread" && m.read) return false;
    if (inboxFilter === "read" && !m.read) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      String(m.name || "").toLowerCase().includes(q) ||
      String(m.email || "").toLowerCase().includes(q) ||
      String(m.subject || "").toLowerCase().includes(q) ||
      String(m.message || "").toLowerCase().includes(q)
    );
  });

  const handleSelectMessage = async (msg) => {
    const msgId = msg.id || msg._id;
    setActiveMessage({ ...msg, id: msgId, read: true });
    if (!msg.read) {
      try {
        await markRead(msgId).unwrap();
      } catch (err) {
        console.error("Failed to mark message as read:", err);
      }
    }
  };

  const confirmDeleteMessage = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteMessage(deleteTargetId).unwrap();
      if (
        activeMessage &&
        (activeMessage.id || activeMessage._id) === deleteTargetId
      ) {
        setActiveMessage(null);
      }
      toast.success("Message deleted!");
      setDeleteTargetId(null);
    } catch {
      toast.error("Failed to delete message.");
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return "Recently";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "Recently";
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const quickActions = [
    {
      label: "Edit Profile",
      href: "/dashboard/profile",
      icon: <UserCheck size={15} />,
    },
    {
      label: "Manage Projects",
      href: "/dashboard/projects",
      icon: <FolderKanban size={15} />,
    },
    {
      label: "Manage Services",
      href: "/dashboard/services",
      icon: <Wrench size={15} />,
    },
    {
      label: "Manage Experience",
      href: "/dashboard/experience",
      icon: <Briefcase size={15} />,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* Header + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
            Dashboard Overview
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Quick shortcuts, portfolio metrics, and visitor messages.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickActions.map((act) => (
            <Link
              key={act.href}
              href={act.href}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 hover:border-[#0084FF] hover:text-[#0084FF] transition-all shadow-xs"
            >
              {act.icon}
              {act.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Interactive Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setInboxFilter(inboxFilter === "unread" ? "all" : "unread")}
          className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] hover:border-[#0084FF] shadow-sm flex flex-col justify-between text-left transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
              Unread Messages
            </span>
            <Mail size={15} className="text-[#0084FF]" />
          </div>
          <span className="text-3xl font-extrabold text-[#006EE6] dark:text-[#38A3FF] mt-2">
            {unreadCount}
          </span>
        </button>

        <Link
          href="/dashboard/projects"
          className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] hover:border-[#0084FF] shadow-sm flex flex-col justify-between transition-all group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
              Projects
            </span>
            <ArrowUpRight size={15} className="text-[#526680] group-hover:text-[#0084FF]" />
          </div>
          <span className="text-3xl font-extrabold text-[#041E42] dark:text-white mt-2">
            {Array.isArray(projectsData) ? projectsData.length : 0}
          </span>
        </Link>

        <Link
          href="/dashboard/services"
          className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] hover:border-[#0084FF] shadow-sm flex flex-col justify-between transition-all group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
              Services
            </span>
            <ArrowUpRight size={15} className="text-[#526680] group-hover:text-[#0084FF]" />
          </div>
          <span className="text-3xl font-extrabold text-[#041E42] dark:text-white mt-2">
            {Array.isArray(servicesData) ? servicesData.length : 0}
          </span>
        </Link>

        <Link
          href="/dashboard/experience"
          className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] hover:border-[#0084FF] shadow-sm flex flex-col justify-between transition-all group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
              Experiences
            </span>
            <ArrowUpRight size={15} className="text-[#526680] group-hover:text-[#0084FF]" />
          </div>
          <span className="text-3xl font-extrabold text-[#041E42] dark:text-white mt-2">
            {Array.isArray(experiencesData) ? experiencesData.length : 0}
          </span>
        </Link>
      </div>

      {/* Inbox Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Messages List Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2ECF7] dark:border-[#123361] pb-3">
            <div className="flex items-center gap-2">
              <Mail size={18} className="text-[#0084FF]" />
              <h2 className="font-bold text-base text-[#041E42] dark:text-slate-100">
                Contact Inbox ({filteredMessages.length})
              </h2>
            </div>
            <div className="flex gap-1">
              {["all", "unread", "read"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInboxFilter(tab)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                    inboxFilter === tab
                      ? "bg-[#0084FF] text-white"
                      : "bg-white dark:bg-[#051B38] text-[#526680] dark:text-slate-400 border border-[#DCE8F6] dark:border-[#123361]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A8C4]"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sender, subject..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:border-[#0084FF] text-[#041E42] dark:text-slate-200"
            />
          </div>

          {loadingMessages ? (
            <div className="p-10 bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] rounded-2xl text-center">
              <div className="w-6 h-6 border-2 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-[#526680] dark:text-slate-400">
                Loading messages...
              </p>
            </div>
          ) : filteredMessages.length > 0 ? (
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredMessages.map((msg) => {
                const msgId = msg.id || msg._id;
                const isSelected =
                  activeMessage &&
                  (activeMessage.id || activeMessage._id) === msgId;
                return (
                  <button
                    type="button"
                    key={msgId}
                    onClick={() => handleSelectMessage(msg)}
                    className={`w-full p-4 rounded-xl border transition-all cursor-pointer text-left block ${
                      isSelected
                        ? "border-[#0084FF] bg-[#0084FF]/8 shadow-sm"
                        : !msg.read
                          ? "border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38] font-semibold"
                          : "border-[#E2ECF7] dark:border-[#123361]/70 bg-white/75 dark:bg-[#051B38]/50 opacity-85"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#041E42] dark:text-slate-100 line-clamp-1 flex items-center gap-1.5">
                        {!msg.read && (
                          <span className="w-2 h-2 rounded-full bg-[#0084FF] shrink-0" />
                        )}
                        {msg.name}
                      </span>
                      <span className="text-[10px] text-[#526680] dark:text-slate-400 shrink-0">
                        {formatDate(msg.date || msg.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-xs text-[#006EE6] dark:text-[#38A3FF] mt-1 line-clamp-1">
                      {msg.subject}
                    </h3>
                    <p className="text-[11px] text-[#526680] dark:text-slate-400 mt-1 line-clamp-1 font-normal">
                      {msg.message}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-10 bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] rounded-2xl text-center space-y-2">
              <span className="p-3 bg-[#F1F6FC] dark:bg-[#09244A] text-[#0084FF] rounded-full">
                <Mail size={22} />
              </span>
              <h4 className="font-bold text-sm text-[#041E42] dark:text-slate-200">
                No Messages Found
              </h4>
              <p className="text-[11px] text-[#526680] dark:text-slate-400">
                {searchTerm || inboxFilter !== "all"
                  ? "Try clearing your inbox search or filter."
                  : "Contact form submissions will appear here."}
              </p>
            </div>
          )}
        </div>

        {/* Message Detail View Column */}
        <div className="lg:col-span-3">
          {activeMessage ? (
            <div className="p-6 rounded-2xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-sm space-y-5 text-left animate-slide-up">
              <div className="pb-4 border-b border-[#E2ECF7] dark:border-[#123361] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF]">
                    Message Detail
                  </span>
                  <span className="text-[11px] text-[#526680] dark:text-slate-400 flex items-center gap-1">
                    <Calendar size={12} />
                    {formatDate(activeMessage.date || activeMessage.createdAt)}
                  </span>
                </div>

                <h3 className="text-lg font-black text-[#041E42] dark:text-white leading-tight">
                  {activeMessage.subject}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <User size={14} className="text-[#0084FF]" />
                  <span className="font-bold text-[#041E42] dark:text-slate-100">
                    {activeMessage.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-[#0084FF]" />
                  <a
                    href={`mailto:${activeMessage.email}`}
                    className="text-[#006EE6] dark:text-[#38A3FF] font-semibold hover:underline"
                  >
                    {activeMessage.email}
                  </a>
                </div>
              </div>

              <div className="bg-[#F7FAFE] dark:bg-[#021329] p-5 rounded-xl border border-[#E2ECF7] dark:border-[#123361] text-sm text-[#3B4F6B] dark:text-slate-300 leading-relaxed font-normal whitespace-pre-wrap min-h-[160px]">
                {activeMessage.message}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`mailto:${activeMessage.email}?subject=${encodeURIComponent(
                    `Re: ${activeMessage.subject}`
                  )}`}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-sm shadow-[#0084FF]/20 transition-all"
                >
                  <Reply size={14} />
                  Reply via Email
                </a>

                <button
                  type="button"
                  onClick={() =>
                    setDeleteTargetId(activeMessage.id || activeMessage._id)
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all cursor-pointer ml-auto"
                >
                  <Trash2 size={14} />
                  Delete Message
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl border border-dashed border-[#DCE8F6] dark:border-[#123361] bg-white/50 dark:bg-[#051B38]/40 text-center py-24 text-[#526680] dark:text-slate-400">
              <Eye
                size={32}
                className="mx-auto mb-3 text-[#94A8C4] dark:text-slate-600"
              />
              <p className="text-sm font-bold text-[#041E42] dark:text-slate-200">
                Select a message to read
              </p>
              <p className="text-xs mt-1">
                Click any message on the left to inspect details and reply.
              </p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Message?"
        description="This contact message will be permanently removed from your inbox."
        isLoading={isDeleting}
        onConfirm={confirmDeleteMessage}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};

export default MessagesInbox;
