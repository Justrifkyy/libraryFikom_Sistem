"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // TODO: Implementasi logika register ke API
    setTimeout(() => {
      alert("Fitur pendaftaran masih dalam tahap pengembangan!");
      setIsLoading(false);
      router.push("/auth/login");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#A3A3A3] flex items-center justify-center p-4 font-sans py-10">
      <div className="bg-white rounded-3xl shadow-[8px_8px_0px_rgba(0,0,0,1)] border-4 border-black w-full max-w-md overflow-hidden">
        
        <div className="bg-black text-[#FFD700] p-8 text-center border-b-4 border-black">
          <h1 className="text-3xl font-black tracking-widest drop-shadow-md">DAFTAR</h1>
          <p className="text-xs font-bold text-gray-300 mt-2 tracking-wide uppercase">Buat Akun Administrator Baru</p>
        </div>

        <form onSubmit={handleRegister} className="p-8 flex flex-col gap-6">
          
          <div className="flex flex-col gap-2">
            <label className="font-black text-black text-sm uppercase">Nama Lengkap</label>
            <input type="text" className="w-full bg-[#F6F6F6] border-2 border-black rounded-xl p-4 font-bold text-black focus:outline-none focus:ring-4 focus:ring-[#FFD700]/60 transition-all placeholder-gray-400" placeholder="Masukkan nama" required />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-black text-black text-sm uppercase">Username</label>
            <input type="text" className="w-full bg-[#F6F6F6] border-2 border-black rounded-xl p-4 font-bold text-black focus:outline-none focus:ring-4 focus:ring-[#FFD700]/60 transition-all placeholder-gray-400" placeholder="Buat username" required />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-black text-black text-sm uppercase">Password</label>
            <input type="password" className="w-full bg-[#F6F6F6] border-2 border-black rounded-xl p-4 font-bold text-black focus:outline-none focus:ring-4 focus:ring-[#FFD700]/60 transition-all placeholder-gray-400" placeholder="Buat password" required />
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-[#FFD700] hover:bg-[#e0c31d] text-black font-black text-lg py-4 rounded-xl border-2 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-[0px_0px_0px_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 transition-all mt-2 disabled:opacity-50">
            {isLoading ? "MEMPROSES..." : "DAFTAR SEKARANG"}
          </button>

          <div className="text-center text-sm font-bold text-gray-500 mt-2">
            Sudah punya akun? <Link href="/auth/login" className="text-black hover:underline">Masuk di sini</Link>
          </div>

          <Link href="/" className="text-center font-bold text-gray-500 hover:text-black mt-2 text-sm transition-colors flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
            Kembali ke Beranda
          </Link>
        </form>
      </div>
    </div>
  );
}