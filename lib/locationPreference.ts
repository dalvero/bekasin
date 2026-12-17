export interface SelectedLocationPref {
  addressId?: string;
  label: string;
  addressLine?: string;
  city?: string;
  province?: string;
  postalCode?: string;
}

export const LOCATION_CHANGED_EVENT = "bekasin:location-changed";

function getStorageKey(userId?: string): string {
  return `bekasin:selectedLocation:${userId || "guest"}`;
}

export function readSelectedLocation(
  userId?: string
): SelectedLocationPref | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SelectedLocationPref;
    if (!parsed || typeof parsed.label !== "string" || !parsed.label.trim()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveSelectedLocation(
  userId: string | undefined,
  pref: SelectedLocationPref | null
): void {
  if (typeof window === "undefined") return;
  try {
    const key = getStorageKey(userId);
    if (!pref) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(pref));
    }
    window.dispatchEvent(
      new CustomEvent(LOCATION_CHANGED_EVENT, { detail: pref })
    );
  } catch {
    // Abaikan jika storage tidak tersedia (private mode / quota)
  }
}
