// app/register/page.tsx
"use client";
import React, { useState, FormEvent, useEffect } from "react";
import Image from "next/image";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faCheckCircle,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import LoginPopup from "@/app/components/LoginPopup";
import { toast } from "react-hot-toast";

const CountdownBar = ({
  duration,
  onComplete,
}: {
  duration: number;
  onComplete: () => void;
}) => {
  const [progress, setProgress] = useState(100);
  useEffect(() => {
    if (duration <= 0) {
      onComplete();
      return;
    }
    const intervalTime = 50; // Update tiap 50ms
    const totalSteps = (duration * 1000) / intervalTime;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const newProgress = 100 - (currentStep / totalSteps) * 100;
      setProgress(newProgress);
      if (newProgress <= 0) {
        clearInterval(interval);
        onComplete();
      }
    }, intervalTime);
    return () => clearInterval(interval);
  }, [duration, onComplete]);

  return (
    <div className="w-full bg-gray-200 rounded-full h-1.5 mt-3 mb-1 overflow-hidden">
      <div
        className="bg-teal-500 h-1.5 rounded-full transition-all duration-100 ease-linear"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  );
};

export default function RegisterPage() {
  const [step, setStep] = useState<
    "emailInput" | "emailConfirm" | "codeVerify" | "setPassword" | "success"
  >("emailInput");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordChecks = [
    { label: "Minimal 8 karakter", met: password.length >= 8 },
    { label: "Mengandung huruf besar (A-Z)", met: /[A-Z]/.test(password) },
    { label: "Mengandung huruf kecil (a-z)", met: /[a-z]/.test(password) },
    { label: "Mengandung simbol (!@#$%...)", met: /[^A-Za-z0-9]/.test(password) },
  ];
  const isPasswordValid = passwordChecks.every((c) => c.met);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null); // Error general per step
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const router = useRouter();
  const [isLoginPopupOpen, setIsLoginPopupOpen] = useState(false);

  const validateEmailFormat = (emailToValidate: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailToValidate);

  // STEP 1: User input email
  const handleEmailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setValidationErrors({});
    if (!validateEmailFormat(email)) {
      setValidationErrors({ email: ["Format email tidak valid."] });
      return;
    }
    setIsLoading(true);
    // Panggil API untuk kirim kode verifikasi
    try {
      const res = await fetch("/api/auth/send-verification-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim kode verifikasi.");
      }
      toast.success(data.message || "Kode verifikasi dikirim!");
      setStep("codeVerify"); // Langsung ke step verifikasi kode
    } catch (err: unknown) {
      const error = err instanceof Error ? err.message : "Terjadi kesalahan.";
      setError(error);
      toast.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2: (Dihilangkan, konfirmasi implisit saat kirim kode)

  // STEP 3: User input kode verifikasi
  const handleCodeVerify = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setValidationErrors({});
    if (verificationCode.length !== 6 || !/^\d{6}$/.test(verificationCode)) {
      setValidationErrors({ code: ["Kode verifikasi harus 6 digit angka."] });
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: verificationCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memverifikasi kode.");
      }
      toast.success(data.message || "Kode berhasil diverifikasi!");
      setStep("setPassword");
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Terjadi kesalahan.";
      setError(errorMessage);
      toast.error(errorMessage || "Kode salah atau kedaluwarsa.");
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 4: User input password
  const handleSetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setValidationErrors({});
    if (!isPasswordValid) {
      setValidationErrors({
        password: ["Password belum memenuhi semua syarat keamanan."],
      });
      return;
    }
    if (password !== confirmPassword) {
      setValidationErrors({
        confirmPassword: ["Konfirmasi password tidak cocok."],
      });
      return;
    }
    setIsLoading(true);
    try {
      // Panggil API register yang sekarang menerima email dan password
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }), // Kirim email dan password baru
      });
      const data = await res.json();
      if (!res.ok) {
        // Tangani jika backend mengembalikan detail error Zod
        if (res.status === 400 && data.details) {
          setValidationErrors(data.details);
        }
        throw new Error(data.error || "Gagal menyelesaikan pendaftaran.");
      }
      toast.success(data.message || "Pendaftaran berhasil!");
      setStep("success");
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Terjadi kesalahan.";
      setError(errorMessage);
      toast.error(errorMessage || "Gagal mendaftar.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      // Redirect ke login page dengan Google sign in
      // Ini akan memastikan flow OAuth yang konsisten
      const result = await signIn("google", {
        callbackUrl: "/",
        redirect: false,
      });

      if (result?.error) {
        toast.error("Gagal masuk dengan Google.");
      } else if (result?.url) {
        // Redirect ke URL yang diberikan NextAuth
        window.location.href = result.url;
      }
    } catch {
      toast.error("Gagal masuk dengan Google.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case "emailInput":
        return (
          <>
            <h2 className="text-2xl font-bold text-center text-gray-800">
              Daftar Sekarang
            </h2>
            <p className="text-center text-gray-500 text-sm mt-1 mb-6">
              Sudah punya akun Bekasin?{" "}
              <button
                type="button"
                onClick={() => setIsLoginPopupOpen(true)}
                className="cursor-pointer text-teal-600 hover:text-teal-700 font-semibold"
              >
                Masuk
              </button>
            </p>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="cursor-pointer w-full flex items-center justify-center gap-2.5 mb-5 p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Image
                src="/img/google.png"
                alt="Google"
                width={20}
                height={20}
              />
              <span className="text-sm font-semibold text-gray-700">
                Google
              </span>
            </button>
            <div className="flex items-center my-5">
              <hr className="flex-grow border-gray-200" />
              <span className="mx-3 text-gray-400 text-xs">atau</span>
              <hr className="flex-grow border-gray-200" />
            </div>
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label htmlFor="email-register" className="sr-only">
                  Email
                </label>
                <input
                  type="email"
                  id="email-register"
                  placeholder="E-mail"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationErrors.email)
                      setValidationErrors((prev) => ({
                        ...prev,
                        email: undefined,
                      }));
                  }}
                  required
                  className={`w-full px-3.5 py-2.5 border rounded-lg focus:outline-none text-sm ${
                    validationErrors.email
                      ? "border-red-500"
                      : "border-gray-300 focus:border-teal-500"
                  }`}
                />
                {validationErrors.email ? (
                  <p className="text-xs text-red-500 mt-1.5">
                    {validationErrors.email.join(", ")}
                  </p>
                ) : (
                  <p className="text-xs text-gray-400 mt-1.5">
                    Contoh: email@bekasin.com
                  </p>
                )}
              </div>
              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}
              <button
                type="submit"
                className="cursor-pointer w-full py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                disabled={isLoading || !validateEmailFormat(email)}
              >
                {isLoading ? (
                  <>
                    <FontAwesomeIcon
                      icon={faSpinner}
                      className="animate-spin mr-2"
                    />{" "}
                    Memproses...
                  </>
                ) : (
                  "Daftar"
                )}
              </button>
            </form>
          </>
        );
      case "codeVerify":
        return (
          <>
            <h2 className="text-xl font-semibold text-center text-gray-800">
              Masukkan Kode Verifikasi
            </h2>
            <p className="text-center text-gray-500 text-sm mb-6">
              Kode 6 digit telah dikirim ke{" "}
              <span className="font-medium">{email}</span>. Periksa kotak masuk
              atau folder spam Anda.
            </p>
            <form onSubmit={handleCodeVerify} className="space-y-4">
              <div>
                <label htmlFor="verificationCode" className="sr-only">
                  Kode Verifikasi
                </label>
                <input
                  type="text"
                  id="verificationCode"
                  placeholder="Masukkan 6 digit kode"
                  value={verificationCode}
                  onChange={(e) => {
                    setVerificationCode(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    );
                    if (validationErrors.code)
                      setValidationErrors((prev) => ({
                        ...prev,
                        code: undefined,
                      }));
                  }}
                  required
                  maxLength={6}
                  className={`w-full p-3 text-center tracking-[0.5em] border rounded-md focus:outline-none sm:text-sm ${validationErrors.code ? "border-red-500 ring-red-500" : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"}`}
                />
                {validationErrors.code && (
                  <p className="text-xs text-red-500 mt-1 text-center">
                    {validationErrors.code.join(", ")}
                  </p>
                )}
              </div>
              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}
              <div className="flex justify-between items-center mt-4">
                <button
                  type="button"
                  className="text-xs text-gray-500 hover:text-teal-600"
                  onClick={() => {
                    setStep("emailInput");
                    setError(null);
                    setVerificationCode("");
                  }}
                >
                  Ubah Email
                </button>
                <button
                  type="button"
                  className="text-xs text-teal-600 hover:underline disabled:opacity-50"
                  onClick={() =>
                    handleEmailSubmit({
                      preventDefault: () => {},
                    } as React.FormEvent<HTMLFormElement>)
                  }
                  disabled={isLoading}
                >
                  Kirim Ulang Kode?
                </button>
              </div>
              <button
                type="submit"
                className="w-full p-3 cursor-pointer rounded-lg text-white bg-teal-500 hover:bg-teal-600 font-semibold transition-colors flex items-center justify-center disabled:opacity-70"
                disabled={isLoading || verificationCode.length !== 6}
              >
                {isLoading ? (
                  <>
                    <FontAwesomeIcon
                      icon={faSpinner}
                      className="animate-spin mr-2"
                    />{" "}
                    Memverifikasi...
                  </>
                ) : (
                  "Verifikasi Kode"
                )}
              </button>
            </form>
          </>
        );
      case "setPassword":
        return (
          <>
            <h2 className="text-xl font-semibold text-center text-gray-800">
              Buat Password Baru
            </h2>
            <p className="text-center text-gray-500 text-sm mb-6">
              Email Anda (<span className="font-medium">{email}</span>) telah
              diverifikasi. Silakan buat password baru.
            </p>
            <form onSubmit={handleSetPassword} className="space-y-4">
              <div>
                <label htmlFor="password-register" className="sr-only">
                  Password Baru
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password-register"
                    placeholder="Masukkan password baru"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (validationErrors.password)
                        setValidationErrors((prev) => ({
                          ...prev,
                          password: undefined,
                        }));
                    }}
                    required
                    minLength={8}
                    className={`w-full p-3 pr-10 border rounded-md focus:outline-none sm:text-sm ${validationErrors.password ? "border-red-500" : "border-gray-300 focus:border-teal-500"}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="cursor-pointer absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Lihat password"
                    }
                  >
                    <FontAwesomeIcon
                      icon={showPassword ? faEyeSlash : faEye}
                      className="w-4 h-4"
                    />
                  </button>
                </div>

                {/* Password Requirements Checklist */}
                <ul className="mt-2.5 space-y-1.5">
                  {passwordChecks.map((rule) => (
                    <li
                      key={rule.label}
                      className={`flex items-center gap-2 text-xs ${
                        rule.met
                          ? "text-teal-700 font-medium"
                          : "text-gray-400"
                      }`}
                    >
                      {rule.met ? (
                        <FontAwesomeIcon
                          icon={faCheckCircle}
                          className="w-3.5 h-3.5 text-teal-600 shrink-0"
                        />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border border-gray-300 inline-block shrink-0" />
                      )}
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>

                {validationErrors.password && (
                  <p className="text-xs text-red-500 mt-1.5">
                    {validationErrors.password.join(", ")}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="confirmPassword-register" className="sr-only">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword-register"
                    placeholder="Konfirmasi password baru Anda"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (validationErrors.confirmPassword)
                        setValidationErrors((prev) => ({
                          ...prev,
                          confirmPassword: undefined,
                        }));
                    }}
                    required
                    minLength={8}
                    className={`w-full p-3 pr-10 border rounded-md focus:outline-none sm:text-sm ${validationErrors.confirmPassword ? "border-red-500" : "border-gray-300 focus:border-teal-500"}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="cursor-pointer absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    aria-label={
                      showConfirmPassword
                        ? "Sembunyikan konfirmasi password"
                        : "Lihat konfirmasi password"
                    }
                  >
                    <FontAwesomeIcon
                      icon={showConfirmPassword ? faEyeSlash : faEye}
                      className="w-4 h-4"
                    />
                  </button>
                </div>
                {validationErrors.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">
                    {validationErrors.confirmPassword.join(", ")}
                  </p>
                )}
              </div>
              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}
              <button
                type="submit"
                className="cursor-pointer w-full p-3 rounded-lg text-white bg-teal-600 hover:bg-teal-700 font-semibold flex items-center justify-center disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                disabled={
                  isLoading ||
                  !isPasswordValid ||
                  password !== confirmPassword
                }
              >
                {isLoading ? (
                  <>
                    <FontAwesomeIcon
                      icon={faSpinner}
                      className="animate-spin mr-2"
                    />{" "}
                    Menyimpan...
                  </>
                ) : (
                  "Selesaikan Pendaftaran"
                )}
              </button>
            </form>
          </>
        );
      case "success":
        return (
          <div className="text-center">
            <FontAwesomeIcon
              icon={faCheckCircle}
              className="text-5xl text-green-500 mb-4"
            />
            <h2 className="text-xl font-semibold text-gray-800">
              Pendaftaran Berhasil!
            </h2>
            <p className="text-gray-600 text-sm my-2">
              Akun Anda telah berhasil dibuat.
            </p>
            <p className="text-xs text-gray-500">
              Anda akan dialihkan ke halaman login dalam beberapa detik...
            </p>
            <CountdownBar
              duration={5}
              onComplete={() => {
                router.push("/login"); /* router.push('/login'); */
              }}
            />
            <button
              onClick={() => router.push("/login")}
              className="mt-4 text-teal-600 hover:text-teal-700 text-sm font-medium underline"
            >
              Atau klik di sini untuk masuk sekarang
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen w-full bg-white flex flex-col">
      {/* Top Center Logo */}
      <header className="w-full pt-3 pb-2 flex justify-center">
        <Link href="/" aria-label="Kembali ke Beranda Bekasin">
          <Image
            src="/images/bekasin.svg"
            alt="Bekasin"
            width={200}
            height={68}
            className="h-16 w-auto"
            priority
          />
        </Link>
      </header>

      {/* Main 2-Column Content */}
      <main className="flex-1 flex items-center justify-center px-6 pb-12">
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 items-center gap-10 lg:gap-16">
          {/* Left Column: Illustration & Tagline */}
          <div className="hidden md:flex flex-col items-center text-center">
            <Image
              src="/images/register.png"
              alt="Ilustrasi Daftar Bekasin"
              width={360}
              height={320}
              className="w-[340px] max-w-full h-auto mb-6"
              priority
            />
            <h1 className="text-xl font-bold text-gray-800">
              Jual Beli Mudah Hanya di Bekasin
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              Gabung dan rasakan kemudahan bertransaksi di Bekasin
            </p>
          </div>

          {/* Right Column: Register Card */}
          <div className="bg-white p-8 rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.08)] border border-gray-100 w-full max-w-[400px] mx-auto">
            {renderStep()}
            {step !== "success" && (
              <p className="text-xs text-gray-500 text-center mt-6 leading-relaxed">
                Dengan mendaftar, saya menyetujui{" "}
                <Link
                  href="/terms"
                  className="text-teal-600 font-semibold hover:underline"
                >
                  Syarat &amp; Ketentuan
                </Link>{" "}
                serta{" "}
                <Link
                  href="/privacy"
                  className="text-teal-600 font-semibold hover:underline"
                >
                  Kebijakan Privasi Bekasin.
                </Link>
              </p>
            )}
          </div>
        </div>
      </main>

      <LoginPopup
        isOpen={isLoginPopupOpen}
        onClose={() => {
          setIsLoginPopupOpen(false);
          if (step === "success") {
            return;
          }
        }}
      />
    </div>
  );
}
