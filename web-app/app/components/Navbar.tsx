/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  // 1. Sembunyikan navbar di halaman Admin, Auth (Login/Register), DAN User (Dashboard Mahasiswa)
  if (pathname.startsWith("/admin") || pathname.startsWith("/auth") || pathname.startsWith("/user")) {
    return null;
  }

  return (
    <header className="w-full px-8 py-6 flex justify-between items-center max-w-7xl mx-auto border-b border-gray-400/30">
      <div className="flex items-center gap-3">
        {/* Logo UMI & FIKOM */}
        <div className="flex items-center gap-2">
          <img src="/logo-umi.png" alt="Logo UMI" className="w-10 h-10 object-contain" />
          <img src="/logo-fikom.png" alt="Logo FIKOM" className="w-10 h-10 object-contain" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-black font-black text-sm tracking-widest">REPOSITORY</span>
          <span className="text-[#e0c31d] font-black text-sm tracking-wide drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
            FAKULTAS ILMU KOMPUTER
          </span>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        {pathname !== "/" ? (
          <Link href="/" className="flex items-center gap-2 text-black hover:opacity-70 font-black tracking-wider transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>
            BERANDA
          </Link>
        ) : session ? (
          <>
            {/* 2. Tombol Dinamis berdasarkan Role (Peran) */}
            <Link 
              href={session?.user?.role === "Super Admin" ? "/admin/dashboard" : "/user/dashboard"} 
              className="text-black font-black tracking-wider hover:text-gray-700 transition-colors"
            >
              {session?.user?.role === "Super Admin" ? "DASBOR ADMIN" : "DASBOR SAYA"}
            </Link>
            <button 
              onClick={() => signOut()} 
              className="text-black font-black tracking-wider hover:text-red-600 transition-colors"
            >
              LOGOUT
            </button>
          </>
        ) : (
          <Link href="/auth/login" className="flex items-center gap-2 text-black hover:opacity-70 transition-opacity">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-9 h-9"><path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            <span className="font-black text-xl tracking-wider">MASUK</span>
          </Link>
        )}
      </div>
    </header>
  );
}