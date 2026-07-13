"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";

// Tipe data dokumen untuk menghitung statistik
type DocumentType = {
  id: string;
  title: string;
  type: string;
  createdAt: string;
};

export default function UserDashboard() {
  const { data: session } = useSession();
  const [recentDocs, setRecentDocs] = useState<DocumentType[]>([]);
  const [stats, setStats] = useState({ total: 0, skripsi: 0, jurnal: 0, buku: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Menarik data dokumen khusus milik mahasiswa ini
  useEffect(() => {
    const fetchStats = async () => {
      if (!session?.user?.id) return;
      try {
        const res = await fetch(`/api/user/documents?userId=${session.user.id}`);
        const data = await res.json();
        
        if (data.success) {
          const docs: DocumentType[] = data.data;
          
          // Menghitung statistik berdasarkan tipe
          setStats({
            total: docs.length,
            skripsi: docs.filter(d => d.type === 'SKRIPSI').length,
            jurnal: docs.filter(d => d.type === 'JURNAL').length,
            buku: docs.filter(d => d.type === 'BUKU').length,
          });

          // Mengambil 3 dokumen terbaru saja untuk tabel aktivitas
          setRecentDocs(docs.slice(0, 3));
        }
      } catch (error) {
        console.error("Gagal mengambil statistik:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [session]);

  return (
    <div className="flex flex-col gap-8 font-sans max-w-6xl mx-auto">
      
      {/* 1. KARTU UCAPAN SELAMAT DATANG */}
      <div className="bg-white rounded-4xl p-10 md:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
        {/* Aksen Hiasan Belakang */}
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-[#FDE047] rounded-full opacity-10 pointer-events-none"></div>

        <div className="z-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 tracking-tight font-serif">
            Halo, {session?.user?.name || "Mahasiswa"}! 👋
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed max-w-lg mb-6">
            Selamat datang di ruang personal Anda. Kontribusikan karya akademik terbaik Anda untuk memperkaya Repository Fakultas Ilmu Komputer UMI.
          </p>
          <Link 
            href="/user/documents/create" 
            className="inline-flex items-center gap-2 bg-[#1A1A1A] hover:bg-black text-[#FDE047] px-8 py-4 rounded-xl font-bold transition-all shadow-md"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            Mulai Unggah Dokumen
          </Link>
        </div>
        
        {/* Ilustrasi Kotak Statistik Profil */}
        <div className="hidden md:flex flex-col items-center justify-center bg-gray-50 border-2 border-gray-100 rounded-3xl p-6 w-56 z-10 shadow-inner">
           <div className="w-20 h-20 rounded-full bg-[#FDE047] text-black flex items-center justify-center text-3xl font-black mb-3">
              {session?.user?.name?.charAt(0).toUpperCase() || "M"}
           </div>
           <span className="font-bold text-gray-800 text-center line-clamp-1">{session?.user?.name}</span>
           <span className="text-xs font-bold text-gray-500 mt-1 bg-gray-200 px-3 py-1 rounded-full uppercase tracking-wider">MAHASISWA</span>
        </div>
      </div>

      {/* 2. KARTU STATISTIK KONTRIBUSI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <div className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center text-center border border-gray-50">
          <span className="text-gray-500 font-bold text-sm mb-2">Total Dokumen</span>
          {isLoading ? <div className="h-10 w-16 bg-gray-200 animate-pulse rounded-md"></div> : <span className="text-4xl font-black text-black">{stats.total}</span>}
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center text-center border-b-4 border-[#FDE047]">
          <span className="text-gray-500 font-bold text-sm mb-2">Skripsi</span>
          {isLoading ? <div className="h-10 w-16 bg-gray-200 animate-pulse rounded-md"></div> : <span className="text-4xl font-black text-black">{stats.skripsi}</span>}
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center text-center border-b-4 border-blue-400">
          <span className="text-gray-500 font-bold text-sm mb-2">Jurnal</span>
          {isLoading ? <div className="h-10 w-16 bg-gray-200 animate-pulse rounded-md"></div> : <span className="text-4xl font-black text-black">{stats.jurnal}</span>}
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center text-center border-b-4 border-green-400">
          <span className="text-gray-500 font-bold text-sm mb-2">Buku</span>
          {isLoading ? <div className="h-10 w-16 bg-gray-200 animate-pulse rounded-md"></div> : <span className="text-4xl font-black text-black">{stats.buku}</span>}
        </div>

      </div>

      {/* 3. TABEL AKTIVITAS TERBARU (Mini Table) */}
      <div className="bg-white rounded-4xl p-10 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-700">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 font-serif">Aktivitas Terakhir Anda</h2>
          </div>
          {stats.total > 3 && (
             <Link href="/user/documents" className="text-sm font-bold text-blue-600 hover:text-blue-800">Lihat Semua &rarr;</Link>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-100">
                <th className="pb-4 font-bold text-gray-800 font-serif text-lg">Judul Dokumen</th>
                <th className="pb-4 font-bold text-gray-800 font-serif text-lg text-center w-32">Tipe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={2} className="py-8 text-center text-gray-400 font-bold">Memuat riwayat...</td>
                </tr>
              ) : recentDocs.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-8 text-center text-gray-500 font-medium">Belum ada dokumen yang diunggah.</td>
                </tr>
              ) : (
                recentDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-5 pr-4 font-bold text-gray-800 line-clamp-1">{doc.title}</td>
                    <td className="py-5 text-center">
                       <span className="bg-gray-100 text-gray-700 py-1 px-3 rounded-full text-xs font-bold tracking-wide">
                        {doc.type}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}