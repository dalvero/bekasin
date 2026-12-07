"use client";

import { useState, FormEvent, ChangeEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  FiSend,
  FiLoader,
  FiInfo,
  FiCheckCircle,
  FiAlertCircle,
  FiShoppingBag,
  FiMapPin,
  FiFileText,
  FiUser,
} from "react-icons/fi";
import Link from "next/link";
import { toast } from "react-hot-toast";

// Form data type (matches sellerApplicationSchema in API)
interface RegisterSellerFormData {
  longitude: string | number | readonly string[] | undefined;
  latitude: string | number | readonly string[] | undefined;
  requestedStoreName: string;
  storeDescription: string;
  storeAddress: string;
  storeCity: string;
  storeProvince: string;
  applicationNotes: string;
}

export default function RegisterSellerPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/login?callbackUrl=/register-seller");
    },
  });

  const initialFormData: RegisterSellerFormData = {
    requestedStoreName: "",
    storeDescription: "",
    storeAddress: "",
    storeCity: "",
    storeProvince: "",
    applicationNotes: "",
    longitude: "",
    latitude: "",
  };
  const [formData, setFormData] =
    useState<RegisterSellerFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  // Application status state
  const [currentApplicationStatus, setCurrentApplicationStatus] = useState<
    string | null
  >(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);

  // Fetch current seller application status
  useEffect(() => {
    if (sessionStatus === "authenticated" && session?.user) {
      const userWithAppStatus = session.user as typeof session.user & {
        sellerApplicationStatus?: string;
      };
      if (
        userWithAppStatus.sellerApplicationStatus &&
        userWithAppStatus.sellerApplicationStatus !== "NONE" &&
        userWithAppStatus.sellerApplicationStatus !== "REJECTED"
      ) {
        setCurrentApplicationStatus(userWithAppStatus.sellerApplicationStatus);
      }
      setIsLoadingStatus(false);
    } else if (sessionStatus === "loading" || !session) {
      setIsLoadingStatus(false);
    }
  }, [session, sessionStatus]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);
    setValidationErrors({});

    // Basic frontend validation
    if (
      !formData.requestedStoreName.trim() ||
      formData.requestedStoreName.length < 3
    ) {
      setValidationErrors((prev) => ({
        ...prev,
        requestedStoreName: ["Nama toko minimal 3 karakter."],
      }));
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/seller-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();

      if (!res.ok) {
        if (res.status === 400 && result.details) {
          setValidationErrors(result.details);
        }
        throw new Error(
          result.error || `Gagal mengirim pengajuan (HTTP ${res.status})`
        );
      }

      setSuccessMessage(result.message || "Pengajuan berhasil dikirim!");
      setCurrentApplicationStatus(result.applicationStatus || "PENDING");
      toast.success("Pengajuan Anda telah dikirim!");
    } catch (err: unknown) {
      const anError = err as Error;
      setError(anError.message || "Terjadi kesalahan saat mengirim pengajuan.");
      toast.error(anError.message || "Gagal mengirim pengajuan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sessionStatus === "loading" || isLoadingStatus) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 pt-24">
        <div className="flex flex-col items-center p-8 text-teal-600">
          <FiLoader className="animate-spin w-12 h-12 mb-4" />
          <p className="text-lg font-medium">Memuat...</p>
        </div>
      </div>
    );
  }

  // If already a SELLER or application is APPROVED/PENDING
  if (session?.user?.role === "SELLER") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 pt-24">
        <div className="max-w-lg w-350 mx-auto text-center py-12 px-6 bg-white rounded-xl shadow-lg">
          <div className="w-20 h-20 mx-auto bg-teal-100 rounded-full flex items-center justify-center">
            <FiCheckCircle className="text-4xl text-teal-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mt-6">
            Anda Sudah Menjadi Penjual
          </h1>
          <p className="text-gray-600 mt-3 mb-8">
            Anda sudah terdaftar dan dapat mengakses dashboard penjual untuk
            mengelola toko Anda.
          </p>
          <Link
            href="/mystore"
            className="px-8 py-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-medium transition duration-200 inline-flex items-center"
          >
            <FiShoppingBag className="mr-2" />
            Masuk ke Dashboard Toko
          </Link>
        </div>
      </div>
    );
  }

  if (currentApplicationStatus === "PENDING") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 pt-24">
        <div className="max-w-lg w-350 mx-auto text-center py-12 px-6 bg-white rounded-xl shadow-lg">
          <div className="w-20 h-20 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
            <FiInfo className="text-4xl text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mt-6">
            Pengajuan Anda Sedang Direview
          </h1>
          <p className="text-gray-600 mt-3 mb-6">
            Terima kasih telah mendaftar. Pengajuan Anda untuk menjadi penjual
            sedang kami proses. Kami akan memberitahu Anda hasilnya segera.
          </p>
          <Link
            href="/profile"
            className="px-6 py-2 rounded-lg border border-teal-600 text-teal-600 hover:bg-teal-50 font-medium transition duration-200 inline-flex items-center"
          >
            <FiUser className="mr-2" />
            Kembali ke Profil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 pt-24 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Daftar sebagai Penjual
        </h2>
        <p className="mt-2 text-center text-gray-600">
          Lengkapi informasi di bawah ini untuk mengajukan diri sebagai penjual
          di Bekasin.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-xl sm:rounded-xl border border-gray-100">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md">
              <div className="flex">
                <FiAlertCircle className="h-5 w-5 mr-2" />
                <span>{error}</span>
              </div>
            </div>
          )}
          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-md">
              <div className="flex">
                <FiCheckCircle className="h-5 w-5 mr-2" />
                <span>{successMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="requestedStoreName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                <div className="flex items-center">
                  <FiShoppingBag className="mr-2 text-teal-600" />
                  Nama Toko <span className="text-red-500 ml-1">*</span>
                </div>
              </label>
              <input
                id="requestedStoreName"
                name="requestedStoreName"
                type="text"
                required
                value={formData.requestedStoreName}
                onChange={handleChange}
                minLength={3}
                maxLength={50}
                className={`w-full px-4 py-3 rounded-lg border ${
                  validationErrors.requestedStoreName
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                } shadow-sm focus:ring-2 focus:ring-opacity-50 transition duration-200`}
                placeholder="Contoh: Toko Antik Barokah"
              />
              {validationErrors.requestedStoreName && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.requestedStoreName.join(", ")}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="storeDescription"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                <div className="flex items-center">
                  <FiFileText className="mr-2 text-teal-600" />
                  Deskripsi Singkat Toko{" "}
                  <span className="text-red-500 ml-1">*</span>
                </div>
              </label>
              <textarea
                id="storeDescription"
                name="storeDescription"
                rows={3}
                required
                value={formData.storeDescription}
                onChange={handleChange}
                minLength={10}
                maxLength={500}
                className={`w-full px-4 py-3 rounded-lg border ${
                  validationErrors.storeDescription
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                } shadow-sm focus:ring-2 focus:ring-opacity-50 transition duration-200`}
                placeholder="Jelaskan tentang toko Anda dan jenis barang yang dijual..."
              ></textarea>
              {validationErrors.storeDescription && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.storeDescription.join(", ")}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="storeAddress"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                <div className="flex items-center">
                  <FiMapPin className="mr-2 text-teal-600" />
                  Alamat Lengkap Toko/Pengambilan{" "}
                  <span className="text-red-500 ml-1">*</span>
                </div>
              </label>
              <input
                id="storeAddress"
                name="storeAddress"
                type="text"
                required
                value={formData.storeAddress}
                onChange={handleChange}
                maxLength={255}
                className={`w-full px-4 py-3 rounded-lg border ${
                  validationErrors.storeAddress
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                } shadow-sm focus:ring-2 focus:ring-opacity-50 transition duration-200`}
                placeholder="Jl. Merdeka No. 10, RT/RW, Kelurahan, Kecamatan"
              />
              {validationErrors.storeAddress && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.storeAddress.join(", ")}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="storeCity"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  <div className="flex items-center">
                    <FiMapPin className="mr-2 text-teal-600" />
                    Kota/Kabupaten <span className="text-red-500 ml-1">*</span>
                  </div>
                </label>
                <input
                  id="storeCity"
                  name="storeCity"
                  type="text"
                  required
                  value={formData.storeCity}
                  onChange={handleChange}
                  maxLength={50}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    validationErrors.storeCity
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                  } shadow-sm focus:ring-2 focus:ring-opacity-50 transition duration-200`}
                  placeholder="Contoh: Bandung"
                />
                {validationErrors.storeCity && (
                  <p className="mt-1 text-sm text-red-600">
                    {validationErrors.storeCity.join(", ")}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="storeProvince"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  <div className="flex items-center">
                    <FiMapPin className="mr-2 text-teal-600" />
                    Provinsi <span className="text-red-500 ml-1">*</span>
                  </div>
                </label>
                <input
                  id="storeProvince"
                  name="storeProvince"
                  type="text"
                  required
                  value={formData.storeProvince}
                  onChange={handleChange}
                  maxLength={50}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    validationErrors.storeProvince
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                  } shadow-sm focus:ring-2 focus:ring-opacity-50 transition duration-200`}
                  placeholder="Contoh: Jawa Barat"
                />
                {validationErrors.storeProvince && (
                  <p className="mt-1 text-sm text-red-600">
                    {validationErrors.storeProvince.join(", ")}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="storeLatitude" className="input-label">
                Latitude Toko (Opsional, untuk Peta)
              </label>
              <input
                id="storeLatitude"
                name="latitude"
                type="number"
                step="any"
                value={formData.latitude}
                onChange={handleChange}
                className="input-field w-full"
                placeholder="-6.175110"
              />
            </div>
            <div>
              <label htmlFor="storeLongitude" className="input-label">
                Longitude Toko (Opsional, untuk Peta)
              </label>
              <input
                id="storeLongitude"
                name="longitude"
                type="number"
                step="any"
                value={formData.longitude}
                onChange={handleChange}
                className="input-field w-full"
                placeholder="106.865036"
              />
            </div>

            <div>
              <label
                htmlFor="applicationNotes"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                <div className="flex items-center">
                  <FiFileText className="mr-2 text-teal-600" />
                  Catatan Tambahan untuk Admin (Opsional)
                </div>
              </label>
              <textarea
                id="applicationNotes"
                name="applicationNotes"
                rows={2}
                value={formData.applicationNotes}
                onChange={handleChange}
                maxLength={500}
                className={`w-full px-4 py-3 rounded-lg border ${
                  validationErrors.applicationNotes
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                } shadow-sm focus:ring-2 focus:ring-opacity-50 transition duration-200`}
                placeholder="Misalnya, spesialisasi produk, pengalaman menjual, dll."
              ></textarea>
              {validationErrors.applicationNotes && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.applicationNotes.join(", ")}
                </p>
              )}
            </div>

            <div className="pt-3">
              <button
                type="submit"
                disabled={isSubmitting || sessionStatus !== "authenticated"}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition duration-200 disabled:opacity-60 font-medium"
              >
                {isSubmitting ? (
                  <>
                    <FiLoader className="animate-spin mr-3 h-5 w-5" /> Mengirim
                    Pengajuan...
                  </>
                ) : (
                  <>
                    <FiSend className="mr-2 h-5 w-5" /> Kirim Pengajuan Jadi
                    Penjual
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="text-center mt-6 text-sm text-gray-500">
          <p>
            Dengan mengirim pengajuan, Anda menyetujui{" "}
            <Link
              href="/syarat-ketentuan"
              className="text-teal-600 hover:text-teal-800"
            >
              Syarat & Ketentuan
            </Link>{" "}
            Bekasin.
          </p>
        </div>
      </div>
    </div>
  );
}
