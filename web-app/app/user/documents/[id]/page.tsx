"use client";

// [DIPERBAIKI] Tambahkan fungsi 'use' dari React
import { useState, useEffect, use } from "react";
import Link from "next/link";

type DocDetail = {
  id: string;
  title: string;
  abstract: string;
  keywords: string;
  publicationYear: number;
  type: string;
  pdfUrl: string;
  contributors: { contributor: { name: string } }[];
};

// [DIPERBAIKI] Deklarasikan params sebagai Promise
export default function ShowDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  // [DIPERBAIKI] Buka Promise params
  const { id } = use(params);

  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await fetch(`/api/documents/${id}`); // Menggunakan id yang terekstrak
        const result = await res.json();
        if (result.success) setDoc(result.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id]);

  if (loading) return <div className="text-center py-20 font-bold text-gray-500">Memuat dokumen...</div>;
  if (!doc) return <div className="text-center py-20 text-red-500 font-bold">Dokumen tidak ditemukan.</div>;

  return (
    <div className="max-w-5xl mx-auto font-sans pb-10">
      
      <div className="mb-6 flex justify-between items-center">
        <Link href="/user/documents" className="text-sm font-bold text-gray-500 hover:text-black transition-colors">
          &larr; Kembali ke Daftar
        </Link>
        <Link href={`/user/documents/${doc.id}/edit`} className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-100 transition-colors">
          Edit Metadata
        </Link>
      </div>

      <div className="bg-white rounded-4xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] overflow-hidden border border-gray-100">
        <div className="p-10 md:p-12 border-b-2 border-gray-100">
          <div className="flex gap-3 mb-4">
            <span className="bg-[#FDE047]/20 text-black border border-[#FDE047]/50 py-1 px-3 rounded-full text-xs font-bold tracking-wide">
              {doc.type}
            </span>
            <span className="bg-gray-100 text-gray-600 py-1 px-3 rounded-full text-xs font-bold tracking-wide">
              {doc.publicationYear}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold font-serif text-black leading-tight mb-4">{doc.title}</h1>
          <p className="text-lg font-medium text-gray-600 mb-8">
            Oleh: <span className="text-black">{doc.contributors.map(c => c.contributor.name).join(", ")}</span>
          </p>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-6">
            <h3 className="font-bold text-black mb-2 uppercase text-sm tracking-wider">Abstrak</h3>
            <p className="text-gray-700 leading-relaxed text-justify">{doc.abstract}</p>
          </div>

          <div>
            <h3 className="font-bold text-black mb-1 uppercase text-sm tracking-wider">Kata Kunci</h3>
            <p className="text-gray-600 text-sm font-medium">{doc.keywords}</p>
          </div>
        </div>

        <div className="bg-[#1A1A1A] p-6 flex justify-between items-center">
          <span className="text-white font-bold">Dokumen Fisik (PDF)</span>
          <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className="bg-[#FDE047] text-black px-6 py-2 rounded-lg font-bold hover:bg-[#e0c31d] transition-colors">
            Lihat Full PDF
          </a>
        </div>
      </div>
    </div>
  );
}