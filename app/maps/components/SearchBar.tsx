import React, { useState } from "react";
import { FiSearch, FiMapPin, FiPackage } from "react-icons/fi";

interface SearchBarProps {
  onSearch: (query: string, searchType: "location" | "product") => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [query, setQuery] = useState("");
  const [searchMode, setSearchMode] = useState<"location" | "product">(
    "location"
  );

  const searchModes: { type: "location" | "product"; label: string }[] = [
    { type: "location", label: "Lokasi" },
    { type: "product", label: "Produk" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("SearchBar submitting:", { query, searchMode });
    onSearch(query, searchMode);
  };

  const getPlaceholder = () => {
    return searchMode === "location"
      ? "Cari toko, mitra, atau wilayah di Malang..."
      : "Cari produk yang tersedia...";
  };

  const getIcon = () => {
    return searchMode === "location" ? (
      <FiMapPin className="h-5 w-5" />
    ) : (
      <FiPackage className="h-5 w-5" />
    );
  };

  return (
    <form
      id="fitur-pencarian"
      onSubmit={handleSubmit}
      className="relative w-full"
    >
      <div className="flex h-9">
        {/* Toggle mode pencarian */}
        <div className="flex bg-gray-100 rounded-l-lg border border-r-0 border-gray-300">
          {searchModes.map((mode) => (
            <button
              key={mode.type}
              type="button"
              onClick={() => {
                setSearchMode(mode.type);
              }}
              className={`cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-200 first:rounded-l-lg ${
                searchMode === mode.type
                  ? "bg-gradient-to-tl from-brand-dark to-brand text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-200"
              }`}
            >
              <div className="flex items-center space-x-1">
                {mode.type === "location" ? (
                  <FiMapPin className="h-3.5 w-3.5" />
                ) : (
                  <FiPackage className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{mode.label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Input pencarian */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
            <FiSearch className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={getPlaceholder()}
            className="block w-full h-full text-xs sm:text-sm pl-8 pr-3 border border-gray-300 border-l-0 leading-5 bg-white placeholder-gray-500 focus:outline-none focus:border-teal-600"
          />
        </div>

        {/* Tombol pencarian */}
        <button
          type="submit"
          className="cursor-pointer px-3.5 bg-gradient-to-tl from-brand-dark to-brand hover:from-brand-hover hover:to-brand-hover-light text-white rounded-r-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-1 transition-colors flex items-center justify-center"
        >
          {getIcon()}
        </button>
      </div>
    </form>
  );
};
