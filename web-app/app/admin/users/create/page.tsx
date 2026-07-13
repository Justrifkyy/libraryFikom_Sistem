"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CreateUserPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // State form pendaftaran
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    role: "Mahasiswa", // Default Role
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      // Jika sukses, lempar kembali ke tabel user
      router.push("/admin/users");
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal menambahkan pengguna baru");
      }
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto font-sans pb-10">
      
      {/* Header Halaman */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1">Tambah Pengguna</h2>
          <p className="text-gray-600 font-medium text-sm">Daftarkan akun Mahasiswa atau Admin baru ke sistem</p>
        </div>
        <Link href="/admin/users" className="text-sm font-bold text-gray-500 hover:text-black transition-colors flex items-center gap-2">
          &larr; Kembali ke Tabel
        </Link>
      </div>

      {/* Notifikasi Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 font-bold rounded-xl border-2 border-red-200">
          {error}
        </div>
      )}

      {/* Form Utama */}
      <form onSubmit={handleSubmit} className="bg-white rounded-4xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] p-8 md:p-12 border border-gray-100">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Nama Lengkap</label>
              <input 
                type="text" 
                name="name" 
                required 
                value={formData.name} 
                onChange={handleChange} 
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black placeholder-gray-400" 
                placeholder="Cth: Budi Santoso"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Username / NIM</label>
              <input 
                type="text" 
                name="username" 
                required 
                value={formData.username} 
                onChange={handleChange} 
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black placeholder-gray-400" 
                placeholder="Cth: 13020..."
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Role / Hak Akses</label>
              <select 
                name="role" 
                value={formData.role} 
                onChange={handleChange} 
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black bg-white"
              >
                <option value="Mahasiswa">Mahasiswa</option>
                <option value="Super Admin">Super Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Password Sementara</label>
              <input 
                type="text" 
                name="password" 
                required 
                value={formData.password} 
                onChange={handleChange} 
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black placeholder-gray-400" 
                placeholder="Buat password default (cth: fikom123)"
              />
              <p className="text-xs text-gray-400 mt-2 font-medium">*Berikan password ini kepada pengguna untuk login pertama kali.</p>
            </div>
          </div>

        </div>

        <div className="mt-10 pt-8 border-t-2 border-gray-100 flex justify-end">
          <button 
            type="submit" 
            disabled={loading} 
            className="bg-[#1A1A1A] hover:bg-black text-[#FDE047] px-10 py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Menyimpan..." : "Daftarkan Pengguna"}
          </button>
        </div>

      </form>
    </div>
  );
}