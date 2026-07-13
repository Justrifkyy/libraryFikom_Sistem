import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ==========================================
// 1. GET: Mengambil Data 1 User (Untuk Edit)
// ==========================================
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, username: true, role: true } 
    });

    if (!user) return NextResponse.json({ error: "Pengguna tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ success: true, data: user });
  } catch { 
    return NextResponse.json({ error: "Gagal mengambil data pengguna" }, { status: 500 });
  }
}

// ==========================================
// 2. PUT: Mengedit Profil & Mereset Password
// ==========================================
export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { name, username, password, role } = body;

    // 1. Siapkan data dasar yang akan diupdate
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = { 
      name, 
      username,
      email: `${username}@repository.fikom.umi.ac.id`, 
    };

    // 2. PENYELESAIAN ERROR: Tangani Relasi Role dengan benar
    if (role) {
      // Ambil teks namanya saja (jika bentuknya objek, ambil .name)
      const roleName = typeof role === 'object' ? role.name : role;
      
      // Cari ID asli dari Role tersebut di database
      const roleRecord = await prisma.role.findFirst({ where: { name: roleName } });
      
      if (roleRecord) {
        // Gunakan perintah 'connect' khas Prisma untuk menyambungkan relasi
        updateData.role = { connect: { id: roleRecord.id } };
      }
    }

    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await prisma.user.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json({ success: true, message: "Data pengguna berhasil diperbarui" });
  } catch (error) { 
    console.error("Update User Error:", error);
    return NextResponse.json({ error: "Gagal memperbarui pengguna" }, { status: 500 });
  }
}

// ==========================================
// 3. DELETE: Menghapus Akun User
// ==========================================
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Pengguna berhasil dihapus" });
  } catch { 
    return NextResponse.json({ error: "Gagal menghapus pengguna" }, { status: 500 });
  }
}