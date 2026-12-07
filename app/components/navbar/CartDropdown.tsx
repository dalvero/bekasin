"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShoppingCart, faTrash } from "@fortawesome/free-solid-svg-icons";
import { useCartStore } from "@/app/store/cartStore";

interface CartDropdownProps {
  isLoggedIn: boolean;
  onCartClick: () => void;
  onStartShopping: () => void;
}

export default function CartDropdown({
  isLoggedIn,
  onCartClick,
  onStartShopping,
}: CartDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const itemCount = useCartStore((state) => state.itemCount);
  const isHydrated = useCartStore((state) => state.isHydrated);
  const removeFromCart = useCartStore((state) => state.removeFromCart);

  const cartPreviewItems = items.slice(0, 3);
  const isEmpty = !isLoggedIn || items.length === 0;

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={onCartClick}
        className="relative text-gray-600 hover:text-teal-600 p-2 cursor-pointer"
        aria-label="Keranjang Belanja"
      >
        <FontAwesomeIcon icon={faShoppingCart} className="w-5 h-5" />
        {isHydrated && itemCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {itemCount > 9 ? "9+" : itemCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full pt-2 w-96 z-50"
          >
            <div className="bg-white rounded-lg shadow-xl ring-1 ring-gray-200 p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Keranjang Belanja
              </h3>

              {isEmpty ? (
                <div className="text-center py-8">
                  <Image
                    src="/images/keranjang.svg"
                    alt="Keranjang Kosong"
                    width={120}
                    height={120}
                    className="mx-auto mb-4 opacity-50"
                  />
                  <p className="text-gray-600 mb-2">
                    {!isLoggedIn
                      ? "Yah keranjangmu kosong nih"
                      : "Keranjangmu masih kosong"}
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Yuk mulai belanja!
                  </p>
                  <button
                    type="button"
                    onClick={onStartShopping}
                    className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 transition"
                  >
                    Mulai Belanja
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {cartPreviewItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded"
                      >
                        <Image
                          src={item.image || "/images/placeholder-product.svg"}
                          alt={item.title}
                          width={60}
                          height={60}
                          className="rounded object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {item.title}
                          </p>
                          <p className="text-sm text-gray-600">
                            {item.quantity} x Rp{" "}
                            {item.price.toLocaleString("id-ID")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-400 hover:text-red-500"
                          aria-label={`Hapus ${item.title}`}
                        >
                          <FontAwesomeIcon
                            icon={faTrash}
                            className="w-3.5 h-3.5"
                          />
                        </button>
                      </div>
                    ))}
                  </div>

                  {items.length > 3 && (
                    <p className="text-sm text-gray-500 text-center mt-2">
                      +{items.length - 3} item lainnya
                    </p>
                  )}

                  <div className="mt-4 pt-3 border-t">
                    <Link
                      href="/cart"
                      onClick={() => setIsOpen(false)}
                      className="block w-full bg-teal-600 text-white text-center px-4 py-2 rounded-lg hover:bg-teal-700 transition"
                    >
                      Lihat Selengkapnya
                    </Link>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
