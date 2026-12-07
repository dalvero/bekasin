"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { FiCheck, FiX, FiMapPin, FiLoader } from "react-icons/fi";

const Map = dynamic(() => import("./ViewMap"), { ssr: false });

export interface PartnerItem {
  id: string;
  businessName: string;
  description: string;
  expertise: string[];
  location: string;
  latitude: number;
  longitude: number;
  contactPhone: string;
  contactEmail: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminNotes?: string | null;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
}

interface PartnerDetailModalProps {
  partner: PartnerItem;
  adminNotes: string;
  onAdminNotesChange: (notes: string) => void;
  isProcessing: boolean;
  onReview: (partnerId: string, status: "APPROVED" | "REJECTED") => void;
  onClose: () => void;
  statusBadge: React.ReactNode;
}

const hasSocialValue = (val?: string) => Boolean(val && val.trim() && val !== "-");

export default function PartnerDetailModal({
  partner,
  adminNotes,
  onAdminNotesChange,
  isProcessing,
  onReview,
  onClose,
  statusBadge,
}: PartnerDetailModalProps) {
  const showSocials =
    hasSocialValue(partner.instagram) ||
    hasSocialValue(partner.facebook) ||
    hasSocialValue(partner.website);

  return (
    <div
      className="fixed inset-0 bg-black/30 z-[1000] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl bg-white shadow-xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {partner.businessName}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Diajukan oleh: {partner.user.name} ({partner.user.email})
              </p>
            </div>
            {statusBadge}
          </div>

          {(partner.avatarUrl || partner.bannerUrl) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {partner.avatarUrl && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Foto Profil
                  </label>
                  <Image
                    src={partner.avatarUrl}
                    alt="Avatar"
                    width={200}
                    height={200}
                    className="w-full h-44 object-cover rounded-lg"
                  />
                </div>
              )}
              {partner.bannerUrl && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Banner
                  </label>
                  <Image
                    src={partner.bannerUrl}
                    alt="Banner"
                    width={400}
                    height={200}
                    className="w-full h-44 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Deskripsi
            </label>
            <p className="text-gray-900 text-sm">{partner.description}</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Keahlian
            </label>
            <div className="flex flex-wrap gap-2">
              {partner.expertise?.length ? (
                partner.expertise.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-gray-400">
                  Tidak ada keahlian yang ditentukan
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Lokasi
            </label>
            <p className="text-gray-900 mb-2 text-sm">
              <FiMapPin className="inline-block mr-1 text-teal-600" />
              {partner.location}
            </p>
            <div className="h-[200px] sm:h-[260px] w-full rounded-lg overflow-hidden">
              <Map latitude={partner.latitude} longitude={partner.longitude} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">Telepon</p>
              <p className="text-gray-900 text-sm break-all">
                {partner.contactPhone}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-gray-900 text-sm break-all">
                {partner.contactEmail}
              </p>
            </div>
          </div>

          {showSocials && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {hasSocialValue(partner.instagram) && (
                <div>
                  <p className="text-xs text-gray-500">Instagram</p>
                  <p className="text-gray-900 text-sm break-all">
                    {partner.instagram}
                  </p>
                </div>
              )}
              {hasSocialValue(partner.facebook) && (
                <div>
                  <p className="text-xs text-gray-500">Facebook</p>
                  <p className="text-gray-900 text-sm break-all">
                    {partner.facebook}
                  </p>
                </div>
              )}
              {hasSocialValue(partner.website) && (
                <div>
                  <p className="text-xs text-gray-500">Website</p>
                  <p className="text-gray-900 text-sm break-all">
                    {partner.website}
                  </p>
                </div>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="adminNotes"
              className="block text-xs font-medium text-gray-600 mb-1.5"
            >
              Catatan Admin
            </label>
            <textarea
              id="adminNotes"
              rows={3}
              value={adminNotes}
              onChange={(e) => onAdminNotesChange(e.target.value)}
              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500"
              placeholder="Tambahkan catatan untuk aplikasi ini..."
            />
          </div>
        </div>

        <div className="shrink-0 border-t border-gray-200 p-4 bg-gray-50 flex justify-end gap-2">
          {partner.status === "PENDING" && (
            <>
              <button
                type="button"
                onClick={() => onReview(partner.id, "APPROVED")}
                disabled={isProcessing}
                className="cursor-pointer inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-sm font-medium text-white rounded-lg disabled:opacity-50"
              >
                {isProcessing ? (
                  <FiLoader className="animate-spin mr-1.5 h-4 w-4" />
                ) : (
                  <FiCheck className="mr-1.5 h-4 w-4" />
                )}
                Setujui
              </button>
              <button
                type="button"
                onClick={() => onReview(partner.id, "REJECTED")}
                disabled={isProcessing}
                className="cursor-pointer inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-sm font-medium text-white rounded-lg disabled:opacity-50"
              >
                {isProcessing ? (
                  <FiLoader className="animate-spin mr-1.5 h-4 w-4" />
                ) : (
                  <FiX className="mr-1.5 h-4 w-4" />
                )}
                Tolak
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 rounded-lg"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
