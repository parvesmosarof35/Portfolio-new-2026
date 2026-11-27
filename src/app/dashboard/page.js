"use client";
import React, { useState } from "react";
import { Mail, Check, Trash2, Calendar, User, Eye } from "lucide-react";
import toast from "react-hot-toast";
import {
  useGetMessagesQuery,
  useGetProjectsQuery,
  useGetServicesQuery,
  useMarkMessageReadMutation,
  useDeleteMessageMutation,
} from "@/store/apiSlice";

const MessagesInbox = () => {
  const { data: messagesData, isLoading: loadingMessages } =
    useGetMessagesQuery();
  const { data: projectsData } = useGetProjectsQuery();
  const { data: servicesData } = useGetServicesQuery();

  const [markRead] = useMarkMessageReadMutation();
  const [deleteMessage] = useDeleteMessageMutation();

  const [activeMessage, setActiveMessage] = useState(null);

  const messages = Array.isArray(messagesData) ? messagesData : [];
  const stats = {
    projectsCount: Array.isArray(projectsData) ? projectsData.length : 0,
    servicesCount: Array.isArray(servicesData) ? servicesData.length : 0,
    totalMessages: messages.length,
    unreadMessages: messages.filter((m) => !m.read).length,
  };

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

  const handleDelete = async (id) => {
    try {
      await deleteMessage(id).unwrap();
      if (activeMessage && (activeMessage.id || activeMessage._id) === id) {
        setActiveMessage(null);
      }
      toast.success("Message deleted successfully!");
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

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* Overview Header */}
      <div>
        <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
          Dashboard Overview
        </h1>
        <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
          Real-time statistics and customer messages inbox.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
            Unread Messages
          </span>
          <span className="text-3xl font-extrabold text-[#006EE6] dark:text-[#38A3FF] mt-2">
            {stats.unreadMessages}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
            Total Messages
          </span>
          <span className="text-3xl font-extrabold text-[#041E42] dark:text-slate-200 mt-2">
            {stats.totalMessages}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
            Total Projects
          </span>
          <span className="text-3xl font-extrabold text-[#041E42] dark:text-slate-200 mt-2">
            {stats.projectsCount}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">
            Active Services
          </span>
          <span className="text-3xl font-extrabold text-[#041E42] dark:text-slate-200 mt-2">
            {stats.servicesCount}
          </span>
        </div>
      </div>

      {/* Inbox Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Messages List Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E2ECF7] dark:border-[#123361] pb-3">
            <Mail size={18} className="text-[#0084FF]" />
            <h2 className="font-bold text-lg text-[#041E42] dark:text-slate-200">
              Contact Inbox
            </h2>
          </div>

          {loadingMessages ? (
            <div className="p-12 bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] rounded-2xl text-center">
              <div className="w-6 h-6 border-2 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-[#526680] dark:text-slate-400">
                Loading messages...
              </p>
            </div>
          ) : messages.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {messages.map((msg) => {
                const msgId = msg.id || msg._id;
                const isSelected =
                  activeMessage && (activeMessage.id || activeMessage._id) === msgId;
                return (
                  <div
                    key={msgId}
                    onClick={() => handleSelectMessage(msg)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer text-left ${
                      isSelected
                        ? "border-[#0084FF] bg-[#0084FF]/8"
                        : !msg.read
                          ? "border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38] font-semibold"
                          : "border-[#E2ECF7] dark:border-[#123361]/70 bg-white/70 dark:bg-[#051B38]/50 opacity-80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-bold text-[#041E42] dark:text-slate-200 line-clamp-1">
                        {msg.name}
                      </span>
                      <span className="text-[10px] text-[#526680] dark:text-slate-400 shrink-0">
                        {formatDate(msg.date || msg.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-xs text-[#006EE6] dark:text-[#38A3FF] mt-1 line-clamp-1">
                      {msg.subject}
                    </h3>
                    <p className="text-[11px] text-[#526680] dark:text-slate-400 mt-1.5 line-clamp-1 font-normal">
                      {msg.message}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] rounded-2xl text-center space-y-2">
              <span className="p-3 bg-[#F1F6FC] dark:bg-[#09244A] text-[#0084FF] rounded-full">
                <Mail size={24} />
              </span>
              <h4 className="font-bold text-sm text-[#041E42] dark:text-slate-200">
                Inbox Empty
              </h4>
              <p className="text-[11px] text-[#526680] dark:text-slate-400">
                No submissions received via contact forms yet.
              </p>
            </div>
          )}
        </div>

        {/* Message Detail View Column */}
        <div className="lg:col-span-1">
          {activeMessage ? (
            <div className="p-5 rounded-2xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-sm space-y-5 text-left animate-slide-up">
              <div className="pb-4 border-b border-[#E2ECF7] dark:border-[#123361] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-1 rounded bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF]">
                    Message Detail
                  </span>
                  <span className="text-[10px] text-[#526680] dark:text-slate-400 flex items-center gap-1">
                    <Calendar size={10} />
                    {formatDate(activeMessage.date || activeMessage.createdAt)}
                  </span>
                </div>

                <h3 className="text-sm font-black text-[#041E42] dark:text-slate-100 leading-tight">
                  {activeMessage.subject}
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <User size={13} className="text-[#0084FF] shrink-0" />
                  <span className="font-bold text-[#041E42] dark:text-slate-200">
                    {activeMessage.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={13} className="text-[#0084FF] shrink-0" />
                  <a
                    href={`mailto:${activeMessage.email}`}
                    className="text-[#006EE6] dark:text-[#38A3FF] font-semibold hover:underline"
                  >
                    {activeMessage.email}
                  </a>
                </div>
              </div>

              <div className="bg-[#F7FAFE] dark:bg-[#021329] p-4 rounded-xl border border-[#E2ECF7] dark:border-[#123361] text-xs text-[#3B4F6B] dark:text-slate-300 leading-relaxed font-normal whitespace-pre-wrap">
                {activeMessage.message}
              </div>

              <div className="flex gap-2 pt-2">
                {!activeMessage.read && (
                  <button
                    onClick={() => handleSelectMessage(activeMessage)}
                    className="flex items-center justify-center gap-1.5 flex-1 py-2 rounded-lg text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all cursor-pointer"
                  >
                    <Check size={12} />
                    Mark Read
                  </button>
                )}

                <button
                  onClick={() =>
                    handleDelete(activeMessage.id || activeMessage._id)
                  }
                  className="flex items-center justify-center gap-1.5 flex-1 py-2 rounded-lg text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all cursor-pointer"
                >
                  <Trash2 size={12} />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-2xl border border-dashed border-[#DCE8F6] dark:border-[#123361] text-center py-16 text-[#526680] dark:text-slate-400">
              <Eye
                size={28}
                className="mx-auto mb-2 text-[#94A8C4] dark:text-slate-600"
              />
              <p className="text-xs">
                Select a message from inbox list to view details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesInbox;
