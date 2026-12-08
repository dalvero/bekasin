"use client";

import { KecamatanDetail } from "@prisma/client";
import {
  FiEdit2,
  FiTrash2,
  FiEye,
  FiMapPin,
  FiUsers,
  FiHome,
} from "react-icons/fi";
import ImageWithFallback from "@/app/components/ImageWithFallback";

interface KecamatanTableProps {
  kecamatans: KecamatanDetail[];
  onView: (namaKecamatanEncoded: string) => void;
  onEdit: (id: string) => void;
  onDelete: (kecamatan: KecamatanDetail) => void;
}

export default function KecamatanTable({
  kecamatans,
  onView,
  onEdit,
  onDelete,
}: KecamatanTableProps) {
  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      {/* Tampilan Tabel Desktop */}
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Kecamatan
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Kab/Kota
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Penduduk
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Terakhir Update
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {kecamatans.map((kec) => (
                <tr key={kec.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      {kec.logoKecamatanUrl || kec.bannerKecamatanUrl ? (
                        <ImageWithFallback
                          src={kec.logoKecamatanUrl || kec.bannerKecamatanUrl!}
                          alt={kec.nama}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-md object-cover bg-gray-100 flex-shrink-0"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-md bg-gray-200 flex items-center justify-center flex-shrink-0">
                          <FiMapPin className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div className="ml-4 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {kec.nama}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {kec.id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700 flex items-center">
                      <FiHome className="w-4 h-4 mr-1.5 text-gray-400 flex-shrink-0" />
                      <span className="truncate">
                        {kec.kabupatenKota || "-"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">
                    {kec.jumlahPenduduk?.toLocaleString("id-ID") || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(kec.updatedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => onView(encodeURIComponent(kec.nama))} // Kirim nama kecamatan yang sudah di-encode
                        className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                        title={`Lihat halaman publik ${kec.nama}`}
                      >
                        <FiEye className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => onEdit(kec.id)}
                        className="text-indigo-600 hover:text-indigo-800 p-1 rounded hover:bg-indigo-50 transition-colors"
                        title={`Edit ${kec.nama}`}
                      >
                        <FiEdit2 className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => onDelete(kec)}
                        className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                        title={`Hapus ${kec.nama}`}
                      >
                        <FiTrash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="block md:hidden">
        <div className="divide-y divide-gray-200">
          {kecamatans.map((kec) => (
            <div
              key={kec.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  {kec.logoKecamatanUrl || kec.bannerKecamatanUrl ? (
                    <ImageWithFallback
                      src={kec.logoKecamatanUrl || kec.bannerKecamatanUrl!}
                      alt={kec.nama}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-lg object-cover bg-gray-100"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                      <FiMapPin className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {kec.nama}
                      </h3>
                      <p className="text-xs text-gray-500 truncate mt-1">
                        ID: {kec.id}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 ml-2">
                      <button
                        onClick={() => onView(encodeURIComponent(kec.nama))}
                        className="text-blue-600 hover:text-blue-800 p-1.5 rounded hover:bg-blue-50 transition-colors"
                        title={`Lihat halaman publik ${kec.nama}`}
                      >
                        <FiEye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onEdit(kec.id)}
                        className="text-indigo-600 hover:text-indigo-800 p-1.5 rounded hover:bg-indigo-50 transition-colors"
                        title={`Edit ${kec.nama}`}
                      >
                        <FiEdit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(kec)}
                        className="text-red-600 hover:text-red-800 p-1.5 rounded hover:bg-red-50 transition-colors"
                        title={`Hapus ${kec.nama}`}
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <FiHome className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                      <span className="truncate">
                        {kec.kabupatenKota || "-"}
                      </span>
                    </div>

                    <div className="flex items-center text-sm text-gray-600">
                      <FiUsers className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                      <span>
                        {kec.jumlahPenduduk?.toLocaleString("id-ID") || "-"}{" "}
                        penduduk
                      </span>
                    </div>

                    <div className="text-xs text-gray-500">
                      Update: {formatDate(kec.updatedAt)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
