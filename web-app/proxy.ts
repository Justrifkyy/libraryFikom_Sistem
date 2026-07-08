import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    callbacks: {
      // Mengizinkan akses HANYA jika token (session) valid
      authorized: ({ token }) => !!token, 
    },
  }
);

// Tentukan rute mana saja yang HARUS dikawal oleh satpam middleware ini
export const config = {
  matcher: ["/admin/:path*"], // Memblokir semua rute yang berawalan /admin jika belum login
};