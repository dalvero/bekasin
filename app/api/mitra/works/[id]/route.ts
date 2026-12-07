/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

interface Params {
  params: {
    id: string;
  };
}

async function uploadImages(formData: FormData) {
  const images = formData.getAll("images");
  const uploadedUrls: string[] = [];

  for (const image of images) {
    if (image instanceof File) {
      uploadedUrls.push(`/uploads/${image.name}`);
    }
  }

  return uploadedUrls;
}

async function verifyWorkOwnership(workId: string, userId: string) {
  const work = await prisma.partnerWork.findFirst({
    where: {
      id: workId,
      partner: {
        userId,
      },
    },
  } satisfies Prisma.PartnerWorkFindFirstArgs);

  return work !== null;
}

export async function GET(request: Request, { params }: Params) {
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

    const work = await prisma.partnerWork.findFirst({
      where: {
        id: params.id,
        partnerId: partner.id,
      },
    });

    if (!work) {
      return NextResponse.json(
        { error: "Work not found" },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({ work });
  } catch (error) {
    console.error("Error in GET /api/mitra/works/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      {
        status: 500,
      }
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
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

    const existingWork = await prisma.partnerWork.findFirst({
      where: {
        id: params.id,
        partnerId: partner.id,
      },
    });

    if (!existingWork) {
      return NextResponse.json(
        { error: "Work not found" },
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

    const work = await prisma.partnerWork.update({
      where: {
        id: params.id,
      },
      data: {
        title,
        description,
        category,
        tags,
        images,
      },
    });

    return NextResponse.json({ work });
  } catch (error) {
    console.error("Error in PUT /api/mitra/works/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(request: Request, { params }: Params) {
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

    const existingWork = await prisma.partnerWork.findFirst({
      where: {
        id: params.id,
        partnerId: partner.id,
      },
    });

    if (!existingWork) {
      return NextResponse.json(
        { error: "Work not found" },
        {
          status: 404,
        }
      );
    }

    await prisma.partnerWork.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.json(
      { message: "Work deleted successfully" },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error in DELETE /api/mitra/works/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      {
        status: 500,
      }
    );
  }
}
