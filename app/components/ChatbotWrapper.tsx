"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const Chatbot = dynamic(() => import("@/app/chatbot/chatbot"), {
  ssr: false,
});

export default function ChatbotWrapper() {
  const pathname = usePathname();
  const isHiddenRoute =
    pathname === "/register" ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/mitra/dashboard") ||
    pathname?.startsWith("/mystore");

  if (isHiddenRoute) return null;
  return <Chatbot />;
}
