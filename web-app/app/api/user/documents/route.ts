import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "User ID diperlukan" }, { status: 400 });
  }

  try {
    // Hanya ambil dokumen yang uploaderId-nya cocok dengan milik user yang sedang login
    const docs = await prisma.document.findMany({
      where: { uploaderId: userId },
      include: {
        contributors: {
          include: { contributor: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    
    return NextResponse.json({ success: true, data: docs });
  } catch (error: unknown) {
    console.error("Fetch User Docs Error:", error);
    return NextResponse.json({ error: "Gagal memuat data dokumen" }, { status: 500 });
  }
}