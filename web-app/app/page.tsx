"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface SearchResult {
  id: string;
  title: string;
  abstract: string;
  type: string;
  publicationYear: number;
  pdfUrl: string;
  similarity: number;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false); // Untuk melacak apakah pencarian sudah dilakukan

  const fetchResults = async (searchQuery: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      if (data.success) {
        setResults(data.results);
      }
    } catch (error) {
      console.error("Gagal memuat pencarian:", error);
    } finally {
      setLoading(false);
      setHasSearched(true);
    }
  };

  // Efek Debounce: Mencari otomatis setelah berhenti mengetik 300ms
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchResults(query);
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults(query);
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center pt-10 px-4 max-w-5xl mx-auto">
      {/* Judul Utama */}
      <div className="text-center mb-6">
        <h1 className="text-5xl md:text-6xl font-black text-black tracking-tight drop-shadow-md">
          PUBLIKASI PENELITIAN
        </h1>
        <h2 className="text-5xl md:text-6xl font-black text-[#e0c31d] tracking-wide mt-1 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
          ILMU KOMPUTER
        </h2>
      </div>

      <p className="text-black text-lg md:text-xl font-medium text-center max-w-2xl mb-14 drop-shadow-sm">
        Temukan ratusan koleksi jurnal dan sumber daya digital lainnya dengan lebih tepat.
      </p>

      {/* Form Pencarian */}
      <form onSubmit={handleManualSearch} className="w-full max-w-3xl relative mb-12 flex items-center">
        <div className="absolute left-6 text-gray-500 z-10">
          {loading ? (
            <div className="animate-spin h-7 w-7 border-4 border-gray-400 border-t-transparent rounded-full"></div>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          )}
        </div>
        
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul, pengarang, subyek..."
          className="w-full py-5 pl-20 pr-32 text-xl rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.15)] border-none outline-none focus:ring-4 focus:ring-yellow-400/60 bg-white placeholder-gray-400 text-gray-800 font-medium transition-all"
        />
        
        <button type="submit" className="absolute right-3 bg-black hover:bg-gray-800 text-[#FFD700] px-6 py-3 rounded-full font-black text-sm tracking-wider transition-colors shadow-md">
          CARI
        </button>
      </form>

      {/* Hasil Pencarian */}
      <div className="w-full max-w-4xl pb-24">
        {/* LOGIKA TAHAP 2: Menampilkan Notifikasi Jika Data Kosong */}
        {!loading && hasSearched && query && results.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl border-4 border-black text-center shadow-[4px_4px_0px_rgba(0,0,0,1)] mt-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mx-auto text-gray-400 mb-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <h3 className="text-2xl font-black text-black">
              Pencarian Tidak Ditemukan
            </h3>
            <p className="text-gray-600 font-medium mt-2">
              Judul atau pengarang <span className="font-bold text-black">&quot;{query}&quot;</span> tidak ada dalam repositori kami. Coba gunakan kata kunci lain.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {results.map((doc, index) => (
              <div key={doc.id} className="group bg-white p-6 md:p-8 rounded-3xl shadow-lg border-b-4 border-r-4 border-black hover:-translate-y-1 transition-transform duration-200">
                <div className="flex flex-col md:flex-row justify-between items-start mb-3 gap-4">
                  <h3 className="text-2xl font-black text-black leading-snug">{doc.title}</h3>
                </div>
                
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700 mb-5 font-bold">
                  <span className="bg-gray-200 px-3 py-1 rounded-md border border-gray-300 uppercase">{doc.type}</span>
                  <span>DITERBITKAN TAHUN {doc.publicationYear}</span>
                </div>
                
                <p className="text-gray-700 font-medium text-base leading-relaxed mb-6">
                  {doc.abstract.length > 250 ? doc.abstract.substring(0, 250) + "..." : doc.abstract}
                </p>

                <div className="pt-5 border-t-2 border-gray-100 flex flex-wrap gap-4">
                  <Link 
                    href={`/documents/${doc.id}?sim=${Math.round(doc.similarity * 100)}&rank=${index + 1}`} 
                    className="inline-flex items-center gap-2 text-sm font-black text-white bg-black border-2 border-black hover:text-[#FFD700] px-5 py-2.5 rounded-xl shadow-[2px_2px_0px_rgba(0,0,0,0.5)] hover:shadow-none transition-all"
                  >
                    LIHAT DETAIL
                  </Link>
                  <a 
                    href={doc.pdfUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-2 text-sm font-black text-black hover:text-[#FFD700] transition-colors bg-white border-2 border-black hover:bg-black px-5 py-2.5 rounded-xl shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:shadow-none"
                  >
                    BACA DOKUMEN
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}