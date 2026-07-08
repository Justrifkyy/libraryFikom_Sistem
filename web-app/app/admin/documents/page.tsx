import { PrismaClient } from "@prisma/client";
import ActionButtons from "./ActionButtons";
import Link from "next/link";

const prisma = new PrismaClient();

type Props = {
  searchParams: Promise<{ [key: string]: string | undefined }>;
};

export default async function DocumentsPage(props: Props) {
  // 1. Menangkap parameter pencarian (q) dan halaman (page) dari URL
  const searchParams = await props.searchParams;
  const q = searchParams.q || "";
  const currentPage = Math.max(1, parseInt(searchParams.page || "1", 10));
  
  // 2. Konfigurasi Pagination (Tampilkan 5 per halaman)
  const limit = 5;
  const skip = (currentPage - 1) * limit;

  // 3. Konfigurasi Filter Pencarian (Judul, Penulis, atau Tahun)
  const parsedYear = parseInt(q, 10);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orConditions: any[] = [
    { title: { contains: q, mode: "insensitive" } },
    { contributors: { some: { contributor: { name: { contains: q, mode: "insensitive" } } } } },
  ];
  // Jika kata kunci berupa angka, cari juga berdasarkan tahun publikasi
  if (!isNaN(parsedYear)) {
    orConditions.push({ publicationYear: parsedYear });
  }

  const whereCondition = q ? { OR: orConditions } : {};

  // 4. Mengeksekusi Query Prisma (Menghitung total data & mengambil data spesifik)
  const [totalDocs, documents] = await Promise.all([
    prisma.document.count({ where: whereCondition }),
    prisma.document.findMany({
      where: whereCondition,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        contributors: {
          include: { contributor: true },
        },
      },
    }),
  ]);

  const totalPages = Math.ceil(totalDocs / limit) || 1;

  // 5. Logika Navigasi Pagination Dinamis (Format: 1 2 3 ... 10)
  const getPagination = (current: number, total: number) => {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 3) return [1, 2, 3, 4, "...", total];
    if (current >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
    return [1, "...", current - 1, current, current + 1, "...", total];
  };
  const paginationItems = getPagination(currentPage, totalPages);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-4xl p-10 md:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.05)]">
        
        {/* Header & Tombol Tambah */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-2">Data skripsi</h2>
            <p className="text-gray-500 font-medium">Kelola data skripsi yang tersedia pada Repository</p>
          </div>
          <Link 
            href="/admin/documents/create" 
            className="bg-[#FDE047] hover:bg-[#e0c31d] text-black px-6 py-3.5 rounded-sm shadow-sm font-semibold transition-colors flex items-center gap-2"
          >
            Tambah skripsi <span className="text-xl leading-none">+</span>
          </Link>
        </div>

        {/* Form Pencarian */}
        {/* Menggunakan form method GET agar pencarian langsung memodifikasi URL parameter ?q=... */}
        <form method="GET" action="/admin/documents" className="mb-10 w-full max-w-lg relative">
          <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
          <input 
            type="text" 
            name="q"
            defaultValue={q}
            placeholder="Cari judul skripsi, penulis atau tahun (Tekan Enter)..." 
            className="w-full py-4 pl-16 pr-6 rounded-full shadow-[0_4px_15px_rgba(0,0,0,0.08)] border-none outline-none focus:ring-2 focus:ring-yellow-400 font-medium text-gray-700 placeholder-gray-400"
          />
          {/* Input Tersembunyi agar pencarian mereset halaman ke-1 */}
          <input type="hidden" name="page" value="1" />
        </form>

        {/* Tabel Data */}
        <div className="overflow-x-auto border border-gray-200 rounded-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#EFEFEF] text-black">
              <tr>
                <th className="px-6 py-5 font-serif font-bold text-center w-16">No</th>
                <th className="px-6 py-5 font-serif font-bold">Judul Skripsi</th>
                <th className="px-6 py-5 font-serif font-bold text-center">Penulis</th>
                <th className="px-6 py-5 font-serif font-bold text-center w-24">Tahun</th>
                <th className="px-6 py-5 font-serif font-bold text-center w-48">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {documents.map((doc, index) => (
                <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                  {/* Penomoran dinamis yang berkelanjutan sesuai halaman */}
                  <td className="px-6 py-6 font-bold text-gray-800 text-center">{skip + index + 1}</td>
                  <td className="px-6 py-6 font-bold text-gray-800 pr-10">
                    {doc.title}
                  </td>
                  <td className="px-6 py-6 font-bold text-gray-700 text-center">
                    {doc.contributors.map((c) => c.contributor.name).join(", ") || "-"}
                  </td>
                  <td className="px-6 py-6 font-bold text-gray-700 text-center">{doc.publicationYear}</td>
                  <td className="px-6 py-6">
                    <ActionButtons docId={doc.id} />
                  </td>
                </tr>
              ))}
              
              {documents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center font-bold text-gray-500">
                    {q ? `Tidak ada skripsi yang cocok dengan pencarian "${q}".` : "Belum ada skripsi yang diunggah."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* UI Pagination Dinamis */}
        {totalPages > 1 && (
          <div className="flex justify-end items-center gap-2 mt-12">
            
            {/* Tombol Sebelumnya (<) */}
            {currentPage > 1 ? (
              <Link href={`?q=${q}&page=${currentPage - 1}`} className="w-8 h-8 bg-black text-white font-bold rounded-sm text-sm hover:bg-gray-800 flex items-center justify-center">
                &lt;
              </Link>
            ) : (
              <button disabled className="w-8 h-8 bg-gray-300 text-gray-500 font-bold rounded-sm text-sm flex items-center justify-center cursor-not-allowed">
                &lt;
              </button>
            )}

            {/* Nomor Halaman (1 2 3 ... 50) */}
            {paginationItems.map((item, index) => {
              if (item === "...") {
                return (
                  <span key={index} className="w-8 h-8 bg-black text-white font-bold rounded-sm text-sm flex items-center justify-center tracking-widest cursor-default">
                    ...
                  </span>
                );
              }

              const pageNum = item as number;
              const isActive = pageNum === currentPage;
              
              return (
                <Link 
                  key={index} 
                  href={`?q=${q}&page=${pageNum}`} 
                  className={`w-8 h-8 font-bold rounded-sm text-sm flex items-center justify-center ${isActive ? 'bg-[#FDE047] text-black shadow-sm' : 'bg-black text-white hover:bg-gray-800'}`}
                >
                  {pageNum}
                </Link>
              );
            })}

            {/* Tombol Selanjutnya (>) */}
            {currentPage < totalPages ? (
              <Link href={`?q=${q}&page=${currentPage + 1}`} className="w-8 h-8 bg-black text-white font-bold rounded-sm text-sm hover:bg-gray-800 flex items-center justify-center">
                &gt;
              </Link>
            ) : (
              <button disabled className="w-8 h-8 bg-gray-300 text-gray-500 font-bold rounded-sm text-sm flex items-center justify-center cursor-not-allowed">
                &gt;
              </button>
            )}
            
          </div>
        )}

      </div>
    </div>
  );
}