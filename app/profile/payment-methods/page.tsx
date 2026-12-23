// app/profile/payment-methods/page.tsx
import {
  FiCreditCard,
  FiSmartphone,
  FiDollarSign,
  FiShield,
} from "react-icons/fi";

const AVAILABLE_METHODS = [
  {
    icon: FiSmartphone,
    title: "QRIS & E-Wallet",
    desc: "Mendukung QRIS, GoPay, DANA, dan ShopeePay (diproses aman lewat Midtrans).",
  },
  {
    icon: FiCreditCard,
    title: "Transfer Bank / Virtual Account",
    desc: "BCA, BRI, BNI, Mandiri, Permata, SeaBank, CIMB, dan BSI.",
  },
  {
    icon: FiDollarSign,
    title: "Bayar di Tempat (COD)",
    desc: "Bayar tunai langsung saat pesanan tiba di alamat Anda.",
  },
];

export default function PaymentMethodsPage() {
  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-gray-100">
        <h1 className="text-lg font-bold text-gray-800 flex items-center">
          <FiCreditCard className="mr-2 text-teal-600 w-4 h-4" />
          Metode Pembayaran
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Metode pembayaran yang aktif dan dapat dipilih saat checkout.
        </p>
      </div>

      <div className="bg-teal-50/60 border border-teal-200 p-3.5 rounded-lg flex items-start gap-2.5">
        <FiShield
          className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0"
          aria-hidden="true"
        />
        <p className="text-xs text-teal-900 leading-relaxed">
          Demi keamanan, Bekasin tidak menyimpan nomor kartu Anda. Pemilihan dan
          pembayaran dilakukan langsung melalui halaman checkout.
        </p>
      </div>

      <div className="space-y-2.5">
        {AVAILABLE_METHODS.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-white p-4 rounded-lg border border-gray-200 flex items-start gap-3"
          >
            <div className="p-2 bg-teal-50 text-teal-600 rounded-lg shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
