/* eslint-disable @typescript-eslint/no-unused-vars */
// app/kecamatan/[id]/loading.tsx
import {
  FiLoader,
  FiMapPin,
  FiFileText,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";

export default function KecamatanLoading() {
  return (
    <div className="min-h-screen w-350 bg-gray-100 animate-pulse">
      <header className="relative bg-slate-300  py-34">
        <div className="absolute inset-0 bg-black rounded-b-lg bg-opacity-20"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-400"></div>
          <div className="h-10 w-3/4 sm:w-1/2 mx-auto bg-slate-400 rounded-md"></div>
          <div className="h-6 w-1/2 sm:w-1/3 mx-auto mt-2 bg-slate-400 rounded-md"></div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section className="mb-8 p-6 bg-white rounded-xl shadow-lg">
          <div className="h-8 w-1/3 bg-slate-300 rounded mb-6"></div>
          <div className="h-20 w-full bg-slate-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-slate-200 p-4 rounded-lg shadow h-24"
              ></div>
            ))}
          </div>
        </section>
        <section className="mb-8">
          <div className="h-8 w-2/5 bg-slate-300 rounded mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-4 rounded-lg shadow h-32">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-slate-300"></div>
                  <div className="h-5 w-3/4 bg-slate-300 rounded"></div>
                </div>
                <div className="h-3 w-full bg-slate-200 rounded mt-2"></div>
                <div className="h-3 w-5/6 bg-slate-200 rounded mt-1"></div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="h-8 w-2/5 bg-slate-300 rounded mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-4 rounded-lg shadow h-32">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 rounded-md bg-slate-300"></div>
                  <div className="h-5 w-3/4 bg-slate-300 rounded"></div>
                </div>
                <div className="h-3 w-full bg-slate-200 rounded mt-2"></div>
                <div className="h-3 w-5/6 bg-slate-200 rounded mt-1"></div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
