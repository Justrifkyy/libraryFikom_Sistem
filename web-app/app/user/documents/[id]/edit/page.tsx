"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function EditDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  
  // [BARU]: State penampung file baru
  const [file, setFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    keywords: "",
    publicationYear: "",
    type: "SKRIPSI",
    authors: "",
  });

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await fetch(`/api/documents/${id}`);
        const result = await res.json();
        
        if (result.success) {
          const doc = result.data;
          const authorString = doc.contributors.map(
            (c: { contributor: { name: string } }) => c.contributor.name
          ).join(", ");
          
          setFormData({
            title: doc.title,
            abstract: doc.abstract,
            keywords: doc.keywords,
            publicationYear: doc.publicationYear.toString(),
            type: doc.type,
            authors: authorString,
          });
        } else {
          setError(result.error);
        }
      } catch {
        setError("Gagal memuat data dokumen");
      } finally {
        setFetching(false);
      }
    };
    fetchDoc();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // [BARU]: Fungsi membaca file PDF yang dipilih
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
    setLoading(true);
    setError("");

    // [DIPERBAIKI]: Mengubah JSON menjadi FormData agar mendukung file
    const dataToSubmit = new FormData();
    dataToSubmit.append("title", formData.title);
    dataToSubmit.append("abstract", formData.abstract);
    dataToSubmit.append("keywords", formData.keywords);
    dataToSubmit.append("publicationYear", formData.publicationYear);
    dataToSubmit.append("type", formData.type);
    dataToSubmit.append("authors", formData.authors);
    
    // Hanya sisipkan file ke paket kiriman JIKA user mengupload file baru
    if (file) {
      dataToSubmit.append("file", file);
    }

    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: "PUT",
        // Hapus Header 'Content-Type' JSON, biarkan fetch mendeteksi FormData secara otomatis
        body: dataToSubmit, 
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      router.push("/user/documents");
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      setLoading(false);
    }
  };

  if (fetching) return <div className="text-center py-20 font-bold text-gray-500">Memuat data...</div>;

  return (
    <div className="max-w-4xl mx-auto font-sans pb-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1">Edit Dokumen</h2>
          <p className="text-gray-600 font-medium text-sm">Perbarui informasi teks dari dokumen Anda</p>
        </div>
        <Link href="/user/documents" className="text-sm font-bold text-gray-500 hover:text-black transition-colors">
          &larr; Kembali
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 font-bold rounded-xl border-2 border-red-200">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-4xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] p-8 md:p-12 border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Judul Dokumen</label>
              <textarea name="title" required value={formData.title} onChange={handleChange} rows={3} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black"></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Nama Penulis</label>
              <input type="text" name="authors" required value={formData.authors} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-800 mb-2">Tahun</label>
                <input type="number" name="publicationYear" required value={formData.publicationYear} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-800 mb-2">Tipe</label>
                <select name="type" value={formData.type} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black">
                  <option value="SKRIPSI">Skripsi</option>
                  <option value="JURNAL">Jurnal</option>
                  <option value="BUKU">Buku</option>
                </select>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Kata Kunci</label>
              <input type="text" name="keywords" required value={formData.keywords} onChange={handleChange} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Abstrak</label>
              <textarea name="abstract" required value={formData.abstract} onChange={handleChange} rows={6} className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black"></textarea>
            </div>
          </div>
        </div>

        {/* [BARU]: Input File Opsional */}
        <div className="mt-8 pt-8 border-t-2 border-gray-100">
           <label className="block text-sm font-bold text-gray-800 mb-1">Ganti File PDF <span className="text-gray-400 font-normal">(Opsional)</span></label>
           <p className="text-xs text-gray-500 mb-4 font-medium">Kosongkan saja bagian ini jika Anda tidak ingin mengubah/mengganti file dokumen saat ini.</p>
           <input type="file" accept="application/pdf" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-[#FDE047]/20 file:text-black hover:file:bg-[#FDE047]/40 cursor-pointer" />
        </div>

        <div className="mt-10 flex justify-end">
          <button type="submit" disabled={loading} className="bg-[#1A1A1A] hover:bg-black text-[#FDE047] px-10 py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400">
            {loading ? "Menyimpan..." : "Perbarui Dokumen"}
          </button>
        </div>
      </form>
    </div>
  );
}