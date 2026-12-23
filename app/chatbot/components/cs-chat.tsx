"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import Message, { MessageData } from "./message";
import "../chatbot.css";

interface CsChatProps {
  onBack: () => void;
}

interface CsMessage {
  id: string;
  message: string;
  adminReply?: string;
  createdAt: string;
  repliedAt?: string;
  status: string;
}

const SendIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    width="20"
    height="20"
  >
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
);

const CsChat: React.FC<CsChatProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const loadChatHistory = useCallback(async () => {
    try {
      const response = await fetch("/api/cs-chat/history");
      if (response.status === 401) {
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }
        toast.error("Sesi berakhir. Silakan login kembali.");
        return;
      }

      const data = await response.json();

      if (data.success) {
        const formattedMessages: MessageData[] = [];

        if (data.messages.length === 0) {
          formattedMessages.push({
            id: "cs-initial",
            text: "Halo! Anda terhubung dengan Customer Service. Ada yang bisa kami bantu?",
            sender: "bot",
          });
        }

        data.messages.forEach((msg: CsMessage) => {
          formattedMessages.push({
            id: `user-${msg.id}`,
            text: msg.message,
            sender: "user",
          });

          if (msg.adminReply) {
            formattedMessages.push({
              id: `admin-${msg.id}`,
              text: msg.adminReply,
              sender: "bot",
            });
          }
        });

        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error("Error loading chat history:", error);
      setMessages([
        {
          id: "cs-initial",
          text: "Halo! Anda terhubung dengan Customer Service. Ada yang bisa kami bantu?",
          sender: "bot",
        },
      ]);
    } finally {
      setFetchLoading(false);
    }
  }, []);

  // Load & polling riwayat chat tiap 3 detik (skip saat tab tersembunyi)
  useEffect(() => {
    loadChatHistory();

    pollingRef.current = setInterval(() => {
      if (!document.hidden) loadChatHistory();
    }, 3000);

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [loadChatHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    if (!fetchLoading) {
      inputRef.current?.focus();
    }
  }, [messages, fetchLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = inputValue.trim();
    if (!text || isLoading) return;

    const userMessage: MessageData = {
      id: Date.now().toString() + "-user",
      text,
      sender: "user",
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setIsLoading(true);

    try {
      const response = await fetch("/api/cs-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      if (response.ok) {
        const confirmMessage: MessageData = {
          id: Date.now().toString() + "-confirm",
          text: "Pesan Anda telah diterima. CS kami akan segera merespon.",
          sender: "bot",
        };

        setMessages((prev) => [...prev, confirmMessage]);

        // Refresh chat history setelah 1 detik
        setTimeout(() => {
          loadChatHistory();
        }, 1000);
      } else {
        const errData = await response.json().catch(() => null);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString() + "-error",
            text: errData?.error || "Gagal mengirim pesan. Silakan coba lagi.",
            sender: "bot",
          },
        ]);
      }
    } catch (error) {
      console.error("Error sending CS message:", error);
      const errorMessage: MessageData = {
        id: Date.now().toString() + "-error",
        text: "Gagal mengirim pesan. Silakan coba lagi.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteChat = async () => {
    setConfirmDelete(false);
    try {
      const response = await fetch("/api/cs-chat/delete", {
        method: "DELETE",
      });

      if (response.ok) {
        setMessages([
          {
            id: "cs-initial",
            text: "Halo! Anda terhubung dengan Customer Service. Ada yang bisa kami bantu?",
            sender: "bot",
          },
        ]);
        toast.success("Chat berhasil dihapus!");
      } else {
        toast.error("Gagal menghapus chat!");
      }
    } catch (error) {
      console.error("Error deleting chat:", error);
      toast.error("Gagal menghapus chat!");
    }
  };

  if (fetchLoading) {
    return (
      <div className="cs-chat-container">
        <div className="chat-popup-header">
          <button onClick={onBack} className="back-btn">
            ←
          </button>
          <h3>Customer Service</h3>
          <span className="w-6" />
        </div>
        <div className="loading flex-1">Memuat riwayat chat...</div>
      </div>
    );
  }

  return (
    <div className="cs-chat-container">
      <div className="chat-popup-header">
        <button onClick={onBack} className="back-btn">
          ←
        </button>
        <h3>Customer Service</h3>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
          title="Hapus Chat"
          aria-label="Hapus Chat"
        >
          <FiTrash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Konfirmasi hapus inline di dalam popup */}
      {confirmDelete && (
        <div className="absolute inset-0 z-20 bg-black/30 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg p-4 w-full max-w-[240px] text-center space-y-3">
            <p className="text-xs font-medium text-gray-800">
              Yakin ingin menghapus semua chat CS?
            </p>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="flex-1 py-1.5 text-xs font-medium border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={deleteChat}
                className="flex-1 py-1.5 text-xs font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="chat-popup-messages">
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="message-container bot">
            <div className="message-bubble bot loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form
        onSubmit={handleSubmit}
        className="chat-popup-input-area items-end flex"
      >
        <textarea
          ref={inputRef}
          rows={1}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${Math.min(e.target.scrollHeight, 88)}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Ketik pesan untuk CS..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !inputValue.trim()}>
          <SendIcon />
        </button>
      </form>
    </div>
  );
};

export default CsChat;
