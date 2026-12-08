// app/chatbot/components/Message.tsx
"use client";

import React from "react";
import "../chatbot.css";

export interface MessageData {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp?: string;
}

interface MessageProps {
  message: MessageData;
}

// Parsing markdown lanjutan untuk konten farming
const parseMarkdown = (text: string) => {
  // Pisah dengan newline ganda untuk paragraf
  const paragraphs = text.split(/\n\s*\n/);

  return paragraphs.map((paragraph, paragraphIndex) => {
    if (!paragraph.trim()) {
      return <br key={paragraphIndex} />;
    }

    // Pisah paragraf ke baris untuk list dan format
    const lines = paragraph.split("\n");
    const processedLines = lines
      .map((line, lineIndex) => {
        if (!line.trim()) return null;

        // Pemrosesan lanjutan untuk istilah farming dan format
        let processedText = line
          .replace(/\*{3,}/g, "**") // Ganti 3+ asterisk dengan 2
          .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>") // Ubah **text** jadi bold
          .replace(/\*([^*]+)\*/g, "<em>$1</em>") // Ubah *text* jadi italic
          // Sorot harga
          .replace(
            /(Rp\s?[\d.,]+)/g,
            "<strong style='color: #059669;'>$1</strong>"
          )
          // Sorot kuantitas
          .replace(/([0-9]+)\s?(kg|gram|ton|liter)/gi, "<strong>$1 $2</strong>")
          // Badge status
          .replace(
            /(TERSEDIA|HABIS|PREORDER|VERY_GOOD|GOOD|FAIR)/gi,
            "<span style='background: #dcfce7; padding: 2px 6px; border-radius: 4px; font-size: 0.85em; color: #065f46;'>$1</span>"
          )
          // Tangani list bernomor (1. 2. 3.)
          .replace(/^(\d+\.\s)(.+)/, "<strong>$1</strong>$2")
          // Tangani bullet point dengan strip
          .replace(
            /^(\s*-\s)(.+)/,
            "<span style='color: #6b7280;'>$1</span>$2"
          );

        // Cek apakah ini item list
        const isListItem = /^\s*[\d]+\./.test(line) || /^\s*-/.test(line);

        if (isListItem) {
          return (
            <div
              key={`${paragraphIndex}-${lineIndex}`}
              style={{
                marginLeft: "1rem",
                marginBottom: "0.25rem",
                lineHeight: "1.5",
              }}
              dangerouslySetInnerHTML={{ __html: processedText }}
            />
          );
        } else {
          return (
            <div
              key={`${paragraphIndex}-${lineIndex}`}
              style={{
                marginBottom: lineIndex === lines.length - 1 ? "0" : "0.25rem",
                lineHeight: "1.6",
              }}
              dangerouslySetInnerHTML={{ __html: processedText }}
            />
          );
        }
      })
      .filter(Boolean); // Hapus item null

    return (
      <div
        key={paragraphIndex}
        style={{
          marginBottom: paragraphIndex === paragraphs.length - 1 ? "0" : "1rem",
        }}
      >
        {processedLines}
      </div>
    );
  });
};

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.sender === "user";

  return (
    <div className={`message-container ${isUser ? "user" : "bot"}`}>
      <div className={`message-bubble ${isUser ? "user" : "bot"}`}>
        {parseMarkdown(message.text)}
      </div>
      {message.timestamp && (
        <div className="message-timestamp">{message.timestamp}</div>
      )}
    </div>
  );
};

export default Message;
