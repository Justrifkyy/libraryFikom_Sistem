/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  
  // Fungsi penanda menu aktif
  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  return (
    <aside className="w-72 bg-white min-h-screen flex flex-col py-8 px-4 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 overflow-y-auto">
      
      {/* Identitas / Logo */}
      <div className="flex flex-col items-center gap-3 mb-10 border-b-2 border-gray-100 pb-8">
        <div className="flex items-center gap-2 mb-2">
          <img src="/logo-umi.png" alt="Logo UMI" className="w-12 h-12 object-contain drop-shadow-md" />
          <img src="/logo-fikom.png" alt="Logo FIKOM" className="w-12 h-12 object-contain drop-shadow-md" />
        </div>
        <div className="flex flex-col text-center leading-tight">
          <span className="text-black font-black text-sm tracking-widest">REPOSITORY</span>
          <span className="text-[#FFD700] font-black text-xs tracking-wide drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
            FAKULTAS ILMU KOMPUTER
          </span>
        </div>
        
        {/* Info Admin */}
        <div className="mt-4 bg-gray-100 py-2 px-4 rounded-full flex items-center gap-2 border border-gray-200">
            <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-xs font-bold text-gray-700 uppercase">
              {session?.user?.name || "SUPER ADMIN"}
            </span>
        </div>
      </div>

      <h3 className="text-center font-serif font-black text-lg text-black mb-6">Menu Admin</h3>

      <nav className="flex flex-col gap-3">
        {/* Tombol Dashboard */}
        <Link 
          href="/admin/dashboard" 
          className={`flex items-center gap-4 px-6 py-4 rounded-r-full font-bold transition-all ${isActive("/admin/dashboard") ? "bg-[#FDE047] text-black shadow-sm" : "hover:bg-gray-50 text-gray-700"}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          Dashboard
        </Link>

       {/* Tombol Data Skripsi (Sudah Ada) */}
        <Link 
          href="/admin/documents" 
          className={`flex items-center gap-4 px-6 py-4 rounded-r-full font-bold transition-all ${isActive("/admin/documents") ? "bg-[#FDE047] text-black shadow-sm" : "hover:bg-gray-50 text-gray-700"}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          Data Skripsi
        </Link>

        {/* [BARU] Tombol Data Mahasiswa (User) */}
        <Link 
          href="/admin/users" 
          className={`flex items-center gap-4 px-6 py-4 rounded-r-full font-bold transition-all ${isActive("/admin/users") ? "bg-[#FDE047] text-black shadow-sm" : "hover:bg-gray-50 text-gray-700"}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          Data Mahasiswa
        </Link>

        {/* Tombol Logout */}
        <button 
          onClick={() => signOut({ callbackUrl: '/auth/login' })}
          className="flex items-center gap-4 px-6 py-4 rounded-r-full font-bold text-[#B91C1C] hover:bg-red-50 transition-all text-left mt-4"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
          Logout
        </button>
      </nav>
    </aside>
  );
}