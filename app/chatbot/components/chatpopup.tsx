// app/chatbot/components/ChatPopup.tsx
"use client";

import React, { useState, useRef, useEffect, FormEvent } from "react";
import { useSession } from "next-auth/react";
import Message, { MessageData } from "./message";
import LoginCard from "./login-card";
import ChatModeSelector from "./chat-mode-selector";
import CsChat from "./cs-chat";
import "../chatbot.css";

interface ChatPopupProps {
  isOpen: boolean;
  onClose: () => void;
  messages: MessageData[];
  onSendMessage: (messageText: string) => Promise<void>;
  isLoading: boolean;
  botName?: string;
  botAvatarUrl?: string;
}

interface UserData {
  name: string;
  email: string;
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

const ChatPopup: React.FC<ChatPopupProps> = ({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  isLoading,
  botName = "Eco Helper",
  botAvatarUrl,
}) => {
  const { data: session, status } = useSession();
  const [inputValue, setInputValue] = useState("");
  const [currentView, setCurrentView] = useState<
    "login" | "selector" | "chatbot" | "cs"
  >("selector");
  const [mounted, setMounted] = useState(false);

  const user: UserData | null = session?.user
    ? {
        name: session.user.name || "Pengguna",
        email: session.user.email || "",
      }
    : null;

  // Semua hook useRef
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMounted(true);
    localStorage.removeItem("chatbot_user");
  }, []);

  // Sinkronkan view dengan status sesi NextAuth
  useEffect(() => {
    if (status === "unauthenticated") {
      setCurrentView("login");
    } else if (status === "authenticated" && currentView === "login") {
      setCurrentView("selector");
    }
  }, [status, currentView]);

  // Efek scroll ke bawah
  useEffect(() => {
    if (isOpen && currentView === "chatbot") {
      scrollToBottom();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [isOpen, messages, currentView]);

  // Return awal untuk mencegah hydration mismatch
  if (!mounted) {
    return (
      <div
        className={`chat-popup ${isOpen ? "open" : ""}`}
        suppressHydrationWarning
      ></div>
    );
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogin = () => {
    setCurrentView("selector");
  };

  const handleModeSelect = (mode: "chatbot" | "cs") => {
    setCurrentView(mode);
  };

  const handleBackToSelector = () => {
    setCurrentView("selector");
  };

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (inputValue.trim() && !isLoading) {
      const text = inputValue.trim();
      setInputValue("");
      if (inputRef.current) inputRef.current.style.height = "auto";
      await onSendMessage(text);
    }
  };

  const renderContent = () => {
    if (!user || currentView === "login") {
      return <LoginCard onLogin={handleLogin} onClose={onClose} />;
    }

    if (currentView === "selector") {
      return (
        <ChatModeSelector
          onSelectMode={handleModeSelect}
          userName={user.name}
        />
      );
    }

    if (currentView === "cs") {
      return <CsChat onBack={handleBackToSelector} />;
    }

    // tampilan chatbot
    return (
      <>
        <div className="chat-popup-header">
          <button onClick={handleBackToSelector} className="back-btn">
            ←
          </button>
          {botAvatarUrl && (
            <img src={botAvatarUrl} alt={botName} className="header-icon" />
          )}
          <h3>{botName}</h3>
          <button
            onClick={onClose}
            className="chat-close-btn"
            aria-label="Close chat"
          >
            ×
          </button>
        </div>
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
        <form onSubmit={handleSubmit} className="chat-popup-input-area items-end">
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
            placeholder="Ketik pesanmu..."
            disabled={isLoading}
            aria-label="Chat input"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            aria-label="Send message"
          >
            <SendIcon />
          </button>
        </form>
      </>
    );
  };

  return (
    <div className={`chat-popup ${isOpen ? "open" : ""}`}>
      {renderContent()}
    </div>
  );
};

export default ChatPopup;
