"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingCart,
  faSignOutAlt,
  faTachometerAlt,
  faUserEdit,
  faBoxOpen,
  faBars,
  faTimes,
  faBell,
  faMapMarkerAlt,
  faMobileAlt,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import LoginPopup from "@/app/components/LoginPopup";
import { startNavigationProgress } from "@/app/components/NavigationProgress";
import { useCartStore } from "@/app/store/cartStore";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
import {
  LOCATION_CHANGED_EVENT,
  SelectedLocationPref,
  readSelectedLocation,
  saveSelectedLocation,
} from "@/lib/locationPreference";
import CartDropdown from "./CartDropdown";
import LocationModal, { SavedAddress } from "./LocationModal";

const MAIN_NAV_ITEMS = [
  { name: "Home", href: "/" },
  { name: "Maps", href: "/maps" },
  { name: "Article", href: "/article" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

const ROLE_DASHBOARD_LINK: Record<string, { name: string; href: string }> = {
  SELLER: { name: "Dashboard Toko", href: "/mystore" },
  PARTNER: { name: "Dashboard Mitra", href: "/mitra/dashboard" },
  ADMIN: { name: "Dashboard Admin", href: "/admin" },
};

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isLoginPopupOpen, setIsLoginPopupOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] =
    useState(false);
  const [notifications, setNotifications] = useState<
    { id: string; title: string; message: string; href: string; createdAt: string }[]
  >([]);
  const [lastSeenNotifAt, setLastSeenNotifAt] = useState<number>(0);
  const [clearedNotifAt, setClearedNotifAt] = useState<number>(0);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAppPromoOpen, setIsAppPromoOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocationPref | null>(null);

  const itemCount = useCartStore((state) => state.itemCount);
  const isHydrated = useCartStore((state) => state.isHydrated);
  const getProfileCache = useProfileCacheStore((s) => s.getEntry);
  const setProfileCache = useProfileCacheStore((s) => s.setEntry);

  useEffect(() => {
    if (status === "loading") return;
    const userId = session?.user?.id;
    const stored = readSelectedLocation(userId);
    setSelectedLocation(stored);

    if (!userId) return;

    let cancelled = false;
    const applyFromAddresses = (list: SavedAddress[]) => {
      if (cancelled || list.length === 0) return;
      if (stored?.addressId) {
        const matched = list.find((a) => a.id === stored.addressId);
        if (matched) {
          setSelectedLocation({
            addressId: matched.id,
            label: `${matched.label} - ${matched.city}`,
            city: matched.city,
          });
          return;
        }
      } else if (stored?.label) {
        return;
      }
      const primary = list.find((a) => a.isPrimary) || list[0];
      setSelectedLocation({
        addressId: primary.id,
        label: `${primary.label} - ${primary.city}`,
        city: primary.city,
      });
    };

    const cached = getProfileCache<SavedAddress[]>(userId, "addresses");
    if (cached) {
      applyFromAddresses(cached);
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/profile/addresses");
        if (!res.ok) return;
        const data = await res.json();
        const list: SavedAddress[] = Array.isArray(data.addresses)
          ? data.addresses
          : [];
        setProfileCache<SavedAddress[]>(userId, "addresses", list);
        applyFromAddresses(list);
      } catch {
        // Biarkan fallback ke pilihan lokal / default
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, status, getProfileCache, setProfileCache]);

  useEffect(() => {
    const onLocationChanged = (e: Event) => {
      const detail = (e as CustomEvent<SelectedLocationPref | null>).detail;
      setSelectedLocation(detail ?? readSelectedLocation(session?.user?.id));
    };
    window.addEventListener(LOCATION_CHANGED_EVENT, onLocationChanged);
    return () => {
      window.removeEventListener(LOCATION_CHANGED_EVENT, onLocationChanged);
    };
  }, [session?.user?.id]);

  const handleSelectLocation = (pref: SelectedLocationPref) => {
    setSelectedLocation(pref);
    saveSelectedLocation(session?.user?.id, pref);
  };

  const closeProfileDropdown = () => setIsProfileDropdownOpen(false);

  const handleSignOut = async () => {
    closeProfileDropdown();
    setIsMobileMenuOpen(false);
    setSelectedLocation(null);
    useProfileCacheStore.getState().clear();
    await signOut({ callbackUrl: "/" });
  };

  const openLoginPopup = () => {
    setIsLoginPopupOpen(true);
    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) {
      setNotifications([]);
      setLastSeenNotifAt(0);
      setClearedNotifAt(0);
      return;
    }

    const storageKey = `bekasin:notif-seen:${userId}`;
    const clearedKey = `bekasin:notif-cleared:${userId}`;
    const stored = Number(localStorage.getItem(storageKey) || 0);
    const storedCleared = Number(localStorage.getItem(clearedKey) || 0);
    setLastSeenNotifAt(Number.isFinite(stored) ? stored : 0);
    setClearedNotifAt(Number.isFinite(storedCleared) ? storedCleared : 0);

    let cancelled = false;
    const loadNotifications = async () => {
      try {
        const res = await fetch("/api/notifications", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
        }
      } catch {
        // Abaikan error jaringan sementara
      }
    };

    loadNotifications();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") loadNotifications();
    }, 30_000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [session?.user?.id]);

  const visibleNotifications = notifications.filter(
    (n) => new Date(n.createdAt).getTime() > clearedNotifAt
  );

  const unreadNotifCount = visibleNotifications.filter(
    (n) => new Date(n.createdAt).getTime() > lastSeenNotifAt
  ).length;

  const markNotificationsRead = () => {
    const now = Date.now();
    setLastSeenNotifAt(now);
    if (session?.user?.id) {
      localStorage.setItem(`bekasin:notif-seen:${session.user.id}`, String(now));
    }
  };

  const clearNotifications = () => {
    const now = Date.now();
    setClearedNotifAt(now);
    setLastSeenNotifAt(now);
    if (session?.user?.id) {
      localStorage.setItem(
        `bekasin:notif-cleared:${session.user.id}`,
        String(now)
      );
      localStorage.setItem(`bekasin:notif-seen:${session.user.id}`, String(now));
    }
  };

  const handleCartClick = () => {
    if (!session) {
      openLoginPopup();
    } else {
      startNavigationProgress();
      router.push("/cart");
    }
  };

  const handleStartShopping = () => {
    if (!session) {
      openLoginPopup();
    } else {
      startNavigationProgress();
      router.push("/");
    }
  };

  const profileDropdownItems = [
    { name: "Profil Saya", href: "/profile", icon: faUserEdit },
    { name: "Pesanan Saya", href: "/profile/orders", icon: faBoxOpen },
  ];

  const roleDashboard = session?.user?.role
    ? ROLE_DASHBOARD_LINK[session.user.role]
    : undefined;
  if (roleDashboard) {
    profileDropdownItems.push({ ...roleDashboard, icon: faTachometerAlt });
  }

  const isHiddenRoute =
    pathname === "/register" ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/mitra/dashboard") ||
    pathname?.startsWith("/mystore");

  if (isHiddenRoute) return null;

  return (
    <>
      <header
        className="w-full sticky top-0 bg-white border-b border-gray-100 z-999 bg-cover bg-center bg-no-repeat"
        style={{
          fontFamily: "mona-sans, sans-serif",
          backgroundImage: "url('/images/bg-navbar.png')",
        }}
      >
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6">
          <div className="flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between h-14">
            <div className="flex-shrink-0 justify-self-start">
              <Link
                href="/"
                className="flex items-center text-xl font-bold text-teal-700 hover:text-teal-800"
              >
                <Image
                  src="/images/bekasin.svg"
                  alt="Bekasin Logo"
                  width={100}
                  height={38}
                  className="h-9 w-auto"
                />
              </Link>
            </div>

            <nav className="hidden md:flex space-x-7 items-center justify-self-center">
              {MAIN_NAV_ITEMS.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-[13px] font-medium text-gray-700 hover:text-teal-600 transition-colors"
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            <div className="hidden md:flex items-center space-x-4 justify-self-end">
                <CartDropdown
                  isLoggedIn={Boolean(session)}
                  onCartClick={handleCartClick}
                  onStartShopping={handleStartShopping}                  
                />

                {/* Ikon notifikasi */}
                <div
                  className="relative"
                  onMouseEnter={() => setIsNotificationDropdownOpen(true)}
                  onMouseLeave={() => setIsNotificationDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isNotificationDropdownOpen;
                      setIsNotificationDropdownOpen(next);
                      if (next && unreadNotifCount > 0) {
                        markNotificationsRead();
                      }
                    }}
                    className="relative cursor-pointer text-gray-600 hover:text-teal-600 p-2"
                    aria-label="Notifikasi"
                  >
                    <FontAwesomeIcon icon={faBell} className="w-5 h-5" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadNotifCount > 9 ? "9+" : unreadNotifCount}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {isNotificationDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 top-full pt-2 w-80 z-50"
                      >
                        <div className="bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
                          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                            <h3 className="text-sm font-semibold text-gray-800">
                              Notifikasi
                            </h3>
                            {visibleNotifications.length > 0 && (
                              <button
                                type="button"
                                onClick={clearNotifications}
                                className="text-[11px] font-medium text-gray-500 hover:text-red-500 transition-colors"
                              >
                                Bersihkan
                              </button>
                            )}
                          </div>
                          {!session ? (
                            <p className="text-xs text-gray-500 text-center py-6 px-4">
                              Masuk untuk melihat notifikasi Anda.
                            </p>
                          ) : visibleNotifications.length === 0 ? (
                            <p className="text-xs text-gray-500 text-center py-6 px-4">
                              Belum ada notifikasi.
                            </p>
                          ) : (
                            <ul className="max-h-80 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden divide-y divide-gray-100">
                              {visibleNotifications.map((notif) => (
                                <li key={notif.id}>
                                  <Link
                                    href={notif.href}
                                    onClick={() =>
                                      setIsNotificationDropdownOpen(false)
                                    }
                                    className="block px-4 py-2.5 hover:bg-teal-50/50 transition-colors"
                                  >
                                    <p className="text-xs font-semibold text-gray-800">
                                      {notif.title}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                                      {notif.message}
                                    </p>
                                    <p className="text-[10px] text-gray-400 mt-1">
                                      {new Date(
                                        notif.createdAt
                                      ).toLocaleDateString("id-ID", {
                                        day: "numeric",
                                        month: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </p>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {status === "loading" ? (
                  <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                ) : session ? (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
                      className="cursor-pointer flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 focus:outline-none"
                      aria-expanded={isProfileDropdownOpen}
                      aria-haspopup="true"
                    >
                      <span className="sr-only">Buka menu pengguna</span>
                      <Image
                        src={session.user.image || "/img/profile/1.png"}
                        alt={session.user.name || "Profil"}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="hidden lg:inline text-sm font-medium text-gray-700 truncate max-w-[100px]">
                        {session.user.name || session.user.email?.split("@")[0]}
                      </span>
                    </button>
                    {isProfileDropdownOpen && (
                      <div
                        onMouseLeave={closeProfileDropdown}
                        className="absolute right-0 mt-2 w-56 origin-top-right bg-white rounded-md shadow-lg focus:outline-none py-1 z-50"
                        role="menu"
                        aria-orientation="vertical"
                      >
                        <div className="px-4 py-3 border-b">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {session.user.name || "User"}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {session.user.email}
                          </p>
                        </div>
                        {profileDropdownItems.map((item) => (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={closeProfileDropdown}
                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 w-full text-left"
                            role="menuitem"
                          >
                            <FontAwesomeIcon
                              icon={item.icon}
                              className="w-4 h-4 text-gray-400"
                            />
                            {item.name}
                          </Link>
                        ))}
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex cursor-pointer items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700"
                          role="menuitem"
                        >
                          <FontAwesomeIcon
                            icon={faSignOutAlt}
                            className="w-4 h-4"
                          />
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={openLoginPopup}
                      className="cursor-pointer px-4 py-1.5 text-sm font-medium bg-white text-teal-700 border border-teal-700 rounded-md hover:bg-teal-50 transition-colors"
                    >
                      Masuk
                    </button>
                    <Link
                      href="/register"
                      className="cursor-pointer px-4 py-1.5 text-sm font-medium text-white bg-teal-700 rounded-md hover:bg-teal-800 transition-colors"
                    >
                      Daftar
                    </Link>
                  </>
                )}
            </div>

            {/* Toggle menu mobile */}
            <div className="md:hidden flex items-center">
              <button
                type="button"
                onClick={handleCartClick}
                className="relative text-gray-600 hover:text-teal-700 p-2 mr-2"
                aria-label="Keranjang Belanja"
              >
                <FontAwesomeIcon icon={faShoppingCart} className="w-5 h-5" />
                {isHydrated && itemCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount > 9 ? "9+" : itemCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                <span className="sr-only">Buka menu utama</span>
                <FontAwesomeIcon
                  icon={isMobileMenuOpen ? faTimes : faBars}
                  className="h-6 w-6"
                />
              </button>
            </div>
          </div>
        </div>

        <div className="hidden md:block bg-teal-50/70 border-t border-teal-100/80">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 flex items-center justify-between h-7">
            <div
              className="relative"
              onMouseEnter={() => setIsAppPromoOpen(true)}
              onMouseLeave={() => setIsAppPromoOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsAppPromoOpen((prev) => !prev)}
                className={`cursor-pointer flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full transition-colors ${
                  isAppPromoOpen
                    ? "bg-teal-600 text-white"
                    : "text-gray-700 hover:bg-teal-600 hover:text-white"
                }`}
              >
                <FontAwesomeIcon icon={faMobileAlt} className="w-3.5 h-3.5" />
                <span>
                  <strong className="font-semibold">
                    Gratis Ongkir + Banyak Promo
                  </strong>{" "}
                  belanja di aplikasi
                </span>
                <FontAwesomeIcon
                  icon={faChevronRight}
                  className="w-2.5 h-2.5"
                />
              </button>

              <AnimatePresence>
                {isAppPromoOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full pt-2 w-72 z-50"
                  >
                    <div className="bg-white rounded-xl shadow-xl p-5 text-center">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center">
                        <FontAwesomeIcon
                          icon={faMobileAlt}
                          className="w-6 h-6"
                        />
                      </div>
                      <p className="text-sm font-semibold text-gray-800">
                        Update Aplikasi Menyusul
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Aplikasi mobile Bekasin sedang dalam tahap pengembangan.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="cursor-pointer flex items-center space-x-1.5 text-xs text-gray-600 hover:text-teal-700 transition-colors"
            >
              <FontAwesomeIcon
                icon={faMapMarkerAlt}
                className="w-3.5 h-3.5 text-teal-600"
              />
              <span className="font-medium">
                {selectedLocation?.label || "Pilih Lokasi Pengiriman"}
              </span>
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-menu"
              className="md:hidden bg-white shadow-lg border-t border-gray-100"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <nav className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                {MAIN_NAV_ITEMS.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-teal-700 hover:bg-gray-50"
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>

              <div className="px-5 py-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsLocationModalOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-2 text-sm text-gray-600 hover:text-teal-600"
                >
                  <FontAwesomeIcon
                    icon={faMapMarkerAlt}
                    className="w-4 h-4 text-teal-600"
                  />
                  <span>
                    {selectedLocation?.label || "Pilih Lokasi Pengiriman"}
                  </span>
                </button>
              </div>

              <div className="pt-4 pb-3 border-t border-gray-200">
                {session ? (
                  <>
                    <div className="flex items-center px-5 mb-3">
                      <div className="flex-shrink-0">
                        <Image
                          src={session.user.image || "/img/profile/1.png"}
                          alt="Profil"
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      </div>
                      <div className="ml-3">
                        <div className="text-base font-medium text-gray-800">
                          {session.user.name || "User"}
                        </div>
                        <div className="text-sm font-medium text-gray-500">
                          {session.user.email}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 px-2 space-y-1">
                      {profileDropdownItems.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex cursoir-pointer items-center gap-3 px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-teal-700 hover:bg-gray-50"
                        >
                          <FontAwesomeIcon
                            icon={item.icon}
                            className="w-5 h-5 text-gray-400"
                          />
                          {item.name}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex cursor-pointer items-center gap-3 w-full px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <FontAwesomeIcon
                          icon={faSignOutAlt}
                          className="w-5 h-5"
                        />
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="px-2 space-y-2">
                    <button
                      type="button"
                      onClick={openLoginPopup}
                      className="w-full block px-3 py-2 rounded-md text-base bg-white font-medium text-teal-700 hover:bg-teal-100"
                    >
                      Masuk
                    </button>
                    <Link
                      href="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full block text-center px-3 py-2 rounded-md text-base font-medium text-white bg-teal-600 hover:bg-teal-800"
                    >
                      Daftar
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <LocationModal
        isOpen={isLocationModalOpen}
        isLoggedIn={Boolean(session)}
        userId={session?.user?.id}
        selectedAddressId={selectedLocation?.addressId}
        onClose={() => setIsLocationModalOpen(false)}
        onOpenLogin={() => {
          setIsLocationModalOpen(false);
          openLoginPopup();
        }}
        onSelectLocation={handleSelectLocation}
      />

      <LoginPopup
        isOpen={isLoginPopupOpen}
        onClose={() => setIsLoginPopupOpen(false)}
      />
    </>
  );
};

export default Navbar;
