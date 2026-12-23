// app/checkout/page.tsx
"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore, CartItem } from "@/app/store/cartStore";
import {
  FiShoppingCart,
  FiMapPin,
  FiCreditCard,
  FiLock,
  FiArrowLeft,
  FiLoader,
  FiAlertCircle,
  FiTruck,
  FiPackage,
  FiCheckCircle,
  FiInfo,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import { SHIPPING_LABELS, estimateDelivery, formatOrderId } from "@/lib/orders";
import { openMidtransSnap } from "@/lib/midtransClient";
import {
  LOCATION_CHANGED_EVENT,
  SelectedLocationPref,
  readSelectedLocation,
  saveSelectedLocation,
} from "@/lib/locationPreference";
import { startNavigationProgress } from "@/app/components/NavigationProgress";
import RegionSelectFields from "@/app/components/address/RegionSelectFields";

interface ShippingAddress {
  fullName: string;
  phoneNumber: string;
  addressLine: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
}

interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phoneNumber: string;
  fullAddress: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
}

type CheckoutPaymentMethod = "cod" | "bank_transfer" | "ewallet" | "qris";

const PAYMENT_OPTIONS: {
  id: CheckoutPaymentMethod;
  title: string;
  desc: string;
  note: string;
}[] = [
  {
    id: "qris",
    title: "QRIS",
    desc: "Scan lewat DANA, ShopeePay, GoPay, SeaBank, BCA, BRI, dan semua m-banking",
    note: "Pembayaran otomatis terkonfirmasi melalui Midtrans Snap Sandbox.",
  },
  {
    id: "ewallet",
    title: "E-Wallet",
    desc: "DANA, ShopeePay, GoPay",
    note: "Pilih DANA, ShopeePay, atau GoPay pada popup Midtrans Snap Sandbox.",
  },
  {
    id: "bank_transfer",
    title: "Transfer Bank / Virtual Account",
    desc: "BCA, BRI, BNI, Mandiri, Permata, SeaBank, CIMB, BSI",
    note: "Dapatkan nomor Virtual Account otomatis dan uji bayar di Simulator Midtrans Sandbox.",
  },
  {
    id: "cod",
    title: "Bayar di Tempat (COD)",
    desc: "Bayar tunai langsung saat barang sampai",
    note: "Bayar tunai langsung ke kurir saat barang sampai di alamat Anda. Pastikan uang pas.",
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/login?callbackUrl=/checkout");
    },
  });

  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [isLoadingItems, setIsLoadingItems] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shippingMethod = "direct_delivery";
  const [paymentMethod, setPaymentMethod] =
    useState<CheckoutPaymentMethod>("cod");

  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  );
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: "",
    phoneNumber: "",
    addressLine: "",
    city: "",
    province: "",
    postalCode: "",
    notes: "",
  });

  const applySavedAddress = (addr: SavedAddress, syncNavbar = true) => {
    setSelectedAddressId(addr.id);
    setShippingAddress((prev) => ({
      ...prev,
      fullName: addr.recipientName,
      phoneNumber: addr.phoneNumber,
      addressLine: addr.fullAddress,
      city: addr.city,
      province: addr.province,
      postalCode: addr.postalCode,
    }));
    if (syncNavbar) {
      saveSelectedLocation(session?.user?.id, {
        addressId: addr.id,
        label: `${addr.label} - ${addr.city}`,
        city: addr.city,
      });
    }
  };

  useEffect(() => {
    const storedItems = localStorage.getItem("checkoutItems");
    if (storedItems) {
      try {
        const parsedItems: CartItem[] = JSON.parse(storedItems);
        if (parsedItems.length > 0) {
          setCheckoutItems(parsedItems);
        } else {
          toast.error("Tidak ada item untuk di-checkout.");
          router.replace("/cart");
        }
      } catch (e) {
        console.error("Error parsing checkout items from localStorage:", e);
        toast.error("Gagal memuat item checkout.");
        router.replace("/cart");
      }
    } else {
      toast.error("Tidak ada item untuk di-checkout.");
      router.replace("/cart");
    }
    setIsLoadingItems(false);

    if (session?.user?.name) {
      setShippingAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || session.user.name || "",
      }));
    }
  }, [router, session?.user]);

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;
    let cancelled = false;
    let latestAddresses: SavedAddress[] = [];
    const userId = session?.user?.id;

    const fillFormWithAddress = (addr: SavedAddress, forceFill: boolean) => {
      setSelectedAddressId(addr.id);
      setShippingAddress((prev) =>
        !forceFill && prev.addressLine.trim()
          ? prev
          : {
              ...prev,
              fullName: addr.recipientName,
              phoneNumber: addr.phoneNumber,
              addressLine: addr.fullAddress,
              city: addr.city,
              province: addr.province,
              postalCode: addr.postalCode,
            }
      );
    };

    const fillFromLocationPref = (
      pref: SelectedLocationPref,
      forceFill: boolean
    ) => {
      setSelectedAddressId(null);
      setShippingAddress((prev) => ({
        ...prev,
        addressLine: pref.addressLine
          ? forceFill || !prev.addressLine.trim()
            ? pref.addressLine
            : prev.addressLine
          : forceFill
            ? ""
            : prev.addressLine,
        city: pref.city
          ? forceFill || !prev.city.trim()
            ? pref.city
            : prev.city
          : forceFill
            ? ""
            : prev.city,
        province: pref.province
          ? forceFill || !prev.province.trim()
            ? pref.province
            : prev.province
          : forceFill
            ? ""
            : prev.province,
        postalCode: pref.postalCode
          ? forceFill || !prev.postalCode.trim()
            ? pref.postalCode
            : prev.postalCode
          : forceFill
            ? ""
            : prev.postalCode,
      }));
    };

    const loadAddresses = async (preferredAddressId?: string, forceFill = false) => {
      try {
        const res = await fetch("/api/profile/addresses");
        if (!res.ok) return;
        const data = await res.json();
        const list: SavedAddress[] = Array.isArray(data.addresses)
          ? data.addresses
          : [];
        if (cancelled) return;

        latestAddresses = list;
        setSavedAddresses(list);
        const storedPref = readSelectedLocation(userId);
        const targetId = preferredAddressId ?? storedPref?.addressId;

        // Jika user memilih lokasi GPS / ketik kota di navbar (tanpa addressId),
        // isi hanya field yang berhasil didapat dari GPS/pilihan tersebut.
        if (!targetId && storedPref) {
          fillFromLocationPref(storedPref, forceFill);
          return;
        }

        if (list.length === 0) return;

        const chosen =
          (targetId ? list.find((a) => a.id === targetId) : undefined) ||
          list.find((a) => a.isPrimary) ||
          list[0];

        fillFormWithAddress(chosen, forceFill);
      } catch {
        // Pengguna tetap bisa mengisi alamat manual
      }
    };

    loadAddresses();

    const onLocationChanged = (e: Event) => {
      const detail = (e as CustomEvent<SelectedLocationPref | null>).detail;
      if (!detail) return;
      if (detail.addressId) {
        const existing = latestAddresses.find((a) => a.id === detail.addressId);
        if (existing) {
          fillFormWithAddress(existing, true);
        } else {
          loadAddresses(detail.addressId, true);
        }
      } else {
        fillFromLocationPref(detail, true);
      }
    };

    window.addEventListener(LOCATION_CHANGED_EVENT, onLocationChanged);
    return () => {
      cancelled = true;
      window.removeEventListener(LOCATION_CHANGED_EVENT, onLocationChanged);
    };
  }, [sessionStatus, session?.user?.id]);

  const handleAddressChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setShippingAddress((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const getShippingCost = () => {
    // COD gratis ongkir atau bisa disesuaikan
    return 0; // atau return 10000 jika mau ada ongkir
  };

  const shippingCostCheckout = getShippingCost();
  const grandTotalCheckout = subtotal + shippingCostCheckout;
  const deliveryEstimate = estimateDelivery({
    sellerCity: checkoutItems[0]?.sellerCity || "Kota Malang",
    sellerProvince: checkoutItems[0]?.sellerProvince || "Jawa Timur",
    buyerAddress: [shippingAddress.city, shippingAddress.province]
      .filter(Boolean)
      .join(", "),
  });

  const handlePlaceOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session?.user || checkoutItems.length === 0) {
      toast.error("Sesi tidak valid atau tidak ada item di keranjang.");
      return;
    }
    setIsPlacingOrder(true);
    setError(null);

    if (
      !shippingAddress.fullName.trim() ||
      !shippingAddress.phoneNumber.trim() ||
      !shippingAddress.addressLine.trim() ||
      !shippingAddress.city.trim() ||
      !shippingAddress.province.trim() ||
      !shippingAddress.postalCode.trim()
    ) {
      toast.error(
        "Harap lengkapi semua field alamat pengiriman yang wajib diisi."
      );
      setIsPlacingOrder(false);
      return;
    }

    const orderPayload = {
      customerName: shippingAddress.fullName.trim(),
      shippingAddress: `${shippingAddress.addressLine.trim()}, ${shippingAddress.city.trim()}, ${shippingAddress.province.trim()}, ${shippingAddress.postalCode.trim()}`,
      phoneNumber: shippingAddress.phoneNumber.trim(),
      orderNotes: shippingAddress.notes?.trim() || undefined,
      items: checkoutItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      shippingMethod,
      paymentMethod,
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });
      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.error || `Gagal membuat pesanan (HTTP ${res.status})`
        );
      }

      const orderId = result.order.id as string;
      checkoutItems.forEach((item) => removeFromCart(item.id));
      localStorage.removeItem("checkoutItems");

      if (paymentMethod === "cod") {
        toast.success(`Pesanan ${formatOrderId(orderId)} berhasil dibuat!`);
        startNavigationProgress();
        router.push(`/profile/orders/${orderId}`);
        return;
      }

      // Alur pembayaran online (Midtrans Snap Sandbox)
      const snapRes = await fetch("/api/payments/snap-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const snapData = await snapRes.json();

      if (!snapRes.ok) {
        toast.error(
          snapData.error ||
            "Pesanan tersimpan. Lanjutkan pembayaran di halaman detail pesanan."
        );
        startNavigationProgress();
        router.push(`/profile/orders/${orderId}`);
        return;
      }

      if (snapData.alreadyPaid) {
        toast.success("Pembayaran sudah diterima!");
        startNavigationProgress();
        router.push(`/profile/orders/${orderId}`);
        return;
      }

      const goToOrderDetail = () => {
        startNavigationProgress();
        router.push(`/profile/orders/${orderId}`);
      };

      await openMidtransSnap(snapData.token, {
        onSuccess: async () => {
          await fetch("/api/payments/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId,
              midtransOrderId: snapData.midtransOrderId,
            }),
          }).catch(() => {});
          toast.success("Pembayaran berhasil!");
          goToOrderDetail();
        },
        onPending: () => {
          toast.success("Menunggu pembayaran. Selesaikan lewat detail pesanan.");
          goToOrderDetail();
        },
        onError: () => {
          toast.error("Pembayaran gagal. Anda bisa mencoba ulang di detail pesanan.");
          goToOrderDetail();
        },
        onClose: () => {
          toast("Pesanan tersimpan. Lanjutkan pembayaran di detail pesanan.");
          goToOrderDetail();
        },
      });
    } catch (err: unknown) {
      const anError = err as Error;
      setError(anError.message || "Terjadi kesalahan saat membuat pesanan.");
      toast.error(anError.message || "Terjadi kesalahan saat membuat pesanan.");
      setIsPlacingOrder(false);
    }
  };

  if (sessionStatus === "loading" || isLoadingItems) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 pt-5">
        <div className="text-center">
          <FiLoader className="animate-spin h-10 w-10 text-teal-600 mx-auto" />
          <p className="mt-4 text-gray-600">Memuat informasi checkout...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 pt-5">
        <div className="text-center p-8 max-w-md bg-white rounded-lg shadow-lg">
          <FiAlertCircle className="h-12 w-12 text-amber-500 mx-auto" />
          <h2 className="mt-4 text-xl font-bold text-gray-800">
            Silahkan Login Terlebih Dahulu
          </h2>
          <p className="mt-2 text-gray-600">
            Anda perlu login untuk melanjutkan ke proses checkout.
          </p>
          <Link
            href="/login?callbackUrl=/checkout"
            className="mt-4 inline-block px-6 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
          >
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0 && !isLoadingItems) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 pt-5">
        <div className="text-center p-8 max-w-md bg-white rounded-lg shadow-lg">
          <FiPackage className="h-16 w-16 text-gray-400 mx-auto" />
          <h2 className="mt-4 text-xl font-bold text-gray-800">
            Keranjang Kosong
          </h2>
          <p className="mt-2 text-gray-600">
            Tidak ada produk untuk di-checkout.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block px-6 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
          >
            Jelajahi Produk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-5 pb-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center mb-5">
          <Link
            href="/cart"
            className="text-sm text-teal-600 hover:text-teal-800 inline-flex items-center transition-colors"
          >
            <FiArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Keranjang
          </Link>
        </div>

        <div className="mb-6 text-center sm:text-left">
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">
            Checkout
          </h1>
          <p className="text-sm text-gray-500">
            Selesaikan pesanan Anda dengan mengisi data berikut
          </p>
        </div>

        <div className="hidden sm:flex justify-between items-center mb-10 max-w-3xl mx-auto px-4">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center">
              <FiShoppingCart size={16} />
            </div>
            <p className="mt-2 text-sm font-medium text-teal-600">Keranjang</p>
          </div>
          <div className="w-20 h-1 bg-teal-200"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center">
              <FiMapPin size={16} />
            </div>
            <p className="mt-2 text-sm font-medium text-teal-600">Checkout</p>
          </div>
          <div className="w-20 h-1 bg-gray-300"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-500 flex items-center justify-center">
              <FiCheckCircle size={16} />
            </div>
            <p className="mt-2 text-sm font-medium text-gray-500">Pembayaran</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md text-sm shadow flex items-start">
            <FiAlertCircle className="mt-0.5 mr-3 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handlePlaceOrder}
          className="lg:grid lg:grid-cols-12 lg:gap-x-12 xl:gap-x-16"
        >
          <section className="lg:col-span-7 xl:col-span-8 space-y-8">
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center justify-between gap-3 mb-5">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <FiMapPin className="mr-2 text-teal-600" />
                  <span>Alamat Pengiriman</span>
                </h2>
                <Link
                  href="/profile/address"
                  className="text-xs font-medium text-teal-600 hover:text-teal-800"
                >
                  Kelola Alamat
                </Link>
              </div>

              {savedAddresses.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-medium text-gray-600 mb-2">
                    Pilih dari alamat tersimpan:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                          selectedAddressId === addr.id
                            ? "border-teal-600 bg-teal-50 text-teal-700"
                            : "border-gray-200 bg-white text-gray-700 hover:border-teal-400"
                        }`}
                      >
                        {addr.label}
                        {addr.isPrimary ? " (Utama)" : ""}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block font-medium text-gray-700 mb-1 text-sm"
                    >
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      id="fullName"
                      required
                      value={shippingAddress.fullName}
                      onChange={handleAddressChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-600 transition-colors"
                      placeholder="Nama penerima"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phoneNumber"
                      className="block font-medium text-gray-700 mb-1 text-sm"
                    >
                      Nomor Telepon <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      id="phoneNumber"
                      required
                      value={shippingAddress.phoneNumber}
                      onChange={handleAddressChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-600 transition-colors"
                      placeholder="Contoh: 08123456789"
                    />
                  </div>
                </div>

                <RegionSelectFields
                  idPrefix="checkout"
                  province={shippingAddress.province}
                  city={shippingAddress.city}
                  postalCode={shippingAddress.postalCode}
                  showRequiredMark
                  onChange={({ province, city, postalCode }) =>
                    setShippingAddress((prev) => ({
                      ...prev,
                      province,
                      city,
                      postalCode,
                    }))
                  }
                />

                <div>
                  <label
                    htmlFor="addressLine"
                    className="block font-medium text-gray-700 mb-1 text-sm"
                  >
                    Alamat Lengkap <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="addressLine"
                    id="addressLine"
                    rows={3}
                    required
                    value={shippingAddress.addressLine}
                    onChange={handleAddressChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-600 transition-colors"
                    placeholder="Jalan, No. Rumah, RT/RW, Kelurahan, Kecamatan"
                  ></textarea>
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="block font-medium text-gray-700 mb-1 text-sm"
                  >
                    Catatan untuk Kurir (Opsional)
                  </label>
                  <input
                    type="text"
                    name="notes"
                    id="notes"
                    value={shippingAddress.notes}
                    onChange={handleAddressChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-600 transition-colors"
                    placeholder="Contoh: Pagar warna hijau"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center">
                <FiTruck className="mr-2 text-teal-600" />
                <span>Metode Pengiriman</span>
              </h2>

              <div className="space-y-3">
                <div className="p-4 border border-teal-500 bg-teal-50 rounded-lg cursor-pointer transition-colors flex items-center">
                  <div className="w-5 h-5 rounded-full border-2 border-teal-500 mr-3 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-teal-500"></div>
                  </div>
                  <div className="flex-grow">
                    <div className="font-medium">Antar Langsung</div>
                    <div className="text-sm text-gray-500">
                      Pesanan akan diantar langsung ke alamat Anda
                    </div>
                    <div className="text-xs font-medium text-teal-700 mt-1">
                      {deliveryEstimate.estimatedRange} ({deliveryEstimate.label})
                    </div>
                  </div>
                  <div className="font-medium">Gratis</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center">
                <FiCreditCard className="mr-2 text-teal-600" />
                <span>Metode Pembayaran</span>
              </h2>

              <div className="space-y-3">
                {PAYMENT_OPTIONS.map((option) => {
                  const selected = paymentMethod === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPaymentMethod(option.id)}
                      className={`w-full text-left p-4 border rounded-lg cursor-pointer transition-colors flex items-center ${
                        selected
                          ? "border-teal-600 bg-teal-50"
                          : "border-gray-200 bg-white hover:border-teal-400"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center flex-shrink-0 ${
                          selected ? "border-teal-600" : "border-gray-300"
                        }`}
                      >
                        {selected && (
                          <div className="w-2.5 h-2.5 rounded-full bg-teal-600" />
                        )}
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="font-medium text-gray-900">
                          {option.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          {option.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}

                <div className="p-4 bg-teal-50/70 border border-teal-100 rounded-lg mt-4 flex items-start">
                  <FiInfo className="text-teal-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-teal-800">
                    {PAYMENT_OPTIONS.find((o) => o.id === paymentMethod)?.note}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="order-summary-heading"
            className="mt-10 lg:mt-0 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20 self-start"
          >
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-sm border border-gray-100">
              <h2
                id="order-summary-heading"
                className="text-lg font-semibold text-gray-900 border-b pb-4 mb-6"
              >
                Ringkasan Pesanan
              </h2>

              <div className="max-h-64 overflow-y-auto mb-6 pr-2">
                {checkoutItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center py-3 border-b last:border-b-0 text-sm"
                  >
                    <div className="relative w-16 h-16 rounded-lg border overflow-hidden mr-3 flex-shrink-0">
                      <Image
                        src={item.image || "/images/placeholder-product.svg"}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-grow mr-4">
                      <p className="font-medium text-gray-800 line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Qty: {item.quantity} x Rp{" "}
                        {item.price.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <p className="font-medium text-gray-800 whitespace-nowrap">
                      Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                    </p>
                  </div>
                ))}
              </div>
              <div className="space-y-3 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium text-gray-900">
                    Rp {subtotal.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    Ongkos Kirim ({SHIPPING_LABELS[shippingMethod]})
                  </span>
                  <span className="font-medium text-gray-900">
                    Rp {shippingCostCheckout.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-teal-700">
                  <span>Estimasi Pengiriman</span>
                  <span className="font-medium">
                    {deliveryEstimate.estimatedRange} ({deliveryEstimate.label})
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-3 mt-3 border-t">
                  <span className="text-gray-900">Total Pembayaran</span>
                  <span className="text-teal-600">
                    Rp {grandTotalCheckout.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              <div className="mt-3 text-sm flex items-center justify-between text-gray-500 pb-2">
                <span>
                  {checkoutItems.reduce((sum, i) => sum + i.quantity, 0)} item
                </span>
                <button
                  type="button"
                  onClick={() => {
                    startNavigationProgress();
                    router.push("/cart");
                  }}
                  className="text-teal-600 hover:text-teal-700 text-sm"
                >
                  Edit Keranjang
                </button>
              </div>

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={
                    isPlacingOrder ||
                    checkoutItems.length === 0 ||
                    sessionStatus !== "authenticated"
                  }
                  className="w-full bg-teal-600 rounded-lg py-3.5 px-4 text-white font-medium hover:bg-teal-700 focus:outline-none flex items-center justify-center disabled:opacity-70 transition-colors"
                >
                  {isPlacingOrder ? (
                    <>
                      <FiLoader className="animate-spin mr-2" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <>
                      <FiLock className="mr-2" />
                      <span>Selesaikan Pesanan</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 flex items-center justify-center text-xs text-gray-500 px-2">
                <FiLock className="mr-1 text-gray-400" />
                <span>Pembayaran 100% aman dan terenkripsi</span>
              </div>
            </div>

            <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-100">
              <h4 className="font-medium text-gray-800 mb-2">Butuh bantuan?</h4>
              <p className="text-sm text-gray-600 mb-2">
                Jika Anda memiliki pertanyaan tentang pesanan atau proses
                checkout.
              </p>
              <Link
                href="/contact"
                className="text-sm text-teal-600 hover:text-teal-700 font-medium inline-flex items-center"
              >
                Hubungi customer service{" "}
                <FiArrowLeft className="ml-1 transform rotate-180" />
              </Link>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}
