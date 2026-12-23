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

const escapeHtml = (input: string) =>
  input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Parsing markdown ringan yang aman dari XSS (escape HTML sebelum format)
const parseMarkdown = (text: string) => {
  const safeText = escapeHtml(text);
  // Pisah dengan newline ganda untuk paragraf
  const paragraphs = safeText.split(/\n\s*\n/);

  return paragraphs.map((paragraph, paragraphIndex) => {
    if (!paragraph.trim()) {
      return <br key={paragraphIndex} />;
    }

    // Pisah paragraf ke baris untuk list dan format
    const lines = paragraph.split("\n");
    const processedLines = lines
      .map((line, lineIndex) => {
        if (!line.trim()) return null;

        const trimmedLine = line.trim();
        // Garis pemisah markdown (---)
        if (/^-{3,}$/.test(trimmedLine)) {
          return (
            <hr
              key={`${paragraphIndex}-${lineIndex}`}
              style={{ border: "none", borderTop: "1px solid #d1d5db", margin: "0.4rem 0" }}
            />
          );
        }

        // Heading markdown (#, ##, ###) -> tampil tebal tanpa tanda #
        const headingMatch = trimmedLine.match(/^#{1,6}\s+(.+)$/);
        const baseText = headingMatch ? headingMatch[1] : line;

        let processedText = baseText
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

        if (headingMatch) {
          return (
            <div
              key={`${paragraphIndex}-${lineIndex}`}
              style={{ fontWeight: 700, marginTop: "0.35rem", marginBottom: "0.2rem" }}
              dangerouslySetInnerHTML={{ __html: processedText }}
            />
          );
        }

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
        {isUser ? message.text : parseMarkdown(message.text)}
      </div>
      {message.timestamp && (
        <div className="message-timestamp">{message.timestamp}</div>
      )}
    </div>
  );
};

export default Message;
