"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiSearch, FiX, FiTag, FiPackage } from "react-icons/fi";
import { startNavigationProgress } from "@/app/components/NavigationProgress";

interface SearchSuggestion {
  text: string;
  type: "product" | "category";
  query: string;
}

interface SearchBarProps {
  initialQuery?: string;
  className?: string;
  placeholder?: string;
  onSearchSubmit?: (query: string) => void;
}

const suggestionCache = new Map<string, SearchSuggestion[]>();

const SearchBar: React.FC<SearchBarProps> = ({
  initialQuery = "",
  className = "",
  placeholder = "Cari di Bekasin...",
  onSearchSubmit,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [focused, setFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const cancelPending = useCallback(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const queryFromUrl = searchParams?.get("q") ?? "";
    setSearchQuery(queryFromUrl);
  }, [searchParams]);

  // Function untuk mengambil saran pencarian dari API,
  // dengan memeriksa panjang query dan mengatur state loading
  // serta suggestions
  const fetchSuggestions = useCallback(async (query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    const cached = suggestionCache.get(cacheKey);
    if (cached) {
      setSuggestions(cached);
      setShowSuggestions(true);
      setLoading(false);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setShowSuggestions(true);
    try {
      const response = await fetch(
        `/api/search/suggestions?q=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal }
      );
      const data = await response.json();

      if (response.ok) {
        const next: SearchSuggestion[] = data.suggestions || [];
        suggestionCache.set(cacheKey, next);
        setSuggestions(next);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return;
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Function untuk menangani perubahan input pencarian dengan debouncing
  const handleQueryChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      cancelPending();

      if (value === "" && pathname === "/search" && searchParams?.has("q")) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("q");
        const qs = params.toString();
        router.replace(qs ? `/search?${qs}` : "/search");
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      if (!focused || value.trim().length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      debounceTimeoutRef.current = setTimeout(() => {
        fetchSuggestions(value);
      }, 120);
    },
    [cancelPending, fetchSuggestions, focused, pathname, router, searchParams]
  );

  const submitSearch = (rawQuery: string) => {
    const trimmedQuery = rawQuery.trim();
    cancelPending();
    setShowSuggestions(false);

    if (onSearchSubmit) {
      if (trimmedQuery) onSearchSubmit(trimmedQuery);
      return;
    }

    const params = new URLSearchParams(searchParams?.toString() ?? "");
    if (trimmedQuery) {
      params.set("q", trimmedQuery);
    } else {
      params.delete("q");
    }
    const qs = params.toString();
    const targetUrl = qs ? `/search?${qs}` : "/search";
    startNavigationProgress();
    router.push(targetUrl);
  };

  // Tangani submit pencarian
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch(searchQuery);
  };

  // Tangani klik saran
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setSearchQuery(suggestion.query);
    submitSearch(suggestion.query);
  };

  const clearSearch = () => {
    cancelPending();
    setSearchQuery("");
    setSuggestions([]);
    setShowSuggestions(false);

    // Sinkronkan URL saat berada di /search agar keyword lama tidak muncul kembali
    if (pathname === "/search" && searchParams?.has("q")) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("q");
      const qs = params.toString();
      router.replace(qs ? `/search?${qs}` : "/search");
    }
    searchInputRef.current?.focus();
  };

  const handleFocus = () => {
    setFocused(true);
    if (searchQuery.trim().length >= 2) {
      fetchSuggestions(searchQuery);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    setShowSuggestions(false);
  };

  useEffect(() => cancelPending, [cancelPending]);

  return (
    <div className={`relative w-full max-w-[720px] px-3 sm:px-0 mt-1 ${className}`}>
      <form onSubmit={handleSearch} className="relative">
        <div className="relative flex items-center w-full">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
            <FiSearch size={18} />
          </div>

          <input
            ref={searchInputRef}
            id="search-input"
            type="text"
            autoComplete="off"
            placeholder={placeholder}
            value={searchQuery}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="w-full py-2 px-4 pl-11 pr-20 bg-gray-50 border border-gray-300 rounded-full text-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:border-teal-600 focus:bg-white transition-colors"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute inset-y-0 right-14 flex items-center pr-2 text-gray-400 hover:text-gray-600"
              aria-label="Clear search"
            >
              <FiX size={18} />
            </button>
          )}

          <button
            type="submit"
            className="absolute right-3 flex justify-center bg-teal-600 items-center text-white rounded-full w-7 h-7 hover:bg-teal-700 transition-colors"
            aria-label="Cari"
          >
            <FiSearch size={16} />
          </button>
        </div>
      </form>

      {/* Dropdown saran dinamis */}
      {showSuggestions && (suggestions.length > 0 || loading) && (
        <div className="absolute mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-2">
          {loading && (
            <div className="px-4 py-2 text-sm text-gray-500 flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-600 mr-2"></div>
              Mencari saran...
            </div>
          )}

          {!loading && suggestions.length > 0 && (
            <>
              <div className="px-3 py-2 text-xs text-gray-500 font-medium border-b border-gray-100">
                Saran Pencarian
              </div>
              {suggestions.map((suggestion, idx) => (
                <button
                  type="button"
                  key={`${suggestion.type}-${idx}`}
                  className="px-4 py-2 w-full text-left text-sm hover:bg-gray-50 flex items-center transition-colors group"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <div className="flex items-center flex-1">
                    {suggestion.type === "product" ? (
                      <FiPackage
                        size={14}
                        className="mr-3 text-gray-400 group-hover:text-teal-600"
                      />
                    ) : (
                      <FiTag
                        size={14}
                        className="mr-3 text-gray-400 group-hover:text-teal-600"
                      />
                    )}
                    <span className="group-hover:text-teal-600 transition-colors">
                      {suggestion.text}
                    </span>
                  </div>
                  {suggestion.type === "category" && (
                    <span className="text-xs text-gray-400 ml-2">Kategori</span>
                  )}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
