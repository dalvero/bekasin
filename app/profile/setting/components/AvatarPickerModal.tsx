// app/profile/setting/components/AvatarPickerModal.tsx
"use client";

import { useState, ChangeEvent, useEffect } from "react";
import Image from "next/image";
import {
  FiUpload,
  FiX,
  FiLoader,
  FiImage,
  FiSave,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAvatarSelect: (avatarUrl: string) => Promise<void>; // Ubah jadi Promise untuk handle async
  currentAvatarUrl?: string | null;
}

const defaultAvatars: string[] = [];
for (let i = 1; i <= 20; i++) {
  defaultAvatars.push(`/img/profile/${i}.png`); // Path relatif untuk default avatar
}

const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  onClose,
  onAvatarSelect,
  currentAvatarUrl,
}) => {
  // State untuk menyimpan pilihan avatar (bisa URL default atau URL hasil upload)
  const [selectedAvatarForSubmission, setSelectedAvatarForSubmission] =
    useState<string | null>(null);
  // State untuk UI preview saja
  const [previewImage, setPreviewImage] = useState<string | null>(
    currentAvatarUrl ?? null
  );

  const [customFile, setCustomFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Saat modal dibuka, set preview dan pilihan awal
  useEffect(() => {
    if (isOpen) {
      setPreviewImage(currentAvatarUrl ?? null);
      if (currentAvatarUrl && defaultAvatars.includes(currentAvatarUrl)) {
        setSelectedAvatarForSubmission(currentAvatarUrl); // Jika avatar saat ini adalah default
      } else {
        setSelectedAvatarForSubmission(null); // Jika custom atau belum ada
      }
      setCustomFile(null); // Reset file custom setiap kali modal dibuka
    }
  }, [isOpen, currentAvatarUrl]); // Jangan tambahkan defaultAvatars ke dependency array

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      // Validasi frontend (ukuran, tipe)
      if (file.size > 1 * 1024 * 1024) {
        toast.error("Ukuran avatar maksimal 1MB.");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error("Format avatar JPG, PNG, WEBP.");
        return;
      }

      setCustomFile(file);
      setPreviewImage(URL.createObjectURL(file)); // Update preview dengan file lokal
      setSelectedAvatarForSubmission(null); // Hapus pilihan default jika upload custom
      event.target.value = ""; // Reset input file
    }
  };

  const handleSelectDefault = (avatarUrl: string) => {
    setPreviewImage(avatarUrl); // Update preview
    setSelectedAvatarForSubmission(avatarUrl); // Ini yang akan disubmit
    setCustomFile(null); // Hapus file custom jika ada
    // URL.revokeObjectURL tidak perlu untuk path default statis
  };

  const handleConfirmSelection = async () => {
    if (isUploading) return;

    // Jika user memilih avatar default
    if (
      selectedAvatarForSubmission &&
      defaultAvatars.includes(selectedAvatarForSubmission)
    ) {
      // Untuk avatar default, kita kirim path relatifnya SAJA.
      // API backend (PUT /api/profile/me) yang akan bertanggung jawab
      // untuk menyimpannya apa adanya atau mengubahnya jadi URL absolut jika perlu (meskipun biasanya path relatif sudah cukup untuk <Image src="...">).
      // Zod di backend untuk 'image' di updateUserProfileSchema perlu diubah agar tidak strict 'url()' untuk kasus ini,
      // atau kita buat field terpisah, atau API /api/profile/me yang handle.
      // **Untuk sekarang, kita asumsikan API /api/profile/me bisa menerima path relatif untuk default avatar**
      // atau kita bisa buat URL absolut di sini (kurang ideal jika base path berubah).
      // Paling aman: API /api/profile/me yang akan menyimpan path /img/profile/X.png
      await onAvatarSelect(selectedAvatarForSubmission);
      // onClose(); // Biarkan parent yang handle onClose setelah onAvatarSelect selesai
      return;
    }

    // Jika user mengunggah file custom baru
    if (customFile) {
      setIsUploading(true);
      toast.loading("Mengunggah avatar...");
      try {
        // Gunakan API upload yang sudah ada
        const response = await fetch(
          `/api/upload?folder=avatars&filename=${encodeURIComponent(customFile.name)}`,
          {
            method: "POST",
            body: customFile,
          }
        );
        const result = await response.json();
        toast.dismiss();

        if (!response.ok || !result.success || !result.url) {
          throw new Error(result.error || "Gagal mengunggah avatar.");
        }
        // URL dari Vercel Blob adalah URL absolut dan valid
        await onAvatarSelect(result.url);
        // onClose(); // Biarkan parent yang handle
      } catch (error) {
        toast.dismiss();
        toast.error(
          error instanceof Error ? error.message : "Gagal mengunggah avatar."
        );
        console.error("Avatar upload error:", error);
      } finally {
        setIsUploading(false);
      }
    } else if (
      currentAvatarUrl &&
      !selectedAvatarForSubmission &&
      !customFile
    ) {
      // Jika user tidak memilih apa-apa dan avatar saat ini ada (dan bukan default yg dipilih ulang)
      // maka tidak ada perubahan, cukup tutup modal.
      onClose();
    } else {
      toast.error("Pilih avatar dari koleksi atau unggah gambar baru.");
    }
  };

  // Cleanup URL Object saat komponen unmount atau preview berubah jika customFilePreview ada
  useEffect(() => {
    const currentPreview = previewImage; // Simpan nilai preview saat effect dibuat
    return () => {
      if (currentPreview && currentPreview.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreview);
        // console.log("Revoked blob URL:", currentPreview);
      }
    };
  }, [previewImage]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/30 flex items-center justify-center z-[1000] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-4 sm:p-5 space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h3 className="text-base sm:text-lg font-semibold text-gray-800">
            Ganti Foto Profil
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100"
            aria-label="Tutup"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Pilihan Avatar Default (tanpa scroll) */}
        <div className="border-b border-gray-200 pb-4">
          <p className="text-xs font-medium text-gray-600 mb-2.5">
            Pilih dari avatar default:
          </p>
          <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
            {defaultAvatars.map((avatarPath) => (
              <div
                key={avatarPath}
                onClick={() => handleSelectDefault(avatarPath)}
                className={`relative aspect-square rounded-full overflow-hidden cursor-pointer border-2 ${
                  selectedAvatarForSubmission === avatarPath
                    ? "border-teal-600 ring-2 ring-teal-400 ring-offset-1"
                    : "border-gray-200 hover:border-teal-400"
                }`}
              >
                <Image
                  src={avatarPath}
                  alt={`Avatar ${avatarPath.split("/").pop()?.split(".")[0]}`}
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Opsi Unggah Gambar Sendiri */}
        <div>
          <p className="text-xs font-medium text-gray-600 mb-2.5">
            Atau unggah foto Anda sendiri:
          </p>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-gray-100 overflow-hidden relative shadow-xs flex items-center justify-center shrink-0">
              {previewImage ? (
                <Image
                  src={previewImage}
                  alt="Preview Avatar"
                  fill
                  className="object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "/images/default-avatar.png";
                    setPreviewImage("/images/default-avatar.png");
                  }}
                />
              ) : (
                <FiImage className="text-2xl text-gray-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <label
                htmlFor="custom-avatar-upload"
                className="w-full cursor-pointer px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 flex items-center justify-center"
              >
                <FiUpload className="mr-2 h-4 w-4 shrink-0" />
                <span className="truncate">
                  {customFile ? customFile.name : "Pilih File (Max 1MB)"}
                </span>
              </label>
              <input
                type="file"
                id="custom-avatar-upload"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
              {isUploading && (
                <p className="text-xs text-teal-600 mt-1.5 flex items-center">
                  <FiLoader className="animate-spin mr-1" /> Mengunggah...
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-gray-200 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmSelection}
            disabled={
              isUploading || (!selectedAvatarForSubmission && !customFile)
            }
            className="cursor-pointer px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <FiLoader className="animate-spin mr-1.5" />
            ) : (
              <FiSave className="mr-1.5" />
            )}
            Simpan Avatar
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvatarPickerModal;
