"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const { data: session } = useSession();
  const pathname = usePathname();

  const isHiddenRoute =
    pathname === "/register" ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/mitra/dashboard") ||
    pathname?.startsWith("/mystore");

  if (isHiddenRoute) return null;

  const handleSubscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setMessageType("success");
        setMessage(
          data.message ||
            "Berhasil berlangganan! Kami akan mengirimkan artikel & promo terbaru."
        );
        setEmail("");
      } else {
        setMessageType("error");
        setMessage(data.error || "Gagal berlangganan. Coba lagi sebentar.");
      }
    } catch {
      setMessageType("error");
      setMessage("Terjadi kesalahan jaringan. Coba lagi sebentar.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const linkClass =
    "no-underline text-[#555] text-[0.9rem] transition-colors duration-200 hover:text-[#14b8a6]";
  const headingClass =
    "text-[1.1rem] font-semibold text-[#134e4a] mb-5 relative after:content-[''] after:block after:w-[30px] after:h-[2px] after:bg-[#14b8a6] after:mt-2";

  return (
    <footer className="w-full bg-white font-sans text-[#333]">
      <div className="bg-[#f0f7f7] py-12 px-8">
        <div className="max-w-[1200px] mx-auto text-center">
          <h2 className="text-[1.75rem] font-bold mb-2 text-[#134e4a]">
            Tetap Terupdate!
          </h2>
          <p className="text-base text-[#555] mb-6">
            Berlangganan untuk mendapatkan notifikasi tentang artikel terbaru, penawaran spesial, dan promo menarik kami.
          </p>
          <form
            onSubmit={handleSubscribe}
            className="flex max-w-[500px] mx-auto shadow-md rounded-lg overflow-hidden bg-white"
          >
            <input
              type="email"
              placeholder="Alamat email Anda"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              required
              className="flex-1 p-4 border-none text-[0.9rem] rounded-l-lg outline-none"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#134e4a] hover:bg-[#0f3c39] text-white border-none px-6 font-semibold cursor-pointer transition-colors duration-300"
            >
              {isSubmitting ? "Mendaftar..." : "Berlangganan"}
            </button>
          </form>
          {message && (
            <p
              className={`mt-2.5 text-center text-sm ${
                messageType === "error" ? "text-red-600" : "text-teal-700"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </div>

      <div className="bg-white border-t border-[#eaeaea] py-16 px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row flex-wrap justify-between">
          <div className="flex-[0_0_100%] mb-8 lg:flex-[0_0_30%] lg:mb-0">
            <h2 className="text-2xl font-bold text-[#134e4a] mb-4">Bekasin</h2>
            <p className="text-[#555] mb-6 leading-relaxed">
              Platform jual beli barang bekas terpercaya. Temukan harta karun tersembunyi dan beri kehidupan kedua untuk barang-barang Anda.
            </p>
            <div className="flex gap-4 mt-6">
              <Link href="https://facebook.com" aria-label="Facebook" className="group">
                <svg className="w-6 h-6 fill-[#134e4a] transition duration-200 group-hover:fill-[#14b8a6] group-hover:-translate-y-0.5" viewBox="0 0 24 24">
                  <path d="M18.77 7.46H14.5v-1.9c0-.9.6-1.1 1-1.1h3V.5h-4.33C10.24.5 9.5 3.44 9.5 5.32v2.15h-3v4h3v12h5v-12h3.85l.42-4z" />
                </svg>
              </Link>
              <Link href="https://x.com" aria-label="Twitter" className="group">
                <svg className="w-6 h-6 fill-[#134e4a] transition duration-200 group-hover:fill-[#14b8a6] group-hover:-translate-y-0.5" viewBox="0 0 24 24">
                  <path d="M23.954 4.569a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.054 10.054 0 01-3.127 1.195 4.92 4.92 0 00-8.384 4.482C7.691 8.094 4.066 6.13 1.64 3.161a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.061a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.937 4.937 0 004.604 3.417 9.868 9.868 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.054 0 13.999-7.496 13.999-13.986 0-.209 0-.42-.015-.63a9.936 9.936 0 002.46-2.548l-.047-.02z" />
                </svg>
              </Link>
              <Link href="https://instagram.com" aria-label="Instagram" className="group">
                <svg className="w-6 h-6 fill-[#134e4a] transition duration-200 group-hover:fill-[#14b8a6] group-hover:-translate-y-0.5" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </Link>
              <Link href="https://youtube.com" aria-label="YouTube" className="group">
                <svg className="w-6 h-6 fill-[#134e4a] transition duration-200 group-hover:fill-[#14b8a6] group-hover:-translate-y-0.5" viewBox="0 0 24 24">
                  <path d="M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap w-full lg:flex-[0_0_65%] lg:justify-between">
            <div className="flex-[1_0_50%] min-w-[120px] mb-8 md:flex-1 md:mb-0">
              <h3 className={headingClass}>Belanja</h3>
              <ul className="list-none p-0 m-0 space-y-2.5">
                <li>
                  <Link href="/new-arrivals" className={linkClass}>Produk Terbaru</Link>
                </li>
                <li>
                  <Link href="/bestsellers" className={linkClass}>Produk Terlaris</Link>
                </li>
                <li>
                  <Link href="/special-offers" className={linkClass}>Penawaran Spesial</Link>
                </li>
                <li>
                  <Link href="/membership" className={linkClass}>Keanggotaan</Link>
                </li>
              </ul>
            </div>

            <div className="flex-[1_0_50%] min-w-[120px] mb-8 md:flex-1 md:mb-0">
              <h3 className={headingClass}>Bantuan</h3>
              <ul className="list-none p-0 m-0 space-y-2.5">
                <li>
                  <Link href="/faq" className={linkClass}>FAQ</Link>
                </li>
                <li>
                  <Link href="/shipping" className={linkClass}>Pengiriman & Pengembalian</Link>
                </li>
                <li>
                  <Link href="/store-policy" className={linkClass}>Kebijakan Penjual</Link>
                </li>
                <li>
                  <Link href="/payment-methods" className={linkClass}>Metode Pembayaran</Link>
                </li>
                <li>
                  <Link href="/contact" className={linkClass}>Hubungi Kami</Link>
                </li>
              </ul>
            </div>

            <div className="flex-[1_0_50%] min-w-[120px] mb-8 md:flex-1 md:mb-0">
              <h3 className={headingClass}>Tentang</h3>
              <ul className="list-none p-0 m-0 space-y-2.5">
                <li>
                  <Link href="/about" className={linkClass}>Tentang Kami</Link>
                </li>
                <li>
                  <Link href="/article" className={linkClass}>Artikel</Link>
                </li>
                <li>
                  <Link href="/press" className={linkClass}>Press & Media</Link>
                </li>
                <li>
                  <Link href="/sustainability" className={linkClass}>Keberlanjutan</Link>
                </li>
              </ul>
            </div>

            <div className="flex-[1_0_50%] min-w-[120px] mb-8 md:flex-1 md:mb-0">
              <h3 className={headingClass}>Legal</h3>
              <ul className="list-none p-0 m-0 space-y-2.5">
                <li>
                  <Link href="/terms" className={linkClass}>Syarat & Ketentuan</Link>
                </li>
                <li>
                  <Link href="/privacy" className={linkClass}>Kebijakan Privasi</Link>
                </li>
                <li>
                  <Link href="/cookies" className={linkClass}>Kebijakan Cookie</Link>
                </li>
                {session?.user &&
                  !["SELLER", "PARTNER", "ADMIN"].includes(
                    session.user.role
                  ) && (
                    <li>
                      <Link href="/register-seller" className={linkClass}>Daftar Penjual</Link>
                    </li>
                  )}
                {session?.user &&
                  !["PARTNER", "SELLER", "ADMIN"].includes(
                    session.user.role
                  ) && (
                    <li>
                      <Link href="/register-mitra" className={linkClass}>Mitra Kreatif</Link>
                    </li>
                  )}
                {session?.user?.role === "SELLER" && (
                  <li>
                    <Link href="/mystore" className={linkClass}>Dashboard Toko</Link>
                  </li>
                )}
                {session?.user?.role === "PARTNER" && (
                  <li>
                    <Link href="/mitra/dashboard" className={linkClass}>Dashboard Mitra</Link>
                  </li>
                )}
                {session?.user?.role === "ADMIN" && (
                  <li>
                    <Link href="/admin" className={linkClass}>Dashboard Admin</Link>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#134e4a] text-white p-8">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row flex-wrap items-center justify-between">
          <div className="mb-4 md:mb-0 text-center md:text-left">
            <h3 className="text-xl font-semibold mb-2">Unduh Aplikasi Kami</h3>
            <p className="text-[0.9rem] opacity-90">
              Belanja di mana saja dengan aplikasi mobile kami yang mudah digunakan
            </p>
          </div>
          <div className="flex gap-4 mt-4 md:mt-0 justify-center">
            <Link
              href="https://www.apple.com/id/app-store/"
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 py-2.5 px-4 rounded-md text-white no-underline transition-colors duration-200"
            >
              <svg className="w-[18px] h-[18px] fill-white" viewBox="0 0 24 24">
                <path d="M17.1642 12.3371C17.1327 9.51549 19.5733 8.10481 19.6881 8.036C18.2502 5.97866 16.0343 5.70266 15.2561 5.67949C13.4005 5.48983 11.6016 6.8 10.6525 6.8C9.68167 6.8 8.20184 5.7 6.61959 5.73283C4.60068 5.7644 2.74959 6.84283 1.74651 8.52866C-0.320328 11.9563 1.13867 17.0063 3.10884 19.7815C4.09659 21.1373 5.24342 22.6515 6.76684 22.6C8.24901 22.5473 8.81301 21.6815 10.6039 21.6815C12.3717 21.6815 12.9115 22.6 14.4614 22.5708C16.0488 22.5473 17.0435 21.2009 17.9947 19.8288C19.1415 18.2323 19.6069 16.6579 19.6299 16.5815C19.5907 16.5689 17.1991 15.6317 17.1642 12.3371Z" />
                <path d="M14.4002 3.9C15.1991 2.92667 15.7414 1.58667 15.605 0.225C14.458 0.271667 13.0601 0.995 12.2297 1.945C11.4947 2.77333 10.8359 4.15 10.9947 5.47333C12.2789 5.565 13.5755 4.85 14.4002 3.9Z" />
              </svg>
              <span>App Store</span>
            </Link>
            <Link
              href="https://play.google.com/store/apps"
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 py-2.5 px-4 rounded-md text-white no-underline transition-colors duration-200"
            >
              <svg className="w-[18px] h-[18px] fill-white" viewBox="0 0 24 24">
                <path d="M3.60699 2.18472C3.37688 2.41666 3.25 2.76028 3.25 3.2257V20.7743C3.25 21.2397 3.37688 21.5833 3.60699 21.8153L3.69374 21.8924L13.3726 12.2135V11.7846L3.69374 2.10764L3.60699 2.18472Z" />
                <path d="M17.2338 16.0766L13.3726 12.2154V11.7865L17.2356 7.92542L17.3414 7.98712L21.8774 10.6135C23.0958 11.3032 23.0958 12.6989 21.8774 13.3905L17.3414 16.0151L17.2338 16.0766Z" />
                <path d="M17.3414 16.0151L13.3726 12.2135L3.60699 21.8153C4.02225 22.2559 4.71084 22.3147 5.47708 21.8743L17.3414 16.0151Z" />
                <path d="M17.3414 7.98515L5.47708 2.12766C4.71084 1.68722 4.02225 1.74603 3.60699 2.18658L13.3726 11.7865L17.3414 7.98515Z" />
              </svg>
              <span>Google Play</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-[#f9f9f9] py-6 px-8 flex flex-col md:flex-row flex-wrap items-center justify-between border-t border-[#eaeaea]">
        <p className="text-[0.9rem] text-[#666] mb-4 md:mb-0 text-center md:text-left">
          &copy; {new Date().getFullYear()} Bekasin. Hak cipta dilindungi.
        </p>
        <div className="flex gap-3 mt-4 md:mt-0 justify-center">
          <span className="w-10 h-6 rounded bg-[#1a1f71]"></span>
          <span className="w-10 h-6 rounded bg-[#eb001b]"></span>
          <span className="w-10 h-6 rounded bg-[#006fcf]"></span>
          <span className="w-10 h-6 rounded bg-[#003087]"></span>
          <span className="w-10 h-6 rounded bg-black"></span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
