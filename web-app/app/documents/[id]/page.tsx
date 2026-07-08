/* eslint-disable @next/next/no-img-element */
import { PrismaClient } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "fs"; // Modul bawaan Node.js untuk membaca file
import path from "path"; // Modul bawaan Node.js untuk path direktori

const prisma = new PrismaClient();

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sim?: string; rank?: string }>;
};

export default async function DocumentDetail(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  
  const doc = await prisma.document.findUnique({
    where: { id: params.id },
    include: {
      contributors: {
        include: { contributor: true },
      },
    },
  });

  if (!doc) notFound();

  // 1. Memformat Data Standar
  const authors = doc.contributors.map((c) => c.contributor.name).join(", ");
  const keywords = doc.keywords.split(",").map((k) => k.trim()).filter((k) => k !== "");
  const similarity = searchParams.sim || "-";
  const rank = searchParams.rank || "-";

  // 2. Memformat Tanggal Upload dari Database (Contoh: 12 Juni 2026)
  const uploadDate = doc.createdAt 
    ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(doc.createdAt)
    : "Tidak diketahui";

  // 3. Menghitung Ukuran File PDF Asli di Hardisk Komputermu
  let fileSize = "Tidak diketahui";
  if (doc.pdfUrl) {
    try {
      // Mencari letak file fisik (misal: C:\xampp\htdocs\webalmubarak\web-app\public\storage\file.pdf)
      const filePath = path.join(process.cwd(), "public", doc.pdfUrl);
      const stats = fs.statSync(filePath);
      // Mengubah byte menjadi Megabyte (MB) dengan 2 angka di belakang koma
      const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      fileSize = `${sizeMB} MB`;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      console.warn("File fisik PDF tidak ditemukan, gagal menghitung ukuran.");
    }
  }

  return (
    <div className="min-h-screen bg-[#ffffff] font-sans pb-20">

      <main className="max-w-275 mx-auto px-4 mt-8">
        
        {/* Tombol Kembali */}
        <Link href="/" className="inline-flex items-center gap-3 text-gray-700 font-bold hover:text-black mb-6 transition-colors text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Kembali ke Hasil Pencarian
        </Link>

        {/* Card Putih Utama */}
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            
            {/* ================= KOLOM KIRI (Konten Utama) ================= */}
            <div className="lg:col-span-7 flex flex-col">
              
              <div className="mb-6">
                <span className="inline-block bg-[#FDE047] text-gray-900 font-black px-4 py-1.5 rounded-full text-xs tracking-wide uppercase">
                  DETAIL {doc.type}
                </span>
              </div>
              
              <h1 className="text-2xl md:text-[28px] font-bold text-black mb-8 leading-snug font-serif">
                {doc.title}
              </h1>

              <div className="flex flex-wrap items-center gap-6 mb-10">
                <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-full px-5 py-2 shadow-sm">
                  <span className="text-[#FDE047] text-xl drop-shadow-sm">⭐</span>
                  <span className="text-sm font-bold text-gray-900">
                    Similarity Score : <span className="text-[#10B981]">{similarity}%</span>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-900">Peringkat :</span>
                  <span className="bg-[#FDE047] text-black font-black w-9 h-9 flex items-center justify-center rounded-full text-sm shadow-sm">
                    #{rank}
                  </span>
                </div>
              </div>

              {/* Tabel Meta */}
              <div className="grid grid-cols-[140px_16px_1fr] sm:grid-cols-[170px_16px_1fr] gap-y-5 py-6 border-t-2 border-b-2 border-gray-100 mb-10 items-start">
                
                <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                  Penulis
                </div>
                <div className="text-sm font-bold text-gray-900">:</div>
                <div className="text-sm font-bold text-black uppercase">{authors || "Anonim"}</div>

                <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.49-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" /></svg>
                  Program Studi
                </div>
                <div className="text-sm font-bold text-gray-900">:</div>
                <div className="text-sm font-bold text-black">Teknik Informatika</div>

                <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008z" /></svg>
                  Tahun
                </div>
                <div className="text-sm font-bold text-gray-900">:</div>
                <div className="text-sm font-bold text-black">{doc.publicationYear}</div>

                <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
                  Dosen Pembimbing
                </div>
                <div className="text-sm font-bold text-gray-900">:</div>
                <div className="text-sm font-bold text-gray-400 italic leading-loose">
                  (Data Dosen belum tersedia di sistem)
                </div>

                <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" /><path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" /></svg>
                  Kata Kunci
                </div>
                <div className="text-sm font-bold text-gray-900">:</div>
                <div className="text-sm font-bold text-black leading-relaxed">{doc.keywords}</div>

                <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
                  Jumlah Halaman
                </div>
                <div className="text-sm font-bold text-gray-900">:</div>
                <div className="text-sm font-bold text-gray-400 italic">
                  (Data Halaman belum tersedia)
                </div>
              </div>

              {/* Abstrak */}
              <div className="mb-10">
                <h3 className="flex items-center gap-3 text-sm font-black text-gray-900 mb-4 tracking-wide">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#FDE047" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
                  ABSTRAK
                </h3>
                <p className="text-gray-700 text-[15px] leading-loose text-justify mb-8 font-medium whitespace-pre-line">
                  {doc.abstract}
                </p>
                
                <h3 className="flex items-center gap-3 text-sm font-black text-gray-900 mb-5 tracking-wide">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#FDE047" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" /></svg>
                  KATA KUNCI
                </h3>
                <div className="flex flex-wrap gap-3">
                  {keywords.map((kw, i) => (
                    <span key={i} className="bg-[#EFEFEF] text-gray-800 font-bold px-5 py-2.5 rounded-full text-xs transition-colors hover:bg-gray-200 cursor-default capitalize">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* ================= KOLOM KANAN (Visual & Info) ================= */}
            <div className="lg:col-span-5 flex flex-col pt-2">
              
              <h3 className="text-sm font-black text-gray-900 mb-5 tracking-wide">Preview Cover</h3>
              
              <div className="bg-[#F9F9F9] border border-gray-200 rounded-lg aspect-3/4 p-8 md:p-10 flex flex-col justify-between items-center text-center shadow-md relative overflow-hidden mb-8">
                <div className="text-[11px] md:text-xs font-bold text-black uppercase leading-relaxed font-serif w-full px-2">
                  TA-SK) {doc.title}
                </div>
                
                <div className="flex-1 flex flex-col items-center justify-center w-full min-h-25">
                  <img src="/logo-umi.png" alt="Logo Universitas Muslim Indonesia" className="w-24 md:w-28 h-auto object-contain drop-shadow-md" />
                </div>

                <div className="w-full mb-6">
                  <div className="text-[10px] font-bold text-gray-600 mb-1">Oleh:</div>
                  <div className="text-[11px] font-black text-black uppercase">{authors}</div>
                </div>
                
                <div className="text-[9px] md:text-[10px] font-black text-black uppercase leading-loose font-serif w-full">
                  PROGRAM STUDI TEKNIK INFORMATIKA<br/>
                  FAKULTAS ILMU KOMPUTER<br/>
                  UNIVERSITAS MUSLIM INDONESIA<br/>
                  MAKASSAR<br/>
                  {doc.publicationYear}
                </div>
              </div>

              <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className="w-full bg-[#1A1A1A] hover:bg-black text-white font-bold text-[15px] text-center py-4 rounded-xl shadow-lg transition-transform hover:-translate-y-1 flex items-center justify-center gap-3 mb-8">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                Unduh PDF
              </a>

              {/* Kotak Info Dokumen Dinamis */}
              <div className="bg-[#EBEBEB] rounded-3xl p-8 shadow-sm border border-gray-100">
                <h4 className="flex items-center gap-3 font-black text-gray-900 mb-6 text-sm tracking-wide uppercase">
                  <span className="text-2xl text-yellow-500">📁</span> INFORMASI DOKUMEN
                </h4>
                
                <div className="grid grid-cols-[110px_10px_1fr] gap-y-4 text-xs font-bold text-gray-800 items-center">
                  <div className="text-gray-600">ID Skripsi</div>
                  <div>:</div>
                  <div className="text-black uppercase">SKR-{doc.publicationYear}-{doc.id.substring(0, 4)}</div>
                  
                  <div className="text-gray-600">Tanggal Upload</div>
                  <div>:</div>
                  <div className="text-black">{uploadDate}</div>
                  
                  <div className="text-gray-600">Ukuran File</div>
                  <div>:</div>
                  <div className="text-black">{fileSize}</div>
                  
                  <div className="text-gray-600">Tipe File</div>
                  <div>:</div>
                  <div className="text-black">PDF</div>
                  
                  <div className="text-gray-600">Bahasa</div>
                  <div>:</div>
                  <div className="text-black">Indonesia</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}