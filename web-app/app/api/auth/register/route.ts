import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { name, username, password } = await request.json();

    // 1. Validasi Input
    if (!name || !username || !password) {
      return NextResponse.json({ error: "Semua kolom wajib diisi" }, { status: 400 });
    }

    // 2. Cek apakah username sudah dipakai
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return NextResponse.json({ error: "Username sudah terdaftar" }, { status: 400 });
    }

    // 3. Cari ID Role untuk "Mahasiswa"
    // (Jika role belum ada, kita buat otomatis untuk mencegah error)
    let userRole = await prisma.role.findUnique({ where: { name: "Mahasiswa" } });
    if (!userRole) {
      userRole = await prisma.role.create({ data: { name: "Mahasiswa" } });
    }

    // 4. Enkripsi Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Simpan User Baru ke Database
    const newUser = await prisma.user.create({
      data: {
        name,
        username,
        email: `${username}@student.umi.ac.id`, // Email otomatis sementara
        password: hashedPassword,
        roleId: userRole.id,
      },
    });

    return NextResponse.json({ success: true, message: "Registrasi berhasil!", user: newUser });
  } catch (error: unknown) {
    console.error("Register Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}