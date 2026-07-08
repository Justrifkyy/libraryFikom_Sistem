import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Menghitung SELURUH dokumen yang ada di tabel documents
    const totalDocs = await prisma.document.count();
    
    // (Opsional) Jika nanti kamu sudah punya tabel user, gunakan ini:
    // const totalUsers = await prisma.user.count();
    
    return NextResponse.json({ 
      success: true, 
      totalDocs: totalDocs, 
      totalUsers: 1 // Angka 1 sementara karena tabel user belum ada
    });
  } catch (error) {
    console.error("Gagal mengambil data statistik:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan server" }, 
      { status: 500 }
    );
  }
}