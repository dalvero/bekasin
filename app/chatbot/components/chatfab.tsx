// app/chatbot/components/chatfab.tsx
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import "../chatbot.css";

interface ChatFabProps {
  onClick: () => void;
  isOpen: boolean;
}

const ChatAppIcon = () => (
  <Image src="/img/chatbot.svg" alt="chatbot" width={28} height={28} />
);

const CloseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.8}
    stroke="currentColor"
    width="22"
    height="22"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

const ChatFab: React.FC<ChatFabProps> = ({ onClick, isOpen }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <button
      className="fixed bottom-0 right-5 bg-teal-700 hover:bg-teal-800 text-white border-none rounded-t-[10px] w-[104px] h-[38px] shadow-lg cursor-pointer flex justify-center items-center z-[999] transition-all duration-200 ease-in-out"
      onClick={onClick}
      aria-label={isOpen ? "Tutup obrolan" : "Buka obrolan"}
      title={isOpen ? "Tutup obrolan" : "Buka obrolan"}
    >
      {isOpen ? <CloseIcon /> : <ChatAppIcon />}
    </button>
  );
};

export default ChatFab;
