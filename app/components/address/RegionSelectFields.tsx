"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { FiChevronDown, FiSearch, FiCheck } from "react-icons/fi";

interface RegionOption {
  id: string;
  name: string;
}

interface RegionValues {
  province: string;
  city: string;
  postalCode: string;
}

interface RegionSelectFieldsProps {
  province?: string;
  city?: string;
  postalCode?: string;
  defaultProvince?: string;
  defaultCity?: string;
  defaultPostalCode?: string;
  onChange?: (next: RegionValues) => void;
  idPrefix?: string;
  compact?: boolean;
  required?: boolean;
  showRequiredMark?: boolean;
}

// Cache ringan di memori browser agar buka-tutup form tidak fetch berulang
const regionCache = new Map<string, RegionOption[]>();

async function fetchRegionList(query: string): Promise<RegionOption[]> {
  const cached = regionCache.get(query);
  if (cached) return cached;

  const res = await fetch(`/api/regions?${query}`);
  if (!res.ok) throw new Error("Gagal memuat data wilayah");
  const data = await res.json();
  const items: RegionOption[] = Array.isArray(data.items) ? data.items : [];
  if (items.length > 0) {
    regionCache.set(query, items);
  }
  return items;
}

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^(kota|kabupaten|kab\.?|provinsi|prov\.?)\s+/i, "");
}

function findMatchingOption(
  options: RegionOption[],
  value: string
): RegionOption | undefined {
  const target = value.trim().toLowerCase();
  if (!target) return undefined;

  const exact = options.find((opt) => opt.name.toLowerCase() === target);
  if (exact) return exact;

  const normTarget = normalizeName(value);
  return options.find(
    (opt) =>
      normalizeName(opt.name) === normTarget ||
      opt.name.toLowerCase().includes(normTarget) ||
      normTarget.includes(normalizeName(opt.name))
  );
}

interface SearchableDropdownProps {
  id: string;
  name: string;
  label: string;
  value: string;
  options: RegionOption[];
  placeholder: string;
  searchPlaceholder: string;
  disabled?: boolean;
  required?: boolean;
  showRequiredMark?: boolean;
  compact?: boolean;
  onSelect: (val: string) => void;
}

function SearchableDropdown({
  id,
  name,
  label,
  value,
  options,
  placeholder,
  searchPlaceholder,
  disabled = false,
  required = true,
  showRequiredMark = false,
  compact = false,
  onSelect,
}: SearchableDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const searchable = options.length > 3;

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchable) {
      inputRef.current?.focus();
    }
  }, [isOpen, searchable]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.name.toLowerCase().includes(q));
  }, [options, query]);

  const handleOpen = () => {
    if (disabled) return;
    setIsOpen(true);
    setQuery("");
  };

  const handleChoose = (optName: string) => {
    onSelect(optName);
    setIsOpen(false);
    setQuery("");
  };

  const labelClass = compact
    ? "block text-xs font-medium text-gray-700 mb-1"
    : "block font-medium text-gray-700 mb-1 text-sm";

  const boxClass = compact
    ? "w-full border rounded-md text-sm px-2.5 py-1.5 bg-white transition-colors"
    : "w-full border rounded-lg text-sm px-3.5 py-2.5 bg-white transition-colors";

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className={labelClass}>
        {label} {showRequiredMark && <span className="text-red-500">*</span>}
      </label>

      {/* Input tersembunyi untuk FormData & validasi required native */}
      <input
        type="text"
        name={name}
        value={value}
        required={required}
        onChange={() => {}}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />

      {isOpen && searchable ? (
        <div
          className={`${boxClass} border-teal-600 flex items-center gap-2`}
        >
          <FiSearch className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
          <input
            ref={inputRef}
            id={id}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setIsOpen(false);
                setQuery("");
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (filteredOptions.length > 0) {
                  handleChoose(filteredOptions[0].name);
                }
              }
            }}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-gray-900 placeholder:text-gray-400 focus:outline-none text-sm"
          />
          <FiChevronDown className="w-4 h-4 text-gray-400 rotate-180 flex-shrink-0" />
        </div>
      ) : (
        <button
          id={id}
          type="button"
          disabled={disabled}
          onClick={() => (isOpen ? setIsOpen(false) : handleOpen())}
          className={`${boxClass} ${
            isOpen ? "border-teal-600" : "border-gray-300"
          } flex items-center justify-between gap-2 text-left disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed`}
        >
          <span
            className={`truncate ${
              value ? "text-gray-900" : "text-gray-400"
            }`}
          >
            {value || placeholder}
          </span>
          <FiChevronDown
            className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      )}

      {/* Dropdown selalu membuka ke bawah */}
      {isOpen && !disabled && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-lg max-h-52 overflow-y-auto py-1"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-xs text-gray-500 text-center">
              Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;
            </li>
          ) : (
            filteredOptions.map((opt) => {
              const active = opt.name === value;
              return (
                <li key={opt.id} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => handleChoose(opt.name)}
                    className={`w-full text-left px-3 py-1.5 text-sm flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? "bg-teal-50 text-teal-700 font-medium"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="truncate">{opt.name}</span>
                    {active && (
                      <FiCheck className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

export default function RegionSelectFields({
  province,
  city,
  postalCode,
  defaultProvince = "",
  defaultCity = "",
  defaultPostalCode = "",
  onChange,
  idPrefix = "region",
  compact = false,
  required = true,
  showRequiredMark = false,
}: RegionSelectFieldsProps) {
  const isControlled = onChange !== undefined;

  const [internal, setInternal] = useState<RegionValues>({
    province: defaultProvince,
    city: defaultCity,
    postalCode: defaultPostalCode,
  });

  useEffect(() => {
    if (!isControlled) {
      setInternal({
        province: defaultProvince,
        city: defaultCity,
        postalCode: defaultPostalCode,
      });
    }
  }, [isControlled, defaultProvince, defaultCity, defaultPostalCode]);

  const currentProvince = isControlled ? province ?? "" : internal.province;
  const currentCity = isControlled ? city ?? "" : internal.city;
  const currentPostalCode = isControlled
    ? postalCode ?? ""
    : internal.postalCode;

  const [provinces, setProvinces] = useState<RegionOption[]>([]);
  const [cities, setCities] = useState<RegionOption[]>([]);
  const [postalCodes, setPostalCodes] = useState<RegionOption[]>([]);

  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingPostalCodes, setLoadingPostalCodes] = useState(false);
  const [apiFailed, setApiFailed] = useState(false);

  const emitChange = (next: RegionValues) => {
    if (isControlled) {
      onChange(next);
    } else {
      setInternal(next);
    }
  };

  // 1. Muat daftar Provinsi Indonesia
  useEffect(() => {
    let cancelled = false;
    setLoadingProvinces(true);
    fetchRegionList("type=provinces")
      .then((items) => {
        if (!cancelled) {
          setProvinces(items);
          setApiFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) setApiFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoadingProvinces(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const matchedProvince = useMemo(
    () => findMatchingOption(provinces, currentProvince),
    [provinces, currentProvince]
  );

  // 2. Muat daftar Kota/Kabupaten sesuai Provinsi terpilih
  useEffect(() => {
    if (!matchedProvince) {
      setCities([]);
      return;
    }
    let cancelled = false;
    setLoadingCities(true);
    fetchRegionList(`type=cities&provinceId=${matchedProvince.id}`)
      .then((items) => {
        if (!cancelled) setCities(items);
      })
      .catch(() => {
        if (!cancelled) setCities([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCities(false);
      });
    return () => {
      cancelled = true;
    };
  }, [matchedProvince]);

  const matchedCity = useMemo(
    () => findMatchingOption(cities, currentCity),
    [cities, currentCity]
  );

  // 3. Muat daftar Kode Pos sesuai Kota/Kabupaten terpilih
  useEffect(() => {
    if (!matchedCity) {
      setPostalCodes([]);
      return;
    }
    let cancelled = false;
    setLoadingPostalCodes(true);
    fetchRegionList(`type=postalCodes&cityId=${matchedCity.id}`)
      .then((items) => {
        if (!cancelled) setPostalCodes(items);
      })
      .catch(() => {
        if (!cancelled) setPostalCodes([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingPostalCodes(false);
      });
    return () => {
      cancelled = true;
    };
  }, [matchedCity]);

  const selectProvinceValue = matchedProvince?.name ?? currentProvince;
  const selectCityValue = matchedCity?.name ?? currentCity;

  const labelClass = compact
    ? "block text-xs font-medium text-gray-700 mb-1"
    : "block font-medium text-gray-700 mb-1 text-sm";

  const fieldClass = compact
    ? "w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-600 text-sm px-2.5 py-1.5 bg-white disabled:bg-gray-100 disabled:text-gray-400"
    : "w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-600 transition-colors bg-white disabled:bg-gray-100 disabled:text-gray-400";

  const gridClass = compact
    ? "grid grid-cols-1 sm:grid-cols-3 gap-2.5"
    : "grid grid-cols-1 sm:grid-cols-3 gap-4";

  // Fallback otomatis ke input teks jika layanan wilayah eksternal sedang down
  if (apiFailed) {
    return (
      <div className={gridClass}>
        <div>
          <label htmlFor={`${idPrefix}-province`} className={labelClass}>
            Provinsi {showRequiredMark && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            name="province"
            id={`${idPrefix}-province`}
            required={required}
            value={currentProvince}
            onChange={(e) =>
              emitChange({
                province: e.target.value,
                city: currentCity,
                postalCode: currentPostalCode,
              })
            }
            placeholder="Nama provinsi"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-city`} className={labelClass}>
            Kota/Kabupaten{" "}
            {showRequiredMark && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            name="city"
            id={`${idPrefix}-city`}
            required={required}
            value={currentCity}
            onChange={(e) =>
              emitChange({
                province: currentProvince,
                city: e.target.value,
                postalCode: currentPostalCode,
              })
            }
            placeholder="Nama kota/kabupaten"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-postalCode`} className={labelClass}>
            Kode Pos {showRequiredMark && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            name="postalCode"
            id={`${idPrefix}-postalCode`}
            required={required}
            value={currentPostalCode}
            onChange={(e) =>
              emitChange({
                province: currentProvince,
                city: currentCity,
                postalCode: e.target.value,
              })
            }
            placeholder="Contoh: 65142"
            className={fieldClass}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {/* 1. Provinsi */}
      <SearchableDropdown
        id={`${idPrefix}-province`}
        name="province"
        label="Provinsi"
        value={selectProvinceValue}
        options={provinces}
        placeholder={loadingProvinces ? "Memuat provinsi..." : "Pilih Provinsi"}
        searchPlaceholder="Cari provinsi..."
        disabled={loadingProvinces && provinces.length === 0}
        required={required}
        showRequiredMark={showRequiredMark}
        compact={compact}
        onSelect={(val) =>
          emitChange({
            province: val,
            city: "",
            postalCode: "",
          })
        }
      />

      {/* 2. Kota / Kabupaten */}
      <SearchableDropdown
        id={`${idPrefix}-city`}
        name="city"
        label="Kota/Kabupaten"
        value={selectCityValue}
        options={cities}
        placeholder={
          !currentProvince
            ? "Pilih provinsi dulu"
            : loadingCities
              ? "Memuat kota/kab..."
              : "Pilih Kota/Kabupaten"
        }
        searchPlaceholder="Cari kota/kabupaten..."
        disabled={!currentProvince || (loadingCities && cities.length === 0)}
        required={required}
        showRequiredMark={showRequiredMark}
        compact={compact}
        onSelect={(val) =>
          emitChange({
            province: selectProvinceValue,
            city: val,
            postalCode: "",
          })
        }
      />

      {/* 3. Kode Pos */}
      {matchedCity && !loadingPostalCodes && postalCodes.length === 0 ? (
        <div>
          <label htmlFor={`${idPrefix}-postalCode`} className={labelClass}>
            Kode Pos {showRequiredMark && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            name="postalCode"
            id={`${idPrefix}-postalCode`}
            required={required}
            value={currentPostalCode}
            onChange={(e) =>
              emitChange({
                province: selectProvinceValue,
                city: selectCityValue,
                postalCode: e.target.value,
              })
            }
            placeholder="Ketik kode pos"
            className={fieldClass}
          />
        </div>
      ) : (
        <SearchableDropdown
          id={`${idPrefix}-postalCode`}
          name="postalCode"
          label="Kode Pos"
          value={currentPostalCode}
          options={postalCodes}
          placeholder={
            !currentCity
              ? "Pilih kota dulu"
              : loadingPostalCodes
                ? "Memuat kode pos..."
                : "Pilih Kode Pos"
          }
          searchPlaceholder="Cari kode pos..."
          disabled={
            !currentCity || (loadingPostalCodes && postalCodes.length === 0)
          }
          required={required}
          showRequiredMark={showRequiredMark}
          compact={compact}
          onSelect={(val) =>
            emitChange({
              province: selectProvinceValue,
              city: selectCityValue,
              postalCode: val,
            })
          }
        />
      )}
    </div>
  );
}
