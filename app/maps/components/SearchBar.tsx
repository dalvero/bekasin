/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from "react";
import { FiSearch, FiMapPin, FiPackage } from "react-icons/fi";
import { SearchMode } from "@/app/maps/types/map.types";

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
      className="relative w-full lg:w-[68vw]"
    >
      <div className="flex">
        {/* Search Mode Toggle */}
        <div className="flex bg-gray-100 rounded-l-[12px] border border-r-0 border-gray-400">
          {searchModes.map((mode) => (
            <button
              key={mode.type}
              type="button"
              onClick={() => {
                console.log("Switching to search mode:", mode.type);
                setSearchMode(mode.type);
              }}
              className={`px-3 py-2 text-sm font-medium transition-colors duration-200 first:rounded-l-[12px] ${
                searchMode === mode.type
                  ? "bg-gradient-to-tl from-[#096B68] to-[#129990] text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-200"
              }`}
            >
              <div className="flex items-center space-x-1">
                {mode.type === "location" ? (
                  <FiMapPin className="h-4 w-4" />
                ) : (
                  <FiPackage className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">{mode.label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={getPlaceholder()}
            className="block w-full text-[12px] sm:text-[14px] pl-10 pr-3 py-2 border border-gray-400 border-l-0 leading-5 bg-white placeholder-gray-500 focus:outline-none  focus:ring-teal-600 focus:border-teal-600"
          />
        </div>

        {/* Search Button */}
        <button
          type="submit"
          className="px-4 py-2 bg-gradient-to-tl from-[#096B68] to-[#129990] text-white rounded-r-[12px] hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
        >
          {getIcon()}
        </button>
      </div>
    </form>
  );
};
