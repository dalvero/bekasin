"use client";

import { useState, useEffect, FormEvent } from "react";
import { KecamatanDetail } from "@prisma/client";
import { FiSave, FiLoader } from "react-icons/fi";
import Link from "next/link";
import toast from "react-hot-toast";

export interface KecamatanFormData {
  nama: string;
  kabupatenKota?: string | null;
  deskripsi?: string | null;
  sejarahSingkat?: string | null;
  luasWilayah?: string | null;
  jumlahPenduduk?: string | null;
  jumlahKelurahan?: string | null;
  jumlahDesa?: string | null;
  potensiUtama?: string;
  kantorAlamat?: string | null;
  kantorTelepon?: string | null;
  kantorEmail?: string | null;
  websiteResmi?: string | null;
  logoKecamatanUrl?: string | null;
  bannerKecamatanUrl?: string | null;
  galeriFotoUrls?: string;
  dataTambahan?: string;
  totalTokoDiArea?: number | null;
  totalMitraDiArea?: number | null;
  kategoriProdukPopuler?: string | null;
  layananMitraPopuler?: string | null;
  ratingRataRataToko?: number | null;
  ratingRataRataMitra?: number | null;
}

interface KecamatanFormProps {
  onSubmit: (data: Partial<KecamatanFormData>) => Promise<void>;
  initialData?: KecamatanDetail | null;
  isEditMode?: boolean;
}

function serializeJsonField(value: unknown, fallback: unknown): string {
  if (typeof value === "string") {
    try {
      return JSON.stringify(JSON.parse(value));
    } catch {
      return JSON.stringify(fallback);
    }
  }
  return JSON.stringify(value ?? fallback);
}

function toDisplayValues(data: KecamatanDetail): Partial<KecamatanFormData> {
  return {
    nama: data.nama,
    kabupatenKota: data.kabupatenKota,
    deskripsi: data.deskripsi,
    sejarahSingkat: data.sejarahSingkat,
    luasWilayah: data.luasWilayah?.toString() || "",
    jumlahPenduduk: data.jumlahPenduduk?.toString() || "",
    jumlahKelurahan: data.jumlahKelurahan?.toString() || "",
    jumlahDesa: data.jumlahDesa?.toString() || "",
    potensiUtama: serializeJsonField(data.potensiUtama, []),
    galeriFotoUrls: serializeJsonField(data.galeriFotoUrls, []),
    dataTambahan: serializeJsonField(data.dataTambahan, {}),
    kantorAlamat: data.kantorAlamat,
    kantorTelepon: data.kantorTelepon,
    kantorEmail: data.kantorEmail,
    websiteResmi: data.websiteResmi,
    logoKecamatanUrl: data.logoKecamatanUrl,
    bannerKecamatanUrl: data.bannerKecamatanUrl,
    totalTokoDiArea: data.totalTokoDiArea,
    totalMitraDiArea: data.totalMitraDiArea,
    kategoriProdukPopuler: data.kategoriProdukPopuler?.toString() || null,
    layananMitraPopuler: data.layananMitraPopuler?.toString() || null,
    ratingRataRataToko: data.ratingRataRataToko,
    ratingRataRataMitra: data.ratingRataRataMitra,
  };
}

export default function KecamatanForm({
  onSubmit,
  initialData = null,
  isEditMode = false,
}: KecamatanFormProps) {
  const [changedFields, setChangedFields] = useState<
    Partial<KecamatanFormData>
  >({});
  const [displayValues, setDisplayValues] = useState<
    Partial<KecamatanFormData>
  >(() => (isEditMode && initialData ? toDisplayValues(initialData) : {}));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isEditMode && initialData) {
      setDisplayValues(toDisplayValues(initialData));
      setChangedFields({});
    } else if (!isEditMode) {
      setDisplayValues({});
      setChangedFields({});
    }
  }, [initialData, isEditMode]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const fieldName = name as keyof KecamatanFormData;

    let processedValue: string | number | boolean | null | undefined = value;

    if (type === "number") {
      processedValue = value === "" ? null : parseFloat(value);
      if (isNaN(processedValue as number) && value !== "") {
        processedValue = undefined;
      }
    } else if (
      value === "" &&
      (fieldName === "luasWilayah" ||
        fieldName === "jumlahPenduduk" ||
        fieldName === "jumlahKelurahan" ||
        fieldName === "jumlahDesa")
    ) {
      processedValue = null;
    }

    setDisplayValues((prev) => ({ ...prev, [fieldName]: processedValue }));
    setChangedFields((prev) => ({ ...prev, [fieldName]: processedValue }));
  };

  const handleJsonStringChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    fieldName: keyof KecamatanFormData
  ) => {
    const value = e.target.value;
    setDisplayValues((prev) => ({ ...prev, [fieldName]: value }));
    setChangedFields((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (
      !isEditMode &&
      (!displayValues.nama || displayValues.nama.trim() === "")
    ) {
      toast.error("Nama kecamatan wajib diisi untuk data baru.");
      setIsLoading(false);
      return;
    }

    if (
      isEditMode &&
      changedFields.hasOwnProperty("nama") &&
      (!changedFields.nama || (changedFields.nama as string).trim() === "")
    ) {
      toast.error("Nama kecamatan tidak boleh dikosongkan.");
      setIsLoading(false);
      return;
    }

    let dataToSubmit: Partial<KecamatanFormData> = {};

    if (isEditMode) {
      dataToSubmit = { ...changedFields };
      (
        Object.keys(dataToSubmit) as Array<keyof Partial<KecamatanFormData>>
      ).forEach((key) => {
        if (
          key === "potensiUtama" ||
          key === "galeriFotoUrls" ||
          key === "dataTambahan"
        ) {
          if (typeof dataToSubmit[key] === "string") {
            try {
              dataToSubmit[key] =
                (dataToSubmit[key] as string).trim() === ""
                  ? null
                  : JSON.parse(dataToSubmit[key] as string);
            } catch {
              toast.error(
                `Format JSON tidak valid untuk field ${key}. Perubahan tidak disimpan.`
              );
              delete dataToSubmit[key];
            }
          } else if (
            dataToSubmit[key] === null ||
            dataToSubmit[key] === undefined
          ) {
            dataToSubmit[key] = "";
          }
        }
      });
    } else {
      dataToSubmit = {
        nama: displayValues.nama || "", // Nama wajib
        kabupatenKota: displayValues.kabupatenKota || null,
        deskripsi: displayValues.deskripsi || null,
        sejarahSingkat: displayValues.sejarahSingkat || null,
        luasWilayah:
          typeof displayValues.luasWilayah === "number"
            ? displayValues.luasWilayah
            : null,
        jumlahPenduduk:
          typeof displayValues.jumlahPenduduk === "number"
            ? displayValues.jumlahPenduduk
            : null,
        jumlahKelurahan:
          typeof displayValues.jumlahKelurahan === "number"
            ? displayValues.jumlahKelurahan
            : null,
        jumlahDesa:
          typeof displayValues.jumlahDesa === "number"
            ? displayValues.jumlahDesa
            : null,
        kantorAlamat: displayValues.kantorAlamat || null,
        kantorTelepon: displayValues.kantorTelepon || null,
        kantorEmail: displayValues.kantorEmail || null,
        websiteResmi: displayValues.websiteResmi || null,
        logoKecamatanUrl: displayValues.logoKecamatanUrl || null,
        bannerKecamatanUrl: displayValues.bannerKecamatanUrl || null,

        totalTokoDiArea: 0,
        totalMitraDiArea: 0,
        kategoriProdukPopuler: null,
        layananMitraPopuler: null,
        ratingRataRataToko: null,
        ratingRataRataMitra: null,
      };

      try {
        dataToSubmit.potensiUtama =
          typeof displayValues.potensiUtama === "string" &&
          displayValues.potensiUtama.trim() !== ""
            ? JSON.parse(displayValues.potensiUtama)
            : Array.isArray(displayValues.potensiUtama)
              ? displayValues.potensiUtama
              : undefined;
        dataToSubmit.galeriFotoUrls =
          typeof displayValues.galeriFotoUrls === "string" &&
          displayValues.galeriFotoUrls.trim() !== ""
            ? JSON.parse(displayValues.galeriFotoUrls)
            : Array.isArray(displayValues.galeriFotoUrls)
              ? displayValues.galeriFotoUrls
              : undefined;
        dataToSubmit.dataTambahan =
          typeof displayValues.dataTambahan === "string" &&
          displayValues.dataTambahan.trim() !== ""
            ? JSON.parse(displayValues.dataTambahan)
            : typeof displayValues.dataTambahan === "object" &&
                displayValues.dataTambahan !== null
              ? displayValues.dataTambahan
              : undefined;
      } catch {
        toast.error(
          "Format JSON pada Potensi Utama, Galeri Foto, atau Data Tambahan tidak valid."
        );
        setIsLoading(false);
        return;
      }
      if (!dataToSubmit.nama || dataToSubmit.nama.trim() === "") {
        toast.error("Nama kecamatan wajib diisi.");
        setIsLoading(false);
        return;
      }
    }

    if (isEditMode && Object.keys(dataToSubmit).length === 0) {
      toast.success("Tidak ada perubahan untuk disimpan.");
      setIsLoading(false);
      return;
    }

    try {
      await onSubmit(dataToSubmit);
    } catch {
      // Error sudah dihandle di page.tsx
    } finally {
      setIsLoading(false);
    }
  };
  const renderInputField = (
    name: keyof Partial<KecamatanFormData>,
    label: string,
    type: string = "text",
    placeholder?: string,
    isRequired: boolean = false
  ) => (
    <div>
      <label
        htmlFor={name as string}
        className="block text-xs font-medium text-gray-700 mb-1"
      >
        {label} {isRequired && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        id={name as string}
        name={name as string}
        value={(displayValues[name] as string | number | undefined) ?? ""}
        onChange={handleChange}
        placeholder={placeholder || `Masukkan ${label.toLowerCase()}`}
        className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-sm disabled:bg-gray-50"
        disabled={isLoading}
        required={isRequired && name === "nama" && !isEditMode}
      />
    </div>
  );

  const renderTextareaField = (
    name: keyof Partial<KecamatanFormData>,
    label: string,
    placeholder?: string,
    rows: number = 3
  ) => (
    <div>
      <label
        htmlFor={name as string}
        className="block text-xs font-medium text-gray-700 mb-1"
      >
        {label}
      </label>
      <textarea
        id={name as string}
        name={name as string}
        value={(displayValues[name] as string | undefined) ?? ""}
        onChange={handleChange}
        rows={rows}
        placeholder={placeholder || `Masukkan ${label.toLowerCase()}`}
        className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-sm disabled:bg-gray-50 resize-y"
        disabled={isLoading}
      />
    </div>
  );

  const renderJsonTextareaField = (
    name: keyof Partial<KecamatanFormData>,
    label: string,
    placeholder?: string,
    rows: number = 2
  ) => (
    <div>
      <label
        htmlFor={name as string}
        className="block text-xs font-medium text-gray-700 mb-1"
      >
        {label}{" "}
        <span className="text-[11px] text-gray-400 font-normal">
          (Format JSON Array/Object)
        </span>
      </label>
      <textarea
        id={name as string}
        name={name as string}
        value={(displayValues[name] as string | undefined) ?? ""}
        onChange={(e) =>
          handleJsonStringChange(e, name as keyof KecamatanFormData)
        }
        rows={rows}
        placeholder={
          placeholder ||
          `Contoh: ["Potensi A", "Potensi B"] atau {"key": "value"}`
        }
        className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 font-mono text-xs disabled:bg-gray-50 resize-y"
        disabled={isLoading}
      />
      <p className="mt-1 text-[11px] text-gray-400">
        {`Array: ["item1", "item2"] · Objek: {"kunci": "nilai"}`}
      </p>
    </div>
  );

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] p-5 space-y-5"
      >
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-800 border-b border-gray-100 pb-2">
            Informasi Dasar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderInputField(
              "nama",
              "Nama Kecamatan",
              "text",
              "Contoh: Blimbing",
              true
            )}
            {renderInputField(
              "kabupatenKota",
              "Kabupaten/Kota",
              "text",
              "Contoh: Kota Malang"
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderTextareaField(
              "deskripsi",
              "Deskripsi Kecamatan",
              "Deskripsi singkat mengenai kecamatan...",
              3
            )}
            {renderTextareaField(
              "sejarahSingkat",
              "Sejarah Singkat",
              "Ceritakan sejarah singkat kecamatan...",
              3
            )}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-800 border-b border-gray-100 pb-2">
            Data Statistik
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {renderInputField(
              "luasWilayah",
              "Luas Wilayah (ha/km²)",
              "number",
              "Contoh: 1700.5"
            )}
            {renderInputField(
              "jumlahPenduduk",
              "Jumlah Penduduk",
              "number",
              "Contoh: 150000"
            )}
            {renderInputField(
              "jumlahKelurahan",
              "Jumlah Kelurahan",
              "number",
              "Contoh: 11"
            )}
            {renderInputField(
              "jumlahDesa",
              "Jumlah Desa",
              "number",
              "Contoh: 0"
            )}
          </div>
          {renderJsonTextareaField(
            "potensiUtama",
            "Potensi Utama",
            'Contoh: ["Pertanian", "Pariwisata", "UMKM"]',
            2
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-800 border-b border-gray-100 pb-2">
            Informasi Kontak &amp; Media
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {renderTextareaField(
              "kantorAlamat",
              "Alamat Kantor Kecamatan",
              "Jl. Raya...",
              3
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {renderInputField(
                "kantorTelepon",
                "Telepon Kantor",
                "text",
                "(0341) XXXXXX"
              )}
              {renderInputField(
                "kantorEmail",
                "Email Kantor",
                "email",
                "kecamatan@example.com"
              )}
              <div className="sm:col-span-2">
                {renderInputField(
                  "websiteResmi",
                  "Website Resmi",
                  "url",
                  "https://kecamatan.example.com"
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-800 border-b border-gray-100 pb-2">
            Media &amp; Data Tambahan
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderInputField(
              "logoKecamatanUrl",
              "URL Logo Kecamatan",
              "url",
              "https://.../logo.png"
            )}
            {renderInputField(
              "bannerKecamatanUrl",
              "URL Banner Kecamatan",
              "url",
              "https://.../banner.jpg"
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderJsonTextareaField(
              "galeriFotoUrls",
              "URL Galeri Foto (JSON Array)",
              'Contoh: ["https://.../foto1.jpg"]',
              2
            )}
            {renderJsonTextareaField(
              "dataTambahan",
              "Data Tambahan (Opsional)",
              'Contoh: {"kode_area": 123}',
              2
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end gap-2.5">
          <Link
            href="/admin/kecamatan"
            className="px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50"
            aria-disabled={isLoading}
            onClick={(e) => {
              if (isLoading) e.preventDefault();
            }}
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="cursor-pointer inline-flex items-center px-4 py-2 text-xs sm:text-sm font-medium rounded-xl text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <FiLoader className="animate-spin -ml-0.5 mr-2 h-4 w-4" />
                Menyimpan...
              </>
            ) : (
              <>
                <FiSave className="-ml-0.5 mr-2 h-4 w-4" />
                {isEditMode ? "Simpan Perubahan" : "Simpan Detail Kecamatan"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
