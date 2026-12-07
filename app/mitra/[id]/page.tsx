/* eslint-disable @typescript-eslint/no-unused-vars */
// app/mitra/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiGlobe,
  FiInstagram,
  FiFacebook,
  FiPackage,
  FiTool,
  FiMessageCircle,
  FiLoader,
  FiChevronDown,
  FiChevronUp,
  FiStar,
  FiCalendar,
  FiTag,
} from "react-icons/fi";

interface Work {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  tags: string[];
  createdAt: string;
}

interface MaterialNeed {
  id: string;
  name: string;
  description: string;
  quantity?: string | null;
  unit?: string | null;
}

interface Service {
  id: string;
  name: string;
  description: string;
  price?: string | null;
}

interface Partner {
  id: string;
  businessName: string;
  description: string;
  expertise: string[];
  location: string;
  contactPhone: string;
  contactEmail: string;
  website?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  materialNeeds?: MaterialNeed[] | null;
  services?: Service[] | null;
  works: Work[];
}

export default function MitraDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [partner, setPartner] = useState<Partner | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"materials" | "services">(
    "materials"
  );

  const [openAccordionItems, setOpenAccordionItems] = useState<
    Record<string, boolean>
  >({});

  const toggleAccordionItem = (id: string) => {
    setOpenAccordionItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    if (!params.id) return;

    const fetchPartner = async () => {
      setIsLoading(true);
      setError(null);
      setOpenAccordionItems({});
      try {
        const response = await fetch(`/api/mitra/${params.id}`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Gagal memuat data mitra");
        }
        setPartner(data.partner);
      } catch (err) {
        console.error("Error fetching partner:", err);
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        setIsLoading(false);
      }
    };
    fetchPartner();
  }, [params.id]);

  const handleContact = () => {
    if (partner?.contactPhone && partner.contactPhone !== "N/A") {
      const message = `Halo ${partner.businessName}, saya tertarik dengan layanan/material yang Anda tawarkan melalui Bekasin.`;
      const whatsappUrl = `https://wa.me/${partner.contactPhone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank");
    } else {
      alert("Nomor kontak mitra tidak tersedia.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-teal-50 to-gray-100 py-12 px-4">
        <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-3xl p-12 shadow-xl">
          <FiLoader className="w-12 h-12 animate-spin text-teal-600 mb-4 mx-auto" />
          <p className="text-xl text-gray-700 text-center">
            Memuat data mitra...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-teal-50 to-gray-100 py-12 px-4 text-center">
        <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-3xl p-12 shadow-xl max-w-md">
          <h1 className="text-2xl font-semibold text-red-600 mb-4">
            Oops! Terjadi Kesalahan
          </h1>
          <p className="text-gray-700 mb-2">{error}</p>
          <p className="text-gray-500">
            Silakan coba muat ulang halaman atau kembali nanti.
          </p>
        </div>
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-teal-50 to-gray-100 py-12 px-4 text-center">
        <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-3xl p-12 shadow-xl max-w-md">
          <h1 className="text-2xl font-semibold text-gray-900">
            Mitra tidak ditemukan
          </h1>
          <p className="text-gray-600">
            Mitra dengan ID ini mungkin tidak ada atau telah dihapus.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 via-teal-50 to-gray-100 py-6 mt-5">
      <div className="w-6xl mx-auto px-2 sm:px-2 lg:px-4">
        {/* Hero Section */}
        <div className="backdrop-blur-xl  bg-white/80 border border-white/60 rounded-3xl p-8 shadow-xl mb-4">
          <div className="flex items-start gap-6 mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-teal-400 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-3xl font-bold text-white">
                {partner.businessName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-teal-600 to-gray-800 bg-clip-text text-transparent mb-2">
                {partner.businessName}
              </h1>
              <div className="flex items-center gap-2 mb-4">
                <FiMapPin className="w-4 h-4 text-teal-500" />
                <span className="text-gray-600">{partner.location}</span>
              </div>
              <div className="flex gap-2">
                <div className="backdrop-blur-sm bg-teal-100/80 border border-teal-200/60 rounded-full px-3 py-1">
                  <span className="text-xs font-medium text-teal-700">
                    ⭐ Verified Partner
                  </span>
                </div>
                <div className="backdrop-blur-sm bg-white/80 border border-gray-200/60 rounded-full px-3 py-1">
                  <span className="text-xs font-medium text-gray-700">
                    ✓ Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-gray-700 leading-relaxed text-lg">
            {partner.description}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-4">
          {/* Expertise Card */}
          {partner.expertise && partner.expertise.length > 0 && (
            <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center">
                  <FiStar className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Keahlian
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {partner.expertise.map((skill, index) => (
                  <span
                    key={index}
                    className="backdrop-blur-sm bg-teal-100/80 border border-teal-200/60 rounded-full px-3 py-1.5 text-sm font-medium text-teal-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Contact Card */}
          <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center">
                <FiPhone className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">Kontak</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-700">
                <FiPhone className="w-4 h-4 text-teal-500" />
                <span className="text-sm">{partner.contactPhone || "N/A"}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <FiMail className="w-4 h-4 text-teal-500" />
                <span className="text-sm truncate">
                  {partner.contactEmail || "N/A"}
                </span>
              </div>
            </div>
          </div>

          {/* Social Media Card */}
          {(partner.website || partner.instagram || partner.facebook) && (
            <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center">
                  <FiGlobe className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Sosial Media
                </h3>
              </div>
              <div className="space-y-2">
                {partner.website && (
                  <a
                    href={
                      partner.website.startsWith("http")
                        ? partner.website
                        : `//${partner.website}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm"
                  >
                    <FiGlobe className="w-4 h-4" />
                    Website
                  </a>
                )}
                {partner.instagram && (
                  <a
                    href={`https://instagram.com/${partner.instagram.replace("@", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm"
                  >
                    <FiInstagram className="w-4 h-4" />
                    Instagram
                  </a>
                )}
                {partner.facebook && (
                  <a
                    href={
                      partner.facebook.startsWith("http")
                        ? partner.facebook
                        : `https://facebook.com/${partner.facebook}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm"
                  >
                    <FiFacebook className="w-4 h-4" />
                    Facebook
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Services & Materials Section */}
        <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-2xl p-6 shadow-xl mb-4">
          <div className="flex gap-1 mb-6 bg-gray-100/80 rounded-xl p-1">
            <button
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all ${
                activeTab === "materials"
                  ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-white/60"
              }`}
              onClick={() => {
                setActiveTab("materials");
                setOpenAccordionItems({});
              }}
            >
              <FiPackage className="w-4 h-4" />
              Kebutuhan Material
            </button>
            <button
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all ${
                activeTab === "services"
                  ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-white/60"
              }`}
              onClick={() => {
                setActiveTab("services");
                setOpenAccordionItems({});
              }}
            >
              <FiTool className="w-4 h-4" />
              Jasa yang Ditawarkan
            </button>
          </div>

          <div className="space-y-3">
            {activeTab === "materials" && (
              <>
                {partner.materialNeeds && partner.materialNeeds.length > 0 ? (
                  partner.materialNeeds.map((material) => (
                    <div
                      key={material.id}
                      className="backdrop-blur-sm bg-white/80 border border-white/60 rounded-xl overflow-hidden shadow-md"
                    >
                      <button
                        onClick={() => toggleAccordionItem(material.id)}
                        className="w-full flex justify-between items-center p-4 hover:bg-gray-50/50 transition-colors"
                      >
                        <span className="font-semibold text-gray-800 text-left">
                          {material.name}
                        </span>
                        <div className="flex-shrink-0">
                          {openAccordionItems[material.id] ? (
                            <FiChevronUp className="w-5 h-5 text-teal-600" />
                          ) : (
                            <FiChevronDown className="w-5 h-5 text-gray-500" />
                          )}
                        </div>
                      </button>
                      {openAccordionItems[material.id] && (
                        <div className="px-4 pb-4 border-t border-gray-200/50">
                          <p className="text-sm text-gray-600 mb-2 mt-3">
                            {material.description}
                          </p>
                          {(material.quantity || material.unit) && (
                            <div className="backdrop-blur-sm bg-teal-100/80 border border-teal-200/60 rounded-lg p-2">
                              <span className="text-xs text-teal-700 font-medium">
                                Kebutuhan: {material.quantity || "-"}{" "}
                                {material.unit || ""}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100/80 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <FiPackage className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500">
                      Mitra ini belum mencantumkan kebutuhan material.
                    </p>
                  </div>
                )}
              </>
            )}

            {activeTab === "services" && (
              <>
                {partner.services && partner.services.length > 0 ? (
                  partner.services.map((service) => (
                    <div
                      key={service.id}
                      className="backdrop-blur-sm bg-white/80 border border-white/60 rounded-xl overflow-hidden shadow-md"
                    >
                      <button
                        onClick={() => toggleAccordionItem(service.id)}
                        className="w-full flex justify-between items-center p-4 hover:bg-gray-50/50 transition-colors"
                      >
                        <span className="font-semibold text-gray-800 text-left">
                          {service.name}
                        </span>
                        <div className="flex-shrink-0">
                          {openAccordionItems[service.id] ? (
                            <FiChevronUp className="w-5 h-5 text-teal-600" />
                          ) : (
                            <FiChevronDown className="w-5 h-5 text-gray-500" />
                          )}
                        </div>
                      </button>
                      {openAccordionItems[service.id] && (
                        <div className="px-4 pb-4 border-t border-gray-200/50">
                          <p className="text-sm text-gray-600 mb-3 mt-3">
                            {service.description}
                          </p>
                          {service.price && (
                            <div className="backdrop-blur-sm bg-teal-100/80 border border-teal-200/60 rounded-lg p-2">
                              <span className="text-sm text-teal-700 font-semibold">
                                💰 {service.price}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100/80 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <FiTool className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500">
                      Mitra ini belum menawarkan jasa.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Contact Button */}
        <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-2xl p-6 shadow-xl mb-4">
          <button
            onClick={handleContact}
            disabled={!partner.contactPhone || partner.contactPhone === "N/A"}
            className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold rounded-xl shadow-lg disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02]"
          >
            <FiMessageCircle className="w-5 h-5" />
            Hubungi Mitra via WhatsApp
          </button>
        </div>

        {/* Works Gallery */}
        {partner.works && partner.works.length > 0 && (
          <div className="backdrop-blur-xl bg-white/80 border border-white/60 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center">
                <FiStar className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Galeri Karya</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {partner.works.map((work) => (
                <div
                  key={work.id}
                  className="backdrop-blur-sm bg-white/80 border border-white/60 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all"
                >
                  <div className="relative h-40 w-full">
                    <Image
                      src={
                        work.images && work.images.length > 0
                          ? work.images[0]
                          : "/img/default-work.jpg"
                      }
                      alt={work.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <span className="backdrop-blur-sm bg-black/60 text-white px-2 py-1 rounded-lg text-xs">
                        {work.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-gray-800 mb-1 truncate">
                      {work.title}
                    </h3>
                    <p className="text-gray-600 text-xs mb-3 line-clamp-2">
                      {work.description}
                    </p>

                    {work.tags && work.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {work.tags.slice(0, 2).map((tag, index) => (
                          <span
                            key={index}
                            className="backdrop-blur-sm bg-teal-100/80 border border-teal-200/60 rounded-full px-2 py-1 text-xs font-medium text-teal-700"
                          >
                            #{tag}
                          </span>
                        ))}
                        {work.tags.length > 2 && (
                          <span className="text-xs text-gray-500">
                            +{work.tags.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
