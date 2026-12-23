import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rateLimit";

const subscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid.")
    .max(150, "Email terlalu panjang."),
});

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, {
    limit: 10,
    windowMs: 60_000,
    prefix: "newsletter",
  });
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Email tidak valid." },
        { status: 400 }
      );
    }

    const { email } = parsed.data;
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          alreadySubscribed: true,
          message: "Email Anda sudah terdaftar di newsletter Bekasin.",
        },
        { status: 200 }
      );
    }

    await prisma.newsletterSubscriber.create({ data: { email } });

    return NextResponse.json(
      {
        message:
          "Berhasil berlangganan! Kami akan mengirimkan artikel & promo terbaru.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Newsletter subscribe error:", error);
    return NextResponse.json(
      { error: "Gagal memproses langganan. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
