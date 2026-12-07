// app/profile/setting/page.tsx
"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FiLoader, FiSave, FiEdit3 } from "react-icons/fi";
import { toast } from "react-hot-toast";
import AvatarPickerModal from "./components/AvatarPickerModal";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface AccountFormData {
  name: string;
  bio: string;
  phoneNumber: string;
}

interface ProfileMeCache extends AccountFormData {
  image: string | null;
}

const DEFAULT_AVATAR = "/img/profile/1.png";

export default function ProfileSettingPage() {
  const router = useRouter();
  const {
    data: session,
    status,
    update: updateSessionHook,
  } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/login?callbackUrl=/profile/setting");
    },
  });

  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cached = getCache<ProfileMeCache>(userId, "profileMe");

  const [formData, setFormData] = useState<AccountFormData>({
    name: cached?.name ?? "",
    bio: cached?.bio ?? "",
    phoneNumber: cached?.phoneNumber ?? "",
  });
  const [currentAvatar, setCurrentAvatar] = useState<string | null>(
    cached?.image ?? null
  );
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const [initialDataLoaded, setInitialDataLoaded] = useState(Boolean(cached));
  const [isSubmittingInfo, setIsSubmittingInfo] = useState(false);
  const [isSubmittingAvatar, setIsSubmittingAvatar] = useState(false);

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;

    const existing = getCache<ProfileMeCache>(userId, "profileMe");
    if (existing) {
      setFormData({
        name: existing.name,
        bio: existing.bio,
        phoneNumber: existing.phoneNumber,
      });
      setCurrentAvatar(existing.image);
      setInitialDataLoaded(true);
    }

    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/profile/me", {
          signal: controller.signal,
        });
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error || "Gagal mengambil data profil.");
        }
        const data = await res.json();
        const next: ProfileMeCache = {
          name: data.name || session?.user?.name || "",
          bio: data.bio || "",
          phoneNumber: data.phoneNumber || "",
          image: data.image || session?.user?.image || null,
        };
        setFormData({
          name: next.name,
          bio: next.bio,
          phoneNumber: next.phoneNumber,
        });
        setCurrentAvatar(next.image);
        setCache<ProfileMeCache>(userId, "profileMe", next);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching profile for settings:", err);
        if (!existing) {
          toast.error(
            err instanceof Error ? err.message : "Gagal memuat data pengaturan."
          );
          setFormData({
            name: session?.user?.name || "",
            bio: "",
            phoneNumber: "",
          });
          setCurrentAvatar(session?.user?.image || null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setInitialDataLoaded(true);
        }
      }
    })();

    return () => controller.abort();
  }, [
    status,
    userId,
    getCache,
    setCache,
    session?.user?.name,
    session?.user?.image,
  ]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAvatarSelectedAndUploaded = async (newAvatarUrl: string) => {
    if (!session?.user) return;
    setIsAvatarModalOpen(false);
    setIsSubmittingAvatar(true);
    const toastId = toast.loading("Memperbarui avatar...");

    try {
      const response = await fetch("/api/profile/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: newAvatarUrl }),
      });
      const result = await response.json();

      if (!response.ok) {
        const imageError =
          response.status === 400 ? result.details?.image?.[0] : undefined;
        throw new Error(
          imageError || result.error || "Gagal memperbarui avatar."
        );
      }

      toast.success("Avatar berhasil diperbarui!", { id: toastId });
      setCurrentAvatar(newAvatarUrl);
      setCache<ProfileMeCache>(userId, "profileMe", {
        ...formData,
        image: newAvatarUrl,
      });
      await updateSessionHook({
        user: { ...session.user, image: newAvatarUrl },
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui avatar.",
        { id: toastId }
      );
      console.error("Avatar update error:", err);
    } finally {
      setIsSubmittingAvatar(false);
    }
  };

  const handleSubmitProfileInfo = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session?.user) {
      toast.error("Sesi tidak valid.");
      return;
    }

    setIsSubmittingInfo(true);
    const toastId = toast.loading("Menyimpan informasi profil...");

    const trimmedName = formData.name.trim();
    const payloadToUpdate = {
      name: trimmedName,
      bio: formData.bio.trim() || null,
      phoneNumber: formData.phoneNumber.trim() || null,
    };

    try {
      const response = await fetch("/api/profile/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadToUpdate),
      });
      const result = await response.json();

      if (!response.ok) {
        const firstFieldError =
          response.status === 400 && result.details
            ? Object.values(result.details).flat()[0]
            : undefined;
        throw new Error(
          (typeof firstFieldError === "string" && firstFieldError) ||
            result.error ||
            "Gagal memperbarui informasi profil."
        );
      }

      toast.success("Informasi profil berhasil diperbarui!", { id: toastId });
      setCache<ProfileMeCache>(userId, "profileMe", {
        name: trimmedName,
        bio: formData.bio.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        image: currentAvatar,
      });
      if (trimmedName !== session.user.name) {
        await updateSessionHook({
          user: { ...session.user, name: trimmedName },
        });
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui informasi profil.",
        { id: toastId }
      );
    } finally {
      setIsSubmittingInfo(false);
    }
  };

  if (status === "loading" || !initialDataLoaded) {
    return (
      <div className="flex justify-center items-center py-12">
        <FiLoader className="animate-spin text-xl text-teal-600" />
        <span className="ml-2 text-sm text-gray-600">Memuat pengaturan...</span>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="text-center py-8">
        <p className="text-sm mb-3 text-gray-600">
          Gagal memuat data pengguna.
        </p>
        <Link
          href="/login"
          className="text-teal-600 hover:underline text-sm inline-block"
        >
          Login kembali
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pb-3 border-b border-gray-100">
        <h1 className="text-lg font-bold text-gray-800">Pengaturan Profil</h1>
        <p className="text-xs text-gray-500">
          Kelola informasi profil dan foto akun Anda
        </p>
      </div>

      {/* Avatar Section */}
      <div className="flex items-center gap-4 p-3.5 rounded-lg bg-gray-50 border border-gray-100">
        <div className="relative flex-shrink-0">
          <Image
            src={currentAvatar || DEFAULT_AVATAR}
            alt="Avatar"
            width={64}
            height={64}
            className="w-16 h-16 rounded-full object-cover border border-gray-200 bg-white"
          />
          <button
            type="button"
            onClick={() => setIsAvatarModalOpen(true)}
            disabled={isSubmittingAvatar}
            className="cursor-pointer absolute -bottom-1 -right-1 p-1.5 bg-teal-600 rounded-full text-white hover:bg-teal-700 disabled:opacity-50 shadow-xs"
            title="Edit Avatar"
            aria-label="Edit Avatar"
          >
            <FiEdit3 className="w-3 h-3" />
          </button>
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-gray-800 truncate">
            {formData.name || "Nama Pengguna"}
          </h2>
          <p className="text-xs text-gray-500 break-all">
            {session.user.email}
          </p>
        </div>
      </div>

      {/* Form Section */}
      <form onSubmit={handleSubmitProfileInfo} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="name"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Nama Lengkap
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={50}
              className="w-full px-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm"
              placeholder="Masukkan nama lengkap"
            />
          </div>

          <div>
            <label
              htmlFor="phoneNumber"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Nomor Telepon
            </label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm"
              placeholder="08..."
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium text-gray-700 mb-1"
          >
            Email (Tidak dapat diubah)
          </label>
          <input
            type="email"
            name="email"
            id="email"
            value={session.user.email || ""}
            readOnly
            className="w-full px-3 py-1.5 border border-gray-200 rounded-md bg-gray-50 cursor-not-allowed text-sm text-gray-500"
          />
        </div>

        <div>
          <label
            htmlFor="bio"
            className="block text-xs font-medium text-gray-700 mb-1"
          >
            Bio Singkat
          </label>
          <textarea
            id="bio"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            rows={3}
            maxLength={250}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm resize-none"
            placeholder="Ceritakan sedikit tentang diri Anda"
          />
          <p className="text-[11px] text-gray-400 mt-0.5 text-right">
            {formData.bio.length}/250
          </p>
        </div>

        <div className="flex justify-end pt-3 border-t border-gray-100">
          <button
            type="submit"
            disabled={isSubmittingInfo || status !== "authenticated"}
            className="cursor-pointer w-full sm:w-auto inline-flex justify-center items-center px-4 py-1.5 rounded-md text-xs sm:text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmittingInfo ? (
              <>
                <FiLoader className="animate-spin mr-1.5 h-4 w-4" />
                Menyimpan...
              </>
            ) : (
              <>
                <FiSave className="mr-1.5 h-4 w-4" />
                Simpan Info Pribadi
              </>
            )}
          </button>
        </div>
      </form>

      {/* Keamanan Akun */}
      <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">Keamanan Akun</h2>
          <p className="text-xs text-gray-500">
            Kelola kata sandi dan keamanan login Anda
          </p>
        </div>
        <Link
          href="/profile/setting/security"
          className="text-xs sm:text-sm font-medium text-teal-600 hover:text-teal-700 hover:underline inline-flex items-center"
        >
          Ubah Password & Keamanan →
        </Link>
      </div>

      {/* Avatar Modal */}
      {isAvatarModalOpen && (
        <AvatarPickerModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
          onAvatarSelect={handleAvatarSelectedAndUploaded}
          currentAvatarUrl={currentAvatar}
        />
      )}
    </div>
  );
}
