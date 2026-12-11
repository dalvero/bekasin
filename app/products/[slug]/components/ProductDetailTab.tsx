"use client";
// app/products/[slug]/components/ProductDetailTab.tsx
import { useState } from "react";
import Link from "next/link";
import type { ProductData } from "@/types";

interface ProductDetailTabsProps {
  product: Pick<
    ProductData,
    | "id"
    | "description"
    | "reasonForSelling"
    | "defects"
    | "condition"
    | "category"
    | "subcategory"
    | "brand"
    | "yearOfPurchase"
    | "usageDuration"
    | "stock"
    | "views"
    | "updatedAt"
    | "rating"
    | "reviewCount"
    | "reviewsData"
    | "locationCity"
    | "locationProvince"
    | "meetupAvailable"
    | "store"
  >;
  className?: string;
}

const formatCondition = (condition: string) =>
  condition
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const ProductDetailTabs = ({
  product,
  className = "",
}: ProductDetailTabsProps) => {
  const [activeTab, setActiveTab] = useState<"detail" | "spesifikasi">("detail");
  const [isExpanded, setIsExpanded] = useState(false);

  const descriptionText = product.description || "";
  const isLongDescription = descriptionText.length > 260;
  const displayedDescription =
    isLongDescription && !isExpanded
      ? `${descriptionText.slice(0, 260).trimEnd()}...`
      : descriptionText;

  const specs: { label: string; value: string }[] = [
    { label: "Kondisi", value: formatCondition(product.condition) },
    { label: "Kategori", value: product.category },
    ...(product.subcategory
      ? [{ label: "Sub-Kategori", value: product.subcategory }]
      : []),
    ...(product.brand ? [{ label: "Merek", value: product.brand }] : []),
    ...(product.yearOfPurchase
      ? [{ label: "Tahun Pembelian", value: String(product.yearOfPurchase) }]
      : []),
    ...(product.usageDuration
      ? [{ label: "Lama Pemakaian", value: product.usageDuration }]
      : []),
    { label: "Stok Tersedia", value: `${product.stock} buah` },
    {
      label: "Meetup / COD",
      value: product.meetupAvailable ? "Tersedia" : "Tidak tersedia",
    },
    ...(product.locationCity || product.locationProvince
      ? [
          {
            label: "Lokasi Produk",
            value: [product.locationCity, product.locationProvince]
              .filter(Boolean)
              .join(", "),
          },
        ]
      : []),
    ...(product.updatedAt
      ? [
          {
            label: "Diperbarui",
            value: new Date(product.updatedAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
          },
        ]
      : []),
  ];

  return (
    <div className={`pt-1 ${className}`}>
      {/* 2 Tab Utama: Detail Produk & Spesifikasi */}
      <div className="border-b border-gray-200 mb-3.5">
        <nav className="-mb-px flex gap-6" aria-label="Tab Produk">
          <button
            type="button"
            onClick={() => setActiveTab("detail")}
            className={`cursor-pointer pb-2.5 text-sm font-semibold border-b-2 transition-colors focus:outline-none ${
              activeTab === "detail"
                ? "border-teal-600 text-teal-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Detail Produk
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("spesifikasi")}
            className={`cursor-pointer pb-2.5 text-sm font-semibold border-b-2 transition-colors focus:outline-none ${
              activeTab === "spesifikasi"
                ? "border-teal-600 text-teal-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Spesifikasi
          </button>
        </nav>
      </div>

      {/* Konten Tab: Detail Produk */}
      {activeTab === "detail" && (
        <div className="space-y-3 text-sm">
          <div className="space-y-1 text-[13px] leading-relaxed">
            <p className="text-gray-500">
              Kondisi:{" "}
              <span className="font-medium text-gray-900">
                {formatCondition(product.condition)}
              </span>
            </p>
            <p className="text-gray-500">
              Min. Pemesanan:{" "}
              <span className="font-medium text-gray-900">1 Buah</span>
            </p>
            {product.category && (
              <p className="text-gray-500">
                Kategori:{" "}
                <Link
                  href={`/search?category=${encodeURIComponent(product.category)}`}
                  className="font-semibold text-teal-600 hover:text-teal-700 hover:underline"
                >
                  {product.category}
                </Link>
              </p>
            )}
            {product.subcategory && (
              <p className="text-gray-500">
                Etalase:{" "}
                <Link
                  href={`/search?category=${encodeURIComponent(product.category || "")}&q=${encodeURIComponent(product.subcategory)}`}
                  className="font-semibold text-teal-600 hover:text-teal-700 hover:underline"
                >
                  {product.subcategory}
                </Link>
              </p>
            )}
            {product.brand && (
              <p className="text-gray-500">
                Merek:{" "}
                <span className="font-medium text-gray-900">{product.brand}</span>
              </p>
            )}
          </div>

          {descriptionText && (
            <div className="pt-1 text-[13px] text-gray-800 leading-relaxed whitespace-pre-line">
              <p>{displayedDescription}</p>
              {isLongDescription && (
                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  className="cursor-pointer mt-1 text-xs font-semibold text-teal-600 hover:text-teal-700 hover:underline"
                >
                  {isExpanded ? "Lihat Lebih Sedikit" : "Lihat Selengkapnya"}
                </button>
              )}
            </div>
          )}

          {(product.reasonForSelling || product.defects) && (
            <div className="pt-2 space-y-1.5 text-[13px] border-t border-gray-100">
              {product.reasonForSelling && (
                <p className="text-gray-600">
                  <span className="font-semibold text-gray-800">
                    Alasan Dijual:
                  </span>{" "}
                  {product.reasonForSelling}
                </p>
              )}
              {product.defects && (
                <p className="text-gray-600">
                  <span className="font-semibold text-gray-800">
                    Catatan Kondisi / Minus:
                  </span>{" "}
                  {product.defects}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Konten Tab: Spesifikasi */}
      {activeTab === "spesifikasi" && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-gray-900">Info Produk</h3>
          <dl className="space-y-2 text-[13px]">
            {specs.map((item) => (
              <div
                key={item.label}
                className="grid grid-cols-[130px_1fr] sm:grid-cols-[150px_1fr] gap-2 items-baseline"
              >
                <dt className="text-gray-500">{item.label}</dt>
                <dd className="text-gray-900 font-medium flex items-baseline gap-1.5">
                  <span className="text-gray-400">:</span>
                  <span>{item.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
};

export default ProductDetailTabs;
