"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  
  // Buka Promise params dengan aman sesuai standar Next.js 16
  const { id } = use(params);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "", // Dibiarkan kosong, hanya diisi jika admin ingin mereset password
    role: "Mahasiswa",
  });

  // Ambil data pengguna saat ini
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`/api/admin/users/${id}`);
        const result = await res.json();
        
        if (result.success) {
          const user = result.data;
          setFormData({
            name: user.name,
            username: user.username,
            password: "", // Pastikan kolom password kosong demi keamanan
            role: user.role,
          });
        } else {
          setError(result.error);
        }
      } catch {
        setError("Gagal memuat data pengguna");
      } finally {
        setFetching(false);
      }
    };
    fetchUser();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      router.push("/admin/users");
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal memperbarui data pengguna");
      }
      setLoading(false);
    }
  };

  if (fetching) return <div className="text-center py-20 font-bold text-gray-500">Memuat Data Pengguna...</div>;

  return (
    <div className="max-w-4xl mx-auto font-sans pb-10">
      
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1">Edit Pengguna</h2>
          <p className="text-gray-600 font-medium text-sm">Perbarui profil atau reset password akun ini</p>
        </div>
        <Link href="/admin/users" className="text-sm font-bold text-gray-500 hover:text-black transition-colors flex items-center gap-2">
          &larr; Kembali ke Tabel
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
              <label className="block text-sm font-bold text-gray-800 mb-2">Nama Lengkap</label>
              <input 
                type="text" 
                name="name" 
                required 
                value={formData.name} 
                onChange={handleChange} 
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black" 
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
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black" 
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
              <label className="block text-sm font-bold text-gray-800 mb-2">Reset Password <span className="text-gray-400 font-normal">(Opsional)</span></label>
              <input 
                type="text" 
                name="password" 
                value={formData.password} 
                onChange={handleChange} 
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 outline-none transition-all text-black placeholder-gray-400" 
                placeholder="Kosongkan jika tidak ingin diubah"
              />
              <p className="text-xs text-red-500 mt-2 font-medium">*Isi hanya jika pengguna lupa kata sandinya. Sandi akan ditimpa dengan yang baru.</p>
            </div>
          </div>

        </div>

        <div className="mt-10 pt-8 border-t-2 border-gray-100 flex justify-end">
          <button 
            type="submit" 
            disabled={loading} 
            className="bg-[#1A1A1A] hover:bg-black text-[#FDE047] px-10 py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Menyimpan Perubahan..." : "Simpan Perubahan"}
          </button>
        </div>

      </form>
    </div>
  );
}