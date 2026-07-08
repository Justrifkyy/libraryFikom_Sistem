"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

export default function EditDocumentPage() {
  const router = useRouter();
  const params = useParams();
  const docId = params.id as string;

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    title: "", abstract: "", type: "SKRIPSI", year: "", authors: "", keywords: "",
  });

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await fetch(`/api/documents/${docId}`);
        const data = await res.json();
        if (data.success) {
          const doc = data.data;
          // Memperbaiki peringatan "any" dengan mendefinisikan bentuk objeknya secara eksplisit
          const authors = doc.contributors
            .map((c: { contributor: { name: string } }) => c.contributor.name)
            .join(", ");
            
          setFormData({
            title: doc.title,
            abstract: doc.abstract,
            type: doc.type,
            year: doc.publicationYear.toString(),
            authors: authors,
            keywords: doc.keywords,
          });
        } else {
          setError("Gagal memuat data dokumen.");
        }
      } catch {
        // Menghilangkan variabel err yang tidak digunakan
        setError("Terjadi kesalahan jaringan.");
      } finally {
        setInitialLoading(false);
      }
    };
    fetchDoc();
  }, [docId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const submitData = new FormData(e.currentTarget);
    
    const fileInput = submitData.get("file") as File;
    if (fileInput && fileInput.size === 0) {
      submitData.delete("file");
    }

    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "PUT",
        body: submitData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui dokumen");

      alert("Dokumen berhasil diperbarui!");
      router.push("/admin/documents");
      router.refresh(); 
    } catch (err: unknown) {
      // Memperbaiki peringatan "any" dengan "unknown" lalu mengecek instance-nya
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Terjadi kesalahan yang tidak diketahui.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) return <div className="p-8 text-center font-bold text-gray-500">Memuat data dokumen...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1">Edit Skripsi</h2>
          <p className="text-gray-500 font-medium text-sm">Perbarui informasi dan metadata skripsi</p>
        </div>
        <Link href="/admin/documents" className="text-gray-500 hover:text-black font-bold flex items-center gap-2 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Kembali
        </Link>
      </div>

      {/* Memperbaiki class rounded-[2rem] menjadi rounded-4xl */}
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
              <input type="text" name="title" value={formData.title} onChange={handleInputChange} required className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-800 mb-2">Abstrak</label>
              <textarea name="abstract" value={formData.abstract} onChange={handleInputChange} required rows={5} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all leading-relaxed"></textarea>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Tipe Dokumen</label>
              <select name="type" value={formData.type} onChange={handleInputChange} required className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all bg-white">
                <option value="SKRIPSI">Skripsi</option>
                <option value="JURNAL">Jurnal</option>
                <option value="BUKU">Buku</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Tahun Publikasi</label>
              <input type="number" name="year" value={formData.year} onChange={handleInputChange} required min="1990" max="2026" className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Penulis (Koma pemisah)</label>
              <input type="text" name="authors" value={formData.authors} onChange={handleInputChange} required className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Kata Kunci</label>
              <input type="text" name="keywords" value={formData.keywords} onChange={handleInputChange} required className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all" />
            </div>

            <div className="md:col-span-2 border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 mt-2">
              <label className="block text-sm font-bold text-gray-800 mb-2">Ganti File PDF (Opsional)</label>
              <p className="text-xs text-gray-500 mb-4">Biarkan kosong jika tidak ingin mengubah file PDF asli.</p>
              <input type="file" name="file" accept="application/pdf" className="w-full text-sm text-gray-700 file:mr-4 file:py-2.5 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-[#FDE047] file:text-black hover:file:bg-[#e0c31d] transition-all cursor-pointer" />
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <button type="submit" disabled={loading} className="bg-[#1A1A1A] hover:bg-black text-white px-10 py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400 flex items-center gap-2">
              {loading ? "Menyimpan Perubahan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}