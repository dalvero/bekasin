import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        {
          status: 401,
        }
      );
    }

    const partner = await prisma.partner.findFirst({
      where: {
        userId: session.user.id,
      },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Partner not found" },
        {
          status: 404,
        }
      );
    }

    const works = await prisma.partnerWork.findMany({
      where: {
        partnerId: partner.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ works });
  } catch (error) {
    console.error("Error in GET /api/mitra/works:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      {
        status: 500,
      }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        {
          status: 401,
        }
      );
    }

    const partner = await prisma.partner.findFirst({
      where: {
        userId: session.user.id,
      },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Partner not found" },
        {
          status: 404,
        }
      );
    }

    const body = await request.json();
    const { title, description, category, tags, images } = body;

    if (!title || !description || !category || !images || images.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields" },
        {
          status: 400,
        }
      );
    }

    const work = await prisma.partnerWork.create({
      data: {
        title,
        description,
        category,
        tags,
        images,
        partnerId: partner.id,
      },
    });

    return NextResponse.json({ work }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/mitra/works:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      {
        status: 500,
      }
    );
  }
}
