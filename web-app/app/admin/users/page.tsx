"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function AdminUsersPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State Paginasi & Pemicu Refresh
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // [BARU] State untuk memicu refresh data
  const itemsPerPage = 10;

  // [DIPERBAIKI] Memindahkan fetchUsers ke dalam useEffect
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/users?page=${currentPage}&limit=${itemsPerPage}`);
        const data = await res.json();
        
        if (data.success) {
          setUsers(data.data);
          setTotalPages(data.pagination.totalPages);
        }
      } catch (error) {
        console.error("Gagal memuat data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentPage, refreshTrigger]); // Akan berjalan ulang jika halaman pindah ATAU refreshTrigger diubah

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getText = (value: any) => {
    if (!value) return "-";
    if (typeof value === "object") {
      return value.name || value.title || value.id || JSON.stringify(value);
    }
    return String(value);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDelete = async (id: string, rawName: any) => {
    const name = getText(rawName);
    if (confirm(`PERINGATAN: Yakin ingin menghapus akun ${name}? Semua dokumen yang diunggahnya juga akan terhapus!`)) {
      try {
        await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
        // [DIPERBAIKI] Cukup ubah trigger-nya, maka useEffect di atas akan otomatis mengambil data baru!
        setRefreshTrigger((prev) => prev + 1);
      } catch {
        alert("Gagal menghapus pengguna");
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto font-sans pb-10">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1">Data Pengguna</h2>
          <p className="text-gray-600 font-medium text-sm">Kelola akun mahasiswa dan pantau total kontribusi mereka</p>
        </div>
        
        <Link 
          href="/admin/users/create" 
          className="bg-[#1A1A1A] hover:bg-black text-[#FDE047] px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Tambah User
        </Link>
      </div>

      <div className="bg-white rounded-4xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] overflow-hidden border border-gray-100">
        <div className="overflow-x-auto min-h-100">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-gray-100">
                <th className="p-5 font-black text-gray-800 uppercase text-xs tracking-wider">Nama Lengkap & NIM</th>
                <th className="p-5 font-black text-gray-800 uppercase text-xs tracking-wider text-center">Role Akses</th>
                <th className="p-5 font-black text-gray-800 uppercase text-xs tracking-wider text-center">Total Dokumen</th>
                <th className="p-5 font-black text-gray-800 uppercase text-xs tracking-wider text-right">Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-10 text-center font-bold text-gray-400">
                    <span className="animate-pulse">Memuat Data Mahasiswa...</span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-gray-500 font-medium">Belum ada pengguna terdaftar.</td>
                </tr>
              ) : (
                users.map((user) => {
                  const roleText = getText(user.role);
                  const nameText = getText(user.name);
                  const usernameText = getText(user.username);

                  return (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-5">
                        <p className="font-bold text-black text-sm">{nameText}</p>
                        <p className="text-xs text-gray-500 mt-1 font-medium">{usernameText}</p>
                      </td>
                      
                      <td className="p-5 text-center">
                        <span className={`py-1 px-3 rounded-full text-xs font-bold tracking-wide ${roleText === 'Super Admin' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-[#FDE047]/20 text-black border border-[#FDE047]/50'}`}>
                          {roleText}
                        </span>
                      </td>
                      
                      <td className="p-5 text-center">
                         <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 text-black font-black">
                           {user._count?.documents || 0}
                         </span>
                      </td>
                      
                      <td className="p-5 text-right space-x-2 whitespace-nowrap">
                        <Link href={`/admin/users/${user.id}/edit`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>
                        </Link>
                        
                        {roleText !== "Super Admin" && (
                          <button onClick={() => handleDelete(user.id, user.name)} className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* KONTROL PAGINASI */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-between items-center px-8 py-5 bg-gray-50 border-t-2 border-gray-100">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-5 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center gap-2"
            >
              &larr; Sebelumnya
            </button>
            <span className="text-sm font-bold text-gray-600 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
              Halaman {currentPage} dari {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-5 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center gap-2"
            >
              Selanjutnya &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}