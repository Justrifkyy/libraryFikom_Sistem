"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function CreateDocumentPage() {
  const router = useRouter();
  const { data: session } = useSession();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    keywords: "",
    publicationYear: new Date().getFullYear().toString(),
    type: "SKRIPSI",
    authors: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== "application/pdf") {
        setError("File harus berupa PDF");
        setFile(null);
      } else {
        setError("");
        setFile(selectedFile);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !session?.user?.id) {
      setError("Pilih file PDF terlebih dahulu");
      return;
    }

    setLoading(true);
    setError("");

    const data = new FormData();
    data.append("title", formData.title);
    data.append("abstract", formData.abstract);
    data.append("keywords", formData.keywords);
    data.append("publicationYear", formData.publicationYear);
    data.append("type", formData.type);
    data.append("authors", formData.authors);
    data.append("uploaderId", session.user.id);
    data.append("file", file);

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        body: data, 
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error);

      router.push("/user/documents");
      router.refresh();
      
    // [DIPERBAIKI]: Menggunakan 'unknown' alih-alih 'any'
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal mengunggah dokumen");
      }
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto font-sans pb-10">
      
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1">Unggah Dokumen</h2>
          <p className="text-gray-600 font-medium text-sm">Tambahkan skripsi, jurnal, atau buku ke dalam repository</p>
        </div>
        <Link href="/user/documents" className="text-sm font-bold text-gray-500 hover:text-black transition-colors flex items-center gap-2">
          &larr; Kembali
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 font-bold rounded-xl border-2 border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-4xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] p-8 md:p-12 border border-gray-100">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Judul Dokumen</label>
              <textarea name="title" required value={formData.title} onChange={handleChange} rows={3} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black" placeholder="Tulis judul lengkap..."></textarea>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Nama Penulis</label>
              <input type="text" name="authors" required value={formData.authors} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black" placeholder="Cth: Budi Santoso, Andi (Pisahkan dengan koma)" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-800 mb-2">Tahun Terbit</label>
                <input type="number" name="publicationYear" required value={formData.publicationYear} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-800 mb-2">Tipe</label>
                <select name="type" value={formData.type} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black bg-white">
                  <option value="SKRIPSI">Skripsi</option>
                  <option value="JURNAL">Jurnal</option>
                  <option value="BUKU">Buku</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Kata Kunci (Keywords)</label>
              <input type="text" name="keywords" required value={formData.keywords} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black" placeholder="Cth: AI, Machine Learning, Web" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Abstrak / Sinopsis</label>
              <textarea name="abstract" required value={formData.abstract} onChange={handleChange} rows={6} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black" placeholder="Tuliskan abstrak dokumen di sini..."></textarea>
            </div>
          </div>

        </div>

        <div className="mt-8 pt-8 border-t-2 border-gray-100">
           <label className="block text-sm font-bold text-gray-800 mb-3">Unggah File PDF</label>
           <input type="file" accept="application/pdf" required onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-[#FDE047]/20 file:text-black hover:file:bg-[#FDE047]/40 cursor-pointer" />
        </div>

        <div className="mt-10 flex justify-end">
          <button type="submit" disabled={loading} className="bg-[#1A1A1A] hover:bg-black text-[#FDE047] px-10 py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400 disabled:text-gray-200">
            {loading ? "Menyimpan Data..." : "Simpan Dokumen"}
          </button>
        </div>

      </form>
    </div>
  );
}