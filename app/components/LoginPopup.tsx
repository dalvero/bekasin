"use client";

import { useState, FormEvent, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTimes,
  faSpinner,
  faEnvelope,
  faLock,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import { signIn, useSession } from "next-auth/react";
import { toast } from "react-hot-toast";

interface LoginPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginPopup: React.FC<LoginPopupProps> = ({ isOpen, onClose }) => {
  const { data: session, status } = useSession();
  const [loginMethod, setLoginMethod] = useState<
    "oauth" | "credentials" | "email"
  >("oauth");

  // Cek apakah email provider tersedia
  const isEmailProviderAvailable = Boolean(
    process.env.NEXT_PUBLIC_EMAIL_PROVIDER_ENABLED
  );

  // State loading
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [isLoadingCredentials, setIsLoadingCredentials] = useState(false);
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);

  // State form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailForLink, setEmailForLink] = useState("");

  // State error
  const [credentialsError, setCredentialsError] = useState("");
  const [emailError, setEmailError] = useState("");

  const handleGoogleSignIn = async () => {
    setIsLoadingGoogle(true);
    try {
      const result = await signIn("google", {
        callbackUrl: window.location.pathname || "/",
        redirect: false,
      });

      if (result?.error) {
        toast.error("Gagal masuk dengan Google. Silakan coba lagi.");
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch (error) {
      console.error("[GOOGLE_SIGNIN_ERROR]", error);
      toast.error("Gagal memulai proses masuk dengan Google.");
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  const handleCredentialsSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCredentialsError("");

    if (!email.trim() || !password.trim()) {
      setCredentialsError("Email dan password harus diisi");
      return;
    }

    setIsLoadingCredentials(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password: password,
        redirect: false,
      });

      if (result?.error) {
        setCredentialsError(result.error);
        toast.error(result.error);
      } else if (result?.ok) {
        toast.success("Berhasil masuk!");
        onClose();
        if (
          window.location.pathname === "/login" ||
          window.location.pathname === "/register"
        ) {
          const params = new URLSearchParams(window.location.search);
          const callbackUrl = params.get("callbackUrl") || "/";
          const isSafePath =
            callbackUrl.startsWith("/") && !callbackUrl.startsWith("//");
          window.location.href = isSafePath ? callbackUrl : "/";
        } else {
          window.location.reload();
        }
      }
    } catch (error) {
      console.error("[CREDENTIALS_SIGNIN_ERROR]", error);
      setCredentialsError("Terjadi kesalahan saat login");
      toast.error("Terjadi kesalahan saat login");
    } finally {
      setIsLoadingCredentials(false);
    }
  };

  const validateEmail = (email: string): string => {
    if (!email.trim()) return "Email tidak boleh kosong.";
    if (!/\S+@\S+\.\S+/.test(email)) return "Format email tidak valid.";
    return "";
  };

  const handleEmailSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateEmail(emailForLink);
    if (validationError) {
      setEmailError(validationError);
      toast.error(validationError);
      return;
    }

    setEmailError("");
    setIsLoadingEmail(true);
    const loadingToastId = toast.loading(
      "Mengirim link login ke email Anda..."
    );

    try {
      const result = await signIn("email", {
        email: emailForLink,
        redirect: false,
      });

      toast.dismiss(loadingToastId);

      if (result?.error) {
        console.error("Email SignIn Error from NextAuth:", result.error);
        toast.error("Gagal mengirim email verifikasi. Silakan coba lagi.");
      } else if (result?.ok) {
        toast.success(
          `Link login telah dikirim ke ${emailForLink}. Silakan periksa kotak masuk Anda.`
        );
      }
    } catch (error) {
      toast.dismiss(loadingToastId);
      console.error("[EMAIL_SIGNIN_ERROR]", error);
      toast.error("Gagal mengirim link login.");
    } finally {
      setIsLoadingEmail(false);
    }
  };

  useEffect(() => {
    if (isOpen && session && status === "authenticated") {
      onClose();
    }
  }, [isOpen, session, status, onClose]);

  useEffect(() => {
    if (!isOpen) {
      // Reset semua state saat popup ditutup
      setLoginMethod("oauth");
      setEmail("");
      setPassword("");
      setEmailForLink("");
      setShowPassword(false);
      setCredentialsError("");
      setEmailError("");
      setIsLoadingGoogle(false);
      setIsLoadingCredentials(false);
      setIsLoadingEmail(false);
    }
  }, [isOpen]);

  const renderLoginMethod = () => {
    switch (loginMethod) {
      case "credentials":
        return (
          <form onSubmit={handleCredentialsSignIn} className="space-y-4">
            <div>
              <label htmlFor="email-credentials" className="sr-only">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="text-gray-400 h-4 w-4"
                  />
                </div>
                <input
                  id="email-credentials"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (credentialsError) setCredentialsError("");
                  }}
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:border-teal-500 sm:text-sm"
                  placeholder="Masukkan email Anda"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password-credentials" className="sr-only">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <FontAwesomeIcon
                    icon={faLock}
                    className="text-gray-400 h-4 w-4"
                  />
                </div>
                <input
                  id="password-credentials"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (credentialsError) setCredentialsError("");
                  }}
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:border-teal-500 sm:text-sm"
                  placeholder="Masukkan password Anda"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="cursor-pointer absolute inset-y-0 right-0 pr-3.5 flex items-center"
                >
                  <FontAwesomeIcon
                    icon={showPassword ? faEyeSlash : faEye}
                    className="text-gray-400 h-4 w-4"
                  />
                </button>
              </div>
            </div>

            {credentialsError && (
              <p className="text-xs text-red-600">{credentialsError}</p>
            )}

            <button
              type="submit"
              className="w-full cursor-pointer p-3 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-semibold flex items-center justify-center shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={
                isLoadingCredentials || !email.trim() || !password.trim()
              }
            >
              {isLoadingCredentials ? (
                <>
                  <FontAwesomeIcon
                    icon={faSpinner}
                    className="animate-spin mr-2.5"
                  />
                  Memproses...
                </>
              ) : (
                "Masuk"
              )}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setLoginMethod("oauth")}
                className="text-sm text-teal-600 cursor-pointer hover:text-teal-700 font-medium"
              >
                Kembali ke pilihan login lain
              </button>
            </div>
          </form>
        );

      case "email":
        return (
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div>
              <label htmlFor="email-magic-link" className="sr-only">
                Alamat Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="text-gray-400 h-4 w-4"
                  />
                </div>
                <input
                  id="email-magic-link"
                  type="email"
                  value={emailForLink}
                  onChange={(e) => {
                    setEmailForLink(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                  className={`w-full pl-10 pr-3 py-2.5 border rounded-lg shadow-sm focus:outline-none focus:ring-2 sm:text-sm
                    ${
                      emailError
                        ? "border-red-400 ring-red-400 focus:ring-red-500 focus:border-red-500"
                        : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                    }`}
                  placeholder="Masukkan alamat email Anda"
                  required
                />
              </div>
              {emailError && (
                <p className="mt-1.5 text-xs text-red-600">{emailError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer p-3 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-semibold flex items-center justify-center shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isLoadingEmail || !emailForLink.trim()}
            >
              {isLoadingEmail ? (
                <>
                  <FontAwesomeIcon
                    icon={faSpinner}
                    className="animate-spin mr-2.5"
                  />
                  Mengirim Link...
                </>
              ) : (
                "Kirim Link Login"
              )}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setLoginMethod("oauth")}
                className="cursor-pointer text-sm text-teal-600 hover:text-teal-700 font-medium"
              >
                Kembali ke pilihan login lain
              </button>
            </div>
          </form>
        );

      default: // oauth
        return (
          <div className="space-y-4">
            <button
              type="button"
              className="w-full cursor-pointer p-3 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 flex items-center justify-center shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={handleGoogleSignIn}
              disabled={isLoadingGoogle}
            >
              {isLoadingGoogle ? (
                <>
                  <FontAwesomeIcon
                    icon={faSpinner}
                    className="animate-spin mr-2.5 text-teal-600"
                  />
                  <Image
                    src="/img/google.png"
                    alt="Google"
                    width={20}
                    height={20}
                    className="w-5 h-5"
                  />
                </>
              ) : (
                <Image
                  src="/img/google.png"
                  alt="Google"
                  width={20}
                  height={20}
                  className="w-5 h-5 mr-2.5"
                />
              )}
              {isLoadingGoogle ? "Memproses..." : "Lanjutkan dengan Google"}
            </button>

            <div className="flex items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="px-3 text-gray-400 text-xs font-medium">
                ATAU
              </span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <button
              type="button"
              onClick={() => setLoginMethod("credentials")}
              className="w-full p-3 cursor-pointer bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-semibold flex items-center justify-center shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-teal-600"
            >
              Masuk dengan Email & Password
            </button>

            {/* Hanya tampilkan jika email provider tersedia */}
            {isEmailProviderAvailable && (
              <button
                type="button"
                onClick={() => setLoginMethod("email")}
                className="w-full cursor-pointer p-3 bg-white border border-teal-500 text-teal-600 rounded-lg font-medium hover:bg-teal-50 flex items-center justify-center shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-teal-500"
              >
                Kirim Link Login ke Email
              </button>
            )}
          </div>
        );
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/30 z-[1000] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer absolute top-3 right-3 sm:top-4 sm:right-4 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          aria-label="Tutup"
        >
              <FontAwesomeIcon icon={faTimes} className="h-5 w-5" />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-teal-600">
                Masuk ke Bekasin
              </h2>
              <p className="text-sm text-gray-500 mt-1.5">
                Belum punya akun?{" "}
                <Link
                  href="/register"
                  onClick={onClose}
                  className="font-semibold text-teal-500 hover:text-teal-600 hover:underline"
                >
                  Daftar Gratis
                </Link>
              </p>
            </div>

            {renderLoginMethod()}

            <p className="text-xs text-gray-500 text-center mt-6 pt-4 border-t border-gray-200">
              Dengan melanjutkan, Anda menyetujui{" "}
              <Link
                href="/terms"
                onClick={onClose}
                className="font-medium text-teal-500 hover:text-teal-600 hover:underline"
              >
                Ketentuan Layanan
              </Link>{" "}
              &{" "}
              <Link
                href="/privacy"
                onClick={onClose}
                className="font-medium text-teal-500 hover:text-teal-600 hover:underline"
              >
                Kebijakan Privasi
              </Link>{" "}
              kami.
            </p>
      </div>
    </div>
  );
};

export default LoginPopup;
