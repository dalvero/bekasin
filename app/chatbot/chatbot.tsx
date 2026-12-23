// app/chatbot/Chatbot.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import ChatFab from "@/app/chatbot/components/chatfab";
import ChatPopup from "@/app/chatbot/components/chatpopup";
import LoginPopup from "@/app/components/LoginPopup";
import { MessageData } from "@/app/chatbot/components/message";

const Chatbot: React.FC = () => {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [messages, setMessages] = useState<MessageData[]>([
    {
      id: "initial-1",
      text: "Halo! Saya Eco Helper, asisten AI untuk platform BekasinAja! Ada yang bisa saya bantu terkait produk bekas, mitra reparasi, atau informasi lainnya? 🌱",
      sender: "bot",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated" && isOpen) {
      setIsOpen(false);
    }
  }, [status, isOpen]);

  const toggleChat = () => {
    if (!session?.user) {
      setIsOpen(false);
      setIsLoginOpen(true);
      return;
    }
    setIsOpen((prev) => !prev);
  };

  // Parsing respons streaming AI SDK dengan buffer + callback live update
  const parseStreamingResponse = async (
    response: Response,
    onChunk: (fullText: string) => void
  ): Promise<string> => {
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("No reader available");
    }

    let result = "";
    let buffer = "";
    const decoder = new TextDecoder();

    const processLine = (line: string) => {
      if (!line.startsWith("0:")) return;
      try {
        const parsed = JSON.parse(line.slice(2));
        if (typeof parsed === "string") {
          result += parsed;
          onChunk(result);
        }
      } catch {
        // Abaikan baris yang tidak valid
      }
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) processLine(line.trim());
      }
      if (buffer.trim()) processLine(buffer.trim());
    } finally {
      reader.releaseLock();
    }

    return result.trim();
  };

  const handleSendMessage = async (messageText: string) => {
    const userMessage: MessageData = {
      id: Date.now().toString() + "-user",
      text: messageText,
      sender: "user",
    };

    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setIsLoading(true);

    try {
      // Format riwayat chat untuk API (kecuali pesan awal)
      const chatHistory = messages
        .filter((msg) => msg.id !== "initial-1")
        .slice(-6); // Simpan 6 pesan terakhir untuk konteks

      const formattedMessages = [
        ...chatHistory.map((msg) => ({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text,
        })),
        {
          role: "user",
          content: messageText,
        },
      ];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: formattedMessages,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const botId = `${Date.now()}-bot`;
      const contentType = response.headers.get("content-type");

      if (contentType?.includes("text/plain")) {
        let added = false;
        const botText = await parseStreamingResponse(response, (partial) => {
          if (!partial.trim()) return;
          if (!added) {
            added = true;
            setIsLoading(false);
            setMessages((prev) => [
              ...prev,
              { id: botId, text: partial, sender: "bot" },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) => (m.id === botId ? { ...m, text: partial } : m))
            );
          }
        });
        if (!added && !botText) {
          setMessages((prev) => [
            ...prev,
            {
              id: botId,
              text: "Maaf, saya tidak dapat memproses permintaan Anda saat ini.",
              sender: "bot",
            },
          ]);
        }
      } else {
        const responseText = await response.text();
        let botText = responseText;
        try {
          const data = JSON.parse(responseText);
          botText = data.text || data.message || responseText;
        } catch {
          // Gunakan responseText apa adanya
        }
        setMessages((prev) => [
          ...prev,
          {
            id: botId,
            text:
              botText.trim() ||
              "Maaf, saya tidak dapat memproses permintaan Anda saat ini.",
            sender: "bot",
          },
        ]);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: MessageData = {
        id: Date.now().toString() + "-error",
        text: "Waduh, sepertinya ada kendala teknis. Coba lagi dalam beberapa saat ya! 😅",
        sender: "bot",
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <ChatFab onClick={toggleChat} isOpen={isOpen} />
      <ChatPopup
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        botName="Eco Helper AI"
      />
      <LoginPopup isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
};

export default Chatbot;
