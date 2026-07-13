import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // req.nextauth.token berisi data dari session (termasuk role)
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // 1. Proteksi Halaman Admin: Hanya untuk "Super Admin"
    if (path.startsWith("/admin") && token?.role !== "Super Admin") {
      return NextResponse.redirect(new URL("/user/dashboard", req.url));
    }

    // 2. Proteksi Halaman User: Hanya untuk "Mahasiswa"
    if (path.startsWith("/user") && token?.role === "Super Admin") {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    }
  },
  {
    callbacks: {
      // Fungsi ini menentukan apakah middleware akan dijalankan atau tidak.
      // Mengembalikan nilai 'true' berarti user memiliki token (sudah login).
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/auth/login", // Jika belum login, lempar ke sini otomatis
    },
  }
);

// Tentukan rute/URL mana saja yang akan dijaga ketat oleh middleware ini
export const config = {
  matcher: ["/admin/:path*", "/user/:path*"],
};