"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CreateDocumentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah dokumen");

      router.push("/admin/documents");
      router.refresh(); 
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Terjadi kesalahan yang tidak diketahui.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1">Tambah Skripsi</h2>
          <p className="text-gray-500 font-medium text-sm">Unggah dokumen baru ke dalam sistem repositori</p>
        </div>
        <Link href="/admin/documents" className="text-gray-500 hover:text-black font-bold flex items-center gap-2 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Kembali
        </Link>
      </div>

      <div className="bg-white p-10 rounded-4xl shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-700 font-bold rounded-xl border-2 border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-800 mb-2">Judul Dokumen</label>
              <input type="text" name="title" required placeholder="Masukkan judul lengkap skripsi" className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-800 mb-2">Abstrak / Sinopsis</label>
              <textarea name="abstract" required rows={5} placeholder="Tuliskan abstrak dokumen di sini..." className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all leading-relaxed"></textarea>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Tipe Dokumen</label>
              <select name="type" required className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all bg-white">
                <option value="SKRIPSI">Skripsi</option>
                <option value="JURNAL">Jurnal</option>
                <option value="BUKU">Buku</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Tahun Publikasi</label>
              <input type="number" name="year" required min="1990" max="2026" placeholder="Contoh: 2026" className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Penulis (Pisahkan dengan koma)</label>
              <input type="text" name="authors" required placeholder="Cth: Budi Santoso, Andi Wijaya" className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Kata Kunci (Keywords)</label>
              <input type="text" name="keywords" required placeholder="Cth: AI, Machine Learning" className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div className="md:col-span-2 border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 mt-2">
              <label className="block text-sm font-bold text-gray-800 mb-2">Unggah File PDF</label>
              <input type="file" name="file" accept="application/pdf" required className="w-full text-sm text-gray-700 file:mr-4 file:py-2.5 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-[#FDE047] file:text-black hover:file:bg-[#e0c31d] transition-all cursor-pointer" />
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <button type="submit" disabled={loading} className="bg-[#1A1A1A] hover:bg-black text-[#FDE047] px-10 py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400 flex items-center gap-2">
              {loading ? "MENGUNGGAH..." : "UNGGAH DOKUMEN"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}