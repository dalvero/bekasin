// app/profile/setting/security/page.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FiSave,
  FiLoader,
  FiAlertCircle,
  FiInfo,
  FiArrowLeft,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

interface PasswordFormData {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
}

export default function SecuritySettingsPage() {
  const { status } = useSession({ required: true });

  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PasswordFormData>({
    newPassword: "",
    confirmPassword: "",
    currentPassword: "",
  });
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  useEffect(() => {
    if (status !== "authenticated") return;

    const controller = new AbortController();
    setIsLoadingStatus(true);
    fetch("/api/profile/password", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memeriksa status password.");
        return res.json();
      })
      .then((data) => {
        if (typeof data.hasPassword === "boolean") {
          setHasPassword(data.hasPassword);
        } else {
          throw new Error("Respons status password tidak valid.");
        }
      })
      .catch((err) => {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching password status:", err);
        toast.error(err.message || "Gagal memuat info keamanan.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingStatus(false);
      });

    return () => controller.abort();
  }, [status]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || hasPassword === null) return;

    setIsSubmitting(true);
    setValidationErrors({});

    const payload: PasswordFormData = {
      newPassword: formData.newPassword,
      confirmPassword: formData.confirmPassword,
    };
    if (hasPassword && formData.currentPassword !== undefined) {
      payload.currentPassword = formData.currentPassword;
    }

    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (!res.ok) {
        if (res.status === 400 && result.details) {
          setValidationErrors(result.details);
          throw new Error(result.error || "Data tidak valid.");
        }
        throw new Error(result.error || "Gagal menyimpan perubahan password.");
      }

      toast.success(result.message || "Perubahan berhasil disimpan!");
      setFormData({
        newPassword: "",
        confirmPassword: "",
        currentPassword: "",
      });
      if (
        !hasPassword &&
        result.message.toLowerCase().includes("ditambahkan")
      ) {
        setHasPassword(true);
      }
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error.message || "Terjadi kesalahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading" || isLoadingStatus) {
    return (
      <div className="flex justify-center items-center py-12">
        <FiLoader className="animate-spin text-xl text-teal-600" />
        <span className="ml-2 text-sm text-gray-600">
          Memuat pengaturan keamanan...
        </span>
      </div>
    );
  }

  if (hasPassword === null) {
    return (
      <div className="flex items-center justify-center space-x-2 text-red-600 bg-red-50 p-4 rounded-lg text-sm">
        <FiAlertCircle className="text-lg flex-shrink-0" />
        <span>Gagal memuat informasi keamanan akun. Coba lagi nanti.</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-gray-100">
        <Link
          href="/profile/setting"
          className="inline-flex items-center text-xs font-medium text-teal-600 hover:text-teal-700 mb-2"
        >
          <FiArrowLeft className="mr-1 w-3.5 h-3.5" />
          Kembali ke Pengaturan Profil
        </Link>
        <h1 className="text-lg font-bold text-gray-800">Pengaturan Keamanan</h1>
        <p className="text-xs text-gray-500">
          Kelola kata sandi dan keamanan akun Anda
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {hasPassword === false && (
          <div className="flex items-start space-x-2.5 p-3 bg-blue-50 text-blue-700 rounded-lg">
            <FiInfo className="mt-0.5 flex-shrink-0 w-4 h-4" />
            <p className="text-xs leading-relaxed">
              Anda saat ini login menggunakan metode OAuth (misal: Google) dan
              belum memiliki password lokal. Tambahkan password untuk opsi login
              tambahan.
            </p>
          </div>
        )}

        {hasPassword && (
          <div>
            <label
              htmlFor="currentPassword"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Password Saat Ini <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              value={formData.currentPassword || ""}
              onChange={handleChange}
              required={hasPassword}
              minLength={8}
              className={`w-full px-3 py-1.5 border rounded-md focus:outline-none text-sm ${
                validationErrors.currentPassword
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-300 focus:border-teal-500"
              }`}
              placeholder="Masukkan password saat ini"
            />
            {validationErrors.currentPassword && (
              <p className="mt-1 text-xs text-red-600">
                {validationErrors.currentPassword.join(", ")}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="newPassword"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              {hasPassword ? "Password Baru" : "Password"}{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              required
              minLength={8}
              className={`w-full px-3 py-1.5 border rounded-md focus:outline-none text-sm ${
                validationErrors.newPassword
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-300 focus:border-teal-500"
              }`}
              placeholder="Masukkan password baru"
            />
            {validationErrors.newPassword && (
              <p className="mt-1 text-xs text-red-600">
                {validationErrors.newPassword.join(", ")}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Konfirmasi Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              minLength={8}
              className={`w-full px-3 py-1.5 border rounded-md focus:outline-none text-sm ${
                validationErrors.confirmPassword
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-300 focus:border-teal-500"
              }`}
              placeholder="Ulangi password baru"
            />
            {validationErrors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">
                {validationErrors.confirmPassword.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-gray-50 border border-gray-100 p-3">
          <div className="flex items-start gap-2.5">
            <FiInfo
              className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-xs font-medium text-gray-800">
                Persyaratan Password
              </h3>
              <ul className="mt-1.5 text-xs text-gray-600 list-disc space-y-0.5 pl-4">
                <li>Minimal 8 karakter</li>
                <li>Kombinasi huruf dan angka</li>
                <li>Minimal satu huruf kapital</li>
                <li>Minimal satu karakter spesial (!@#$%^&*)</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-gray-100">
          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer w-full sm:w-auto inline-flex justify-center items-center px-4 py-1.5 rounded-md text-xs sm:text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              <>
                <FiLoader className="animate-spin mr-1.5 h-4 w-4" />
                Menyimpan...
              </>
            ) : (
              <>
                <FiSave className="mr-1.5 h-4 w-4" />
                {hasPassword ? "Perbarui Password" : "Buat Password"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
