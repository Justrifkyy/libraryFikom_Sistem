"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [totalDocs, setTotalDocs] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Menarik data jumlah dokumen secara real-time dari database
  // Menarik data jumlah dokumen dari API Stats khusus
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats"); // Mengarah ke API yang baru kita buat
        const data = await res.json();
        
        if (data.success) {
          setTotalDocs(data.totalDocs);
          // Jika ingin state total user juga dinamis, kamu bisa tambah state setTotalUsers(data.totalUsers)
        }
      } catch (error) {
        console.error("Gagal mengambil statistik:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="flex flex-col gap-8 font-sans max-w-6xl mx-auto">
      
      {/* 1. KARTU UCAPAN SELAMAT DATANG */}
      <div className="bg-white rounded-4xl p-10 md:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col md:flex-row justify-between items-center gap-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 tracking-tight">
            Selamat datang, {session?.user?.name || "Admin"}!
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed max-w-md">
            Kelola repository skripsi Fakultas Ilmu Komputer dengan mudah dan efisien.
          </p>
        </div>
        
        {/* Ilustrasi Buku & Bulu (Dibuat murni dengan SVG Tailwind) */}
        <div className="hidden md:block opacity-90">
          <svg width="180" height="120" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M100 110C100 110 50 120 10 90C10 90 20 20 30 10C30 10 60 0 100 20" fill="#FDE047" opacity="0.4"/>
            <path d="M100 110C100 110 150 120 190 90C190 90 180 20 170 10C170 10 140 0 100 20" fill="#FDE047" opacity="0.6"/>
            <path d="M100 20V110" stroke="#EAB308" strokeWidth="4" strokeLinecap="round"/>
            <path d="M30 30L90 40M25 50L90 60M20 70L90 80" stroke="#EAB308" strokeWidth="3" strokeLinecap="round"/>
            <path d="M170 30L110 40M175 50L110 60M180 70L110 80" stroke="#EAB308" strokeWidth="3" strokeLinecap="round"/>
            {/* Bulu Pena */}
            <path d="M140 -10C160 0 180 30 160 60C140 90 110 90 110 90C110 90 120 60 140 -10Z" fill="#FDE047"/>
            <path d="M110 90L150 20" stroke="#EAB308" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
      </div>

      {/* 2. KARTU STATISTIK UTAMA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Kartu Total Skripsi */}
        <div className="bg-white rounded-4xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex items-center gap-6 justify-center md:justify-start md:pl-12">
          <div className="w-20 h-20 bg-[#Fef08A] rounded-3xl flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="black" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 13.5h6m-6 3h6m-6-6h3" />
            </svg>
          </div>
          <div className="flex flex-col text-center md:text-left">
            <span className="text-gray-800 font-bold font-serif text-lg mb-1">Total Skripsi</span>
            {isLoading ? (
              <div className="h-12 w-16 bg-gray-200 animate-pulse rounded-md my-1"></div>
            ) : (
              <span className="text-5xl font-bold text-gray-900">{totalDocs}</span>
            )}
            <span className="text-gray-500 font-medium text-sm mt-1">Dokumen</span>
          </div>
        </div>

        {/* Kartu Total User */}
        <div className="bg-white rounded-4xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex items-center gap-6 justify-center md:justify-start md:pl-12">
          <div className="w-20 h-20 bg-[#Fef08A] rounded-3xl flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="black" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
          </div>
          <div className="flex flex-col text-center md:text-left">
            <span className="text-gray-800 font-bold font-serif text-lg mb-1">Total User</span>
            <span className="text-5xl font-bold text-gray-900">1</span>
            <span className="text-gray-500 font-medium text-sm mt-1">Akun</span>
          </div>
        </div>

      </div>

      {/* 3. TABEL AKTIVITAS TERBARU */}
      <div className="bg-white rounded-4xl p-10 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-3 mb-8">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7 text-gray-700">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 font-serif">Aktivitas terbaru</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-100">
                <th className="pb-4 font-bold text-gray-800 font-serif text-lg">Aktivitas</th>
                <th className="pb-4 font-bold text-gray-800 font-serif text-lg text-right md:text-left">waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-6 font-semibold text-gray-800">Menambahkan skripsi baru</td>
                <td className="py-6 font-semibold text-gray-600 text-right md:text-left">2 jam yang lalu</td>
              </tr>
              <tr>
                <td className="py-6 font-semibold text-gray-800">Mengupdate data skripsi</td>
                <td className="py-6 font-semibold text-gray-600 text-right md:text-left">5 jam yang lalu</td>
              </tr>
              <tr>
                <td className="py-6 font-semibold text-gray-800">Menghapus skripsi</td>
                <td className="py-6 font-semibold text-gray-600 text-right md:text-left">1 hari yang lalu</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}