import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_BASE = "https://alamat.thecloudalert.com/api";

interface UpstreamItem {
  id: string;
  text: string;
}

interface UpstreamResponse {
  status?: number;
  result?: UpstreamItem[];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const provinceId = searchParams.get("provinceId");
  const cityId = searchParams.get("cityId");

  let upstreamUrl = "";
  if (type === "provinces") {
    upstreamUrl = `${UPSTREAM_BASE}/provinsi/get/`;
  } else if (type === "cities") {
    if (!provinceId || !/^\d+$/.test(provinceId)) {
      return NextResponse.json(
        { error: "Parameter provinceId tidak valid.", items: [] },
        { status: 400 }
      );
    }
    upstreamUrl = `${UPSTREAM_BASE}/kabkota/get/?d_provinsi_id=${provinceId}`;
  } else if (type === "postalCodes") {
    if (!cityId || !/^\d+$/.test(cityId)) {
      return NextResponse.json(
        { error: "Parameter cityId tidak valid.", items: [] },
        { status: 400 }
      );
    }
    upstreamUrl = `${UPSTREAM_BASE}/kodepos/get/?d_kabkota_id=${cityId}&d_kecamatan_id=`;
  } else {
    return NextResponse.json(
      { error: "Parameter type harus provinces, cities, atau postalCodes.", items: [] },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(upstreamUrl, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      throw new Error(`Upstream status ${res.status}`);
    }

    const data = (await res.json()) as UpstreamResponse;
    const rawItems = Array.isArray(data.result) ? data.result : [];

    // Deduplikasi berdasarkan nama (terutama untuk kode pos)
    const seen = new Set<string>();
    const items: { id: string; name: string }[] = [];
    for (const item of rawItems) {
      const name = String(item.text || "").trim();
      if (!name || seen.has(name)) continue;
      seen.add(name);
      items.push({ id: String(item.id), name });
    }

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Error fetching Indonesian regions:", error);
    return NextResponse.json(
      { error: "Gagal memuat data wilayah Indonesia.", items: [] },
      { status: 502 }
    );
  }
}
