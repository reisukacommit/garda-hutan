import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  sanitizeAllocationInput,
  verifyAdminKey,
  listAllocations,
  upsertAllocation,
} from "@/lib/admin-store";
import { TREE_SPECIES_CATALOG } from "@/data/mockData";

export const dynamic = "force-dynamic";

const VALID_SPECIES_NAMES = new Set(
  TREE_SPECIES_CATALOG.map((sp) => sp && sp.name).filter(Boolean)
);

export async function GET() {
  const reqHeaders = await headers();
  const adminKey = reqHeaders.get("x-admin-key") || "";

  if (!verifyAdminKey(adminKey)) {
    return NextResponse.json({ error: "Kunci admin tidak valid." }, { status: 401 });
  }

  return NextResponse.json({ allocations: await listAllocations() });
}

export async function POST(req) {
  const reqHeaders = await headers();
  const adminKey = reqHeaders.get("x-admin-key") || "";

  if (!verifyAdminKey(adminKey)) {
    return NextResponse.json({ error: "Kunci admin tidak valid." }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const clean = sanitizeAllocationInput({
    province: body?.province,
    allocation: body?.allocation,
    species: body?.species,
    note: body?.note,
  });

  if (!clean.province) {
    return NextResponse.json(
      { error: "Nama provinsi wajib diisi." },
      { status: 400 }
    );
  }

  if (clean.allocation === "konsumsi") {
    if (clean.note.length < 2) {
      return NextResponse.json(
        { error: "Catatan alokasi konsumsi relawan wajib diisi." },
        { status: 400 }
      );
    }
  } else if (!VALID_SPECIES_NAMES.has(clean.species)) {
    return NextResponse.json(
      { error: "Jenis bibit tidak dikenal. Pilih dari katalog bibit endemik." },
      { status: 400 }
    );
  }

  const record = await upsertAllocation(clean);
  if (!record) {
    return NextResponse.json(
      { error: "Gagal menyimpan alokasi bibit." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    allocation: record,
    allocations: await listAllocations(),
  });
}
