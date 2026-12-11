// app/mystore/listings/[listingId]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FiEdit,
  FiTrash2,
  FiEye,
  FiEyeOff,
  FiBarChart2,
  FiMessageSquare,
  FiPackage,
  FiCheckCircle,
  FiXCircle,
  FiStar,
  FiLoader,
  FiImage,
} from "react-icons/fi";
import type { ProductData, ImageData } from "@/types";
import RatingStars from "@/app/components/ui/RatingStars";
import { toast } from "react-hot-toast";

const ProductSellerDetailPage = () => {
  const router = useRouter();
  const params = useParams();
  const listingId = params?.listingId?.toString() || "";

  const { data: session, status: sessionStatus } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace(`/login?callbackUrl=/mystore/listings/${listingId}`);
    },
  });

  const [product, setProduct] = useState<ProductData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    const fetchProductData = async () => {
      if (!listingId || sessionStatus !== "authenticated") return;

      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/mystore/listings/${listingId}`);

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(
            errData.error || `Failed to fetch product data (${res.status})`
          );
        }

        const data: ProductData = await res.json();

        if (!data || data.id !== listingId) {
          throw new Error("Product data is invalid or not found.");
        }

        setProduct(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load product data."
        );
        console.error("Fetch product detail error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductData();
  }, [listingId, sessionStatus]);

  const handleTogglePublish = async () => {
    if (!product) return;

    const newStatus = !product.isPublished;

    try {
      const res = await fetch(`/api/mystore/listings/${product.id}/publish`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: newStatus }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(
          errorData.error || "Failed to change publication status."
        );
      }

      const result = await res.json();

      setProduct((prev) =>
        prev
          ? {
              ...prev,
              isPublished: result.product.isPublished,
              publishedAt: result.product.publishedAt,
            }
          : null
      );

      toast.success(result.message);
    } catch (err) {
      toast.error(
        `Error: ${
          err instanceof Error
            ? err.message
            : "Failed to change publication status."
        }`
      );
    }
  };

  const handleDeleteProduct = async () => {
    if (!product) return;

    if (
      window.confirm(
        "Are you sure you want to permanently delete this product?"
      )
    ) {
      try {
        const res = await fetch(`/api/mystore/listings/${product.id}`, {
          method: "DELETE",
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to delete product.");
        }

        toast.success("Product successfully deleted!");
        router.push("/mystore/listings");
      } catch (err) {
        toast.error(
          `Error: ${
            err instanceof Error ? err.message : "Failed to delete product."
          }`
        );
      }
    }
  };

  const getImageUrl = (
    image: string | ImageData | undefined,
    fallback: string
  ): string => {
    if (!image) return fallback;
    return typeof image === "string" ? image : image.url || fallback;
  };

  if (sessionStatus === "loading" || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)] p-6">
        <FiLoader className="animate-spin text-4xl text-teal-500" />
        <span className="ml-3 text-gray-600">Loading product details...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600 bg-red-50 rounded-md shadow">
        <p>{error}</p>
        <Link
          href="/mystore/listings"
          className="block mt-4 text-teal-500 hover:underline"
        >
          Back to Product List
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-6 text-center text-gray-500">
        Product not found or you don&apos;t have access.
        <Link
          href="/mystore/listings"
          className="block mt-4 text-teal-500 hover:underline"
        >
          Back to Product List
        </Link>
      </div>
    );
  }

  if (session?.user?.role !== "SELLER") {
    return <div className="p-6 text-center text-red-600">Access denied.</div>;
  }

  const images = product.images || [];
  const mainImageUrl =
    images.length > 0
      ? getImageUrl(
          images[selectedImageIndex],
          "/images/placeholder-product.svg"
        )
      : "/images/placeholder-product.svg";

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-5 border-b border-gray-200">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">
            {product.title}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Product ID: {product.id}</p>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <Link
            href={`/products/${product.id}`}
            className="cursor-pointer inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 whitespace-nowrap"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FiEye className="mr-1.5 h-3.5 w-3.5 shrink-0" /> View in Store
          </Link>
          <Link
            href={`/mystore/listings/${product.id}/edit`}
            className="cursor-pointer inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg shadow-xs text-white bg-teal-600 hover:bg-teal-700 whitespace-nowrap"
          >
            <FiEdit className="mr-1.5 h-3.5 w-3.5 shrink-0" /> Edit
          </Link>
          <button
            type="button"
            onClick={handleTogglePublish}
            disabled={product.isSold}
            className={`inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg shadow-xs text-white transition-colors whitespace-nowrap
              ${
                product.isSold
                  ? "bg-gray-400 cursor-not-allowed"
                  : product.isPublished
                    ? "cursor-pointer bg-yellow-500 hover:bg-yellow-600"
                    : "cursor-pointer bg-green-500 hover:bg-green-600"
              }`}
          >
            {product.isPublished ? (
              <FiEyeOff className="mr-1.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <FiEye className="mr-1.5 h-3.5 w-3.5 shrink-0" />
            )}
            {product.isPublished ? "Unpublish" : "Publish"}
          </button>
          <button
            type="button"
            onClick={handleDeleteProduct}
            className="cursor-pointer inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg shadow-xs text-white bg-red-600 hover:bg-red-700 whitespace-nowrap"
          >
            <FiTrash2 className="mr-1.5 h-3.5 w-3.5 shrink-0" /> Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        <div className="md:col-span-1">
          {images.length > 0 ? (
            <div className="space-y-3">
              <div className="aspect-square bg-gray-100 rounded-lg shadow overflow-hidden relative">
                <Image
                  src={mainImageUrl}
                  alt={`Main image of ${product.title}`}
                  fill
                  className="object-contain p-2"
                  priority
                  sizes="(max-width: 768px) 100vw, 33vw"
                  onError={(e) => {
                    console.error(
                      "Image load error (Main):",
                      e.currentTarget.src
                    );
                    e.currentTarget.src = "/images/placeholder-product.svg";
                  }}
                />
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.map((imageOrUrl, index) => {
                    const thumbnailUrl = getImageUrl(
                      imageOrUrl,
                      "/images/placeholder-product.svg"
                    );
                    const imageKey =
                      typeof imageOrUrl === "string"
                        ? `thumb-${index}-${String(imageOrUrl).substring(0, 8)}`
                        : `thumb-${index}-${imageOrUrl?.id || index}`;

                    return (
                      <div
                        key={imageKey}
                        className={`aspect-square bg-gray-100 rounded border-2 cursor-pointer overflow-hidden relative
                                    ${
                                      selectedImageIndex === index
                                        ? "border-teal-500"
                                        : "border-transparent"
                                    }`}
                        onClick={() => setSelectedImageIndex(index)}
                      >
                        <Image
                          src={thumbnailUrl}
                          alt={`Product image ${index + 1}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 25vw, 8vw"
                          onError={(e) => {
                            console.error(
                              "Image load error (Thumbnail):",
                              e.currentTarget.src
                            );
                            e.currentTarget.src =
                              "/images/placeholder-product.svg";
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="aspect-square bg-gray-100 rounded-lg shadow flex items-center justify-center text-gray-400">
              <FiImage size={48} />
              <span className="ml-2">No images</span>
            </div>
          )}
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-lg shadow-lg space-y-5">
          <div>
            <h2 className="text-xs text-gray-500 uppercase tracking-wider">
              Product Status
            </h2>
            <div className="mt-1 flex items-center gap-2">
              {product.isSold ? (
                <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-gray-200 text-gray-800">
                  <FiXCircle className="mr-1.5 text-gray-500" />
                  Sold Out
                </span>
              ) : product.isPublished ? (
                <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800">                  
                  Published
                </span>
              ) : (
                <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                  <FiEdit className="mr-1.5 text-yellow-600" />
                  Draft
                </span>
              )}
              {product.publishedAt &&
                product.isPublished &&
                !product.isSold && (
                  <p className="text-xs text-gray-500">
                    Published since:{" "}
                    {new Date(product.publishedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                )}
            </div>
          </div>

          <div>
            <h2 className="text-xs text-gray-500 uppercase tracking-wider">
              Price & Stock
            </h2>
            <p className="mt-1 text-2xl font-semibold text-red-600">
              Rp {product.price.toLocaleString("id-ID")}
            </p>
            <p className="text-sm text-gray-600">
              Remaining Stock: {product.stock}
            </p>
          </div>

          <div>
            <h2 className="text-xs text-gray-500 uppercase tracking-wider">
              Basic Details
            </h2>
            <dl className="mt-2 space-y-2 text-sm text-gray-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="font-medium text-gray-500">Condition:</dt>
                <dd className="sm:col-span-2 capitalize">
                  {product.condition.replace(/_/g, " ").toLowerCase()}
                </dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="font-medium text-gray-500">Category:</dt>
                <dd className="sm:col-span-2">{product.category}</dd>
              </div>
              {product.subcategory && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-medium text-gray-500">Subcategory:</dt>
                  <dd className="sm:col-span-2">{product.subcategory}</dd>
                </div>
              )}
              {product.brand && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-medium text-gray-500">Brand:</dt>
                  <dd className="sm:col-span-2">{product.brand}</dd>
                </div>
              )}
            </dl>
          </div>

          {(product.locationCity ||
            product.locationProvince ||
            product.meetupAvailable !== undefined ||
            product.yearOfPurchase ||
            product.usageDuration ||
            product.reasonForSelling ||
            product.defects) && (
            <div>
              <h2 className="text-xs text-gray-500 uppercase tracking-wider">
                Additional Info
              </h2>
              <dl className="mt-2 space-y-2 text-sm text-gray-700">
                {(product.locationCity || product.locationProvince) && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="font-medium text-gray-500">Location:</dt>
                    <dd className="sm:col-span-2">
                      {product.locationCity}
                      {product.locationCity && product.locationProvince && ", "}
                      {product.locationProvince}
                    </dd>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-medium text-gray-500">Meetup/COD:</dt>
                  <dd className="sm:col-span-2">
                    {product.meetupAvailable ? "Yes" : "No"}
                  </dd>
                </div>
                {product.yearOfPurchase && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="font-medium text-gray-500">
                      Year of Purchase:
                    </dt>
                    <dd className="sm:col-span-2">{product.yearOfPurchase}</dd>
                  </div>
                )}
                {product.usageDuration && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="font-medium text-gray-500">
                      Usage Duration:
                    </dt>
                    <dd className="sm:col-span-2">{product.usageDuration}</dd>
                  </div>
                )}
                {product.reasonForSelling && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="font-medium text-gray-500">
                      Reason for Selling:
                    </dt>
                    <dd className="sm:col-span-2">
                      {product.reasonForSelling}
                    </dd>
                  </div>
                )}
                {product.defects && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="font-medium text-gray-500">
                      Known Defects:
                    </dt>
                    <dd className="sm:col-span-2">{product.defects}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
          <FiPackage className="mr-2 text-gray-500" />
          Product Description
        </h2>
        <article
          className="prose prose-sm max-w-none text-gray-700"
          dangerouslySetInnerHTML={{
            __html: product.description?.replace(/\n/g, "<br />") || "",
          }}
        />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
          <FiBarChart2 className="mr-2 text-gray-500" />
          Product Statistics
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-teal-50 rounded-lg">
            <p className="text-2xl font-semibold">{product.views || 0}</p>
            <p className="text-xs text-gray-500">Views</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-2xl font-semibold">{product.soldCount || 0}</p>
            <p className="text-xs text-gray-500">Sold</p>
          </div>
          <div className="p-3 bg-indigo-50 rounded-lg">
            <p className="text-2xl font-semibold">
              Rp{" "}
              {(
                ((product.soldCount || 0) * product.price) /
                100
              ).toLocaleString("id-ID")}
            </p>
            <p className="text-xs text-gray-500">Revenue</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg">
            <p className="text-2xl font-semibold flex items-center justify-center">
              {(product.rating ?? 0).toFixed(1)}
              <FiStar className="inline ml-1 text-yellow-400" size={16} />
            </p>
            <p className="text-xs text-gray-500">
              Rating ({product.reviewCount || 0})
            </p>
          </div>
        </div>
      </div>

      {product.reviewsData && product.reviewsData.length > 0 ? (
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <FiMessageSquare className="mr-2 text-gray-500" />
            Recent Reviews
          </h2>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2 scrollbar-thin">
            {product.reviewsData.map((review) => (
              <div
                key={review.id}
                className="pb-4 border-b border-gray-100 last:border-b-0"
              >
                <div className="flex items-center mb-1">
                  <div className="relative w-8 h-8 rounded-full bg-gray-200 overflow-hidden mr-2 flex-shrink-0">
                    <Image
                      src={review.user?.image || "/images/default-avatar.png"}
                      alt={review.user?.name || "User"}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-800">
                    {review.user?.name || "Buyer"}
                  </span>
                  <RatingStars
                    rating={review.rating}
                    starSize="text-xs"
                    className="ml-2"
                  />
                </div>
                <p className="text-xs text-gray-500 mb-1.5">
                  {new Date(review.createdAt).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                {review.comment && (
                  <p className="text-sm text-gray-600 italic">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                )}
              </div>
            ))}
            {product.reviewCount > product.reviewsData.length && (
              <Link
                href={`/mystore/reviews?productId=${product.id}`}
                className="mt-2 text-sm text-teal-600 hover:underline block text-center"
              >
                View all reviews for this product
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-lg text-center text-gray-500">
          <FiMessageSquare className="mx-auto text-gray-300 mb-2" size={24} />
          <p>No reviews yet for this product.</p>
        </div>
      )}
    </div>
  );
};

export default ProductSellerDetailPage;
