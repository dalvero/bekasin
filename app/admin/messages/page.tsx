"use client";

import React, { useState, useEffect } from "react";
import {
  RefreshCw,
  X,
  Mail,
  MailOpen,
  CheckCircle,
  Clock,
  User,
  Send,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface CsMessage {
  id: string;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED";
  adminReply?: string;
  createdAt: string;
  repliedAt?: string;
  user: {
    name: string;
    email: string;
  };
}

const AdminMessagesPage: React.FC = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedMessages = getCache<CsMessage[]>(userId, "admin:messages");

  const [messages, setMessages] = useState<CsMessage[]>(cachedMessages ?? []);
  const [selectedMessage, setSelectedMessage] = useState<CsMessage | null>(
    null
  );
  const [replyText, setReplyText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(!cachedMessages);

  // Fetch messages dari database
  useEffect(() => {
    if (!userId) return;
    const existing = getCache<CsMessage[]>(userId, "admin:messages");
    if (existing) {
      setMessages(existing);
      setFetchLoading(false);
    }
    fetchMessages(Boolean(existing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const fetchMessages = async (silent = false) => {
    if (!silent) setFetchLoading(true);
    try {
      const response = await fetch("/api/admin/messages");
      if (!response.ok) throw new Error("Gagal mengambil pesan masuk");
      const data = await response.json();
      const next: CsMessage[] = data.messages || [];
      setMessages(next);
      setCache<CsMessage[]>(userId, "admin:messages", next);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleReply = async (messageId: string) => {
    if (!replyText.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageId,
          reply: replyText,
        }),
      });

      if (!response.ok) throw new Error("Gagal mengirim balasan");
      await fetchMessages(true);
      setReplyText("");
      setSelectedMessage(null);
    } catch (error) {
      console.error("Error replying:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      const response = await fetch(`/api/admin/messages/${messageId}/read`, {
        method: "PATCH",
      });
      if (!response.ok) return;

      setMessages((prev) => {
        const next = prev.map((msg) =>
          msg.id === messageId && msg.status === "UNREAD"
            ? { ...msg, status: "READ" as const }
            : msg
        );
        setCache<CsMessage[]>(userId, "admin:messages", next);
        return next;
      });
      setSelectedMessage((prev) =>
        prev && prev.id === messageId && prev.status === "UNREAD"
          ? { ...prev, status: "READ" }
          : prev
      );
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const STATUS_META: Record<
    string,
    { label: string; color: string; icon: React.ReactNode }
  > = {
    UNREAD: {
      label: "Belum Dibaca",
      color: "bg-red-100 text-red-800 border-l-red-500",
      icon: <Mail className="w-4 h-4 text-red-500" />,
    },
    READ: {
      label: "Sudah Dibaca",
      color: "bg-orange-100 text-orange-800 border-l-orange-500",
      icon: <MailOpen className="w-4 h-4 text-orange-500" />,
    },
    REPLIED: {
      label: "Sudah Dibalas",
      color: "bg-green-100 text-green-800 border-l-green-500",
      icon: <CheckCircle className="w-4 h-4 text-green-500" />,
    },
  };

  const getStatusIcon = (status: string) =>
    STATUS_META[status]?.icon ?? <Mail className="w-4 h-4" />;
  const getStatusText = (status: string) =>
    STATUS_META[status]?.label ?? status;
  const getStatusColor = (status: string) =>
    STATUS_META[status]?.color ?? "bg-gray-100 text-gray-800 border-l-gray-500";

  if (fetchLoading) {
    return (
      <div className="p-4 sm:p-6 text-center">
        <RefreshCw className="animate-spin mx-auto h-6 w-6 text-teal-600" />
        <p className="mt-2 text-sm text-gray-600">Memuat pesan masuk...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Pesan Masuk</h1>
          <p className="text-sm text-gray-500 mt-1">
            {messages.filter((m) => m.status === "UNREAD").length} pesan belum
            dibaca
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchMessages(false)}
          disabled={fetchLoading}
          className="cursor-pointer self-start sm:self-auto p-2 rounded-md hover:bg-gray-200 text-gray-600 disabled:opacity-50 transition-colors"
          title="Refresh data"
        >
          <RefreshCw
            className={`w-5 h-5 ${fetchLoading ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Messages List */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-800">
              Kotak Masuk ({messages.length})
            </h2>
          </div>

          <div className="divide-y max-h-[calc(100vh-300px)] overflow-y-auto">
            {messages.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Mail className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">Belum ada pesan masuk saat ini.</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors border-l-4 ${getStatusColor(
                    msg.status
                  )}`}
                  onClick={() => {
                    setSelectedMessage(msg);
                    if (msg.status === "UNREAD") {
                      markAsRead(msg.id);
                    }
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-900 text-sm">
                        {msg.user.email}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(msg.status)}
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {new Date(msg.createdAt).toLocaleDateString("id-ID")}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                    {msg.message.substring(0, 100)}...
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700">
                      {msg.user.name}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        msg.status === "UNREAD"
                          ? "bg-red-100 text-red-800"
                          : msg.status === "READ"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {getStatusText(msg.status)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Message Detail */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
          {selectedMessage ? (
            <>
              <div className="px-5 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-800">
                    Detail Pesan
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedMessage(null)}
                    className="cursor-pointer p-1.5 hover:bg-gray-100 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto">
                {/* User Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {selectedMessage.user.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {selectedMessage.user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>
                      {new Date(selectedMessage.createdAt).toLocaleString(
                        "id-ID"
                      )}
                    </span>
                  </div>
                </div>

                {/* Original Message */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">
                    Customer Message:
                  </h4>
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                    <p className="text-gray-800 whitespace-pre-wrap">
                      {selectedMessage.message}
                    </p>
                  </div>
                </div>

                {/* Admin Reply */}
                {selectedMessage.adminReply && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Your Reply:
                    </h4>
                    <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
                      <p className="text-gray-800 whitespace-pre-wrap">
                        {selectedMessage.adminReply}
                      </p>
                      {selectedMessage.repliedAt && (
                        <p className="text-xs text-gray-500 mt-2">
                          Replied:{" "}
                          {new Date(selectedMessage.repliedAt).toLocaleString(
                            "id-ID"
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Reply Section */}
                {selectedMessage.status !== "REPLIED" && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Send Reply:
                    </h4>
                    <div className="space-y-4">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Tulis balasan Anda di sini..."
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 resize-none text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleReply(selectedMessage.id)}
                        disabled={isLoading || !replyText.trim()}
                        className="cursor-pointer inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-xl hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? (
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4 mr-2" />
                        )}
                        {isLoading ? "Mengirim..." : "Kirim Balasan"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Mail className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">Pilih pesan untuk melihat detailnya.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminMessagesPage;
