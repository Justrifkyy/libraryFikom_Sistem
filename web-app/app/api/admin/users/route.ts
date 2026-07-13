import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ==========================================
// 1. GET: Ambil User + Paginasi Server-Side
// ==========================================
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const totalUsers = await prisma.user.count();
    const totalPages = Math.ceil(totalUsers / limit);

    const users = await prisma.user.findMany({
      skip,
      take: limit,
      select: { id: true, name: true, username: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });

    const usersWithCount = await Promise.all(
      users.map(async (user) => {
        const count = await prisma.document.count({ where: { uploaderId: user.id } });
        return { ...user, _count: { documents: count } };
      })
    );

    return NextResponse.json({
      success: true,
      data: usersWithCount,
      pagination: { currentPage: page, totalPages, totalItems: totalUsers }
    });
  } catch (error) {
    console.error("Fetch Users Error:", error);
    return NextResponse.json({ error: "Gagal memuat data pengguna" }, { status: 500 });
  }
}

// ==========================================
// 2. POST: Admin Mendaftarkan User Baru
// ==========================================
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, username, password, role } = body;

    if (!name || !username || !password) {
      return NextResponse.json({ error: "Semua kolom wajib diisi" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return NextResponse.json({ error: "Username/NIM sudah terdaftar" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const generatedEmail = `${username}@repository.fikom.umi.ac.id`;

    // 1. Tentukan nama role dari input
    const roleName = typeof role === 'object' ? role.name : (role || "Mahasiswa");
    
    // 2. Cari role di database
    let roleRecord = await prisma.role.findFirst({ where: { name: roleName } });
    
    // 3. PENGAMAN: Jika role tidak ditemukan, fallback ke "Mahasiswa"
    if (!roleRecord) {
        roleRecord = await prisma.role.findFirst({ where: { name: "Mahasiswa" } });
        
        // Jika tabel Role benar-benar kosong, hentikan proses
        if (!roleRecord) {
            return NextResponse.json({ error: "Data Role tidak ditemukan di sistem. Pastikan tabel Role sudah terisi." }, { status: 400 });
        }
    }

    // 4. Simpan dengan relasi yang PASTI ada (TypeScript sekarang akan bahagia)
    const newUser = await prisma.user.create({
      data: {
        name,
        username,
        email: generatedEmail,
        password: hashedPassword,
        role: { connect: { id: roleRecord.id } } 
      },
      select: { id: true, name: true, username: true, role: true }
    });

    return NextResponse.json({ success: true, data: newUser, message: "Pengguna ditambahkan" });
  } catch (error) {
    console.error("Create User Error:", error);
    return NextResponse.json({ error: "Gagal menambahkan pengguna" }, { status: 500 });
  }
}