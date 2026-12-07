// app/login/page.tsx
"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoginPopup from "@/app/components/LoginPopup";
import { useSession } from "next-auth/react";

function LoadingState({ text = "Memuat..." }: { text?: string }) {
  return (
    <div className="w-full flex flex-col items-center justify-center min-h-screen pt-24 bg-white">
      <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mb-3" />
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();

  const [isPopupOpen, setIsPopupOpen] = useState(true);

  const handleClosePopup = () => {
    setIsPopupOpen(false);
    const callbackUrl = searchParams?.get("callbackUrl") || "/";
    router.replace(callbackUrl);
  };

  useEffect(() => {
    if (status === "authenticated") {
      const callbackUrl = searchParams?.get("callbackUrl") || "/";
      router.replace(callbackUrl);
    }
  }, [status, router, searchParams]);

  if (status === "loading" || status === "authenticated") {
    return (
      <LoadingState
        text={
          status === "authenticated"
            ? "Berhasil masuk, mengalihkan..."
            : "Memuat..."
        }
      />
    );
  }

  return (
    <>
      <LoginPopup isOpen={isPopupOpen} onClose={handleClosePopup} />
      {!isPopupOpen && (
        <div className="pt-32 text-center">
          <p className="text-gray-700">Anda dialihkan ke halaman login.</p>
          <p className="text-gray-500 text-sm">
            Jika popup tidak muncul, silakan coba lagi atau hubungi dukungan.
          </p>
          <button
            type="button"
            onClick={() => setIsPopupOpen(true)}
            className="cursor-pointer mt-4 text-teal-600 hover:underline font-medium"
          >
            Buka Ulang Popup Login
          </button>
        </div>
      )}
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="w-full min-h-screen bg-white">
      <Suspense fallback={<LoadingState text="Memuat halaman login..." />}>
        <LoginContent />
      </Suspense>
    </div>
  );
}
