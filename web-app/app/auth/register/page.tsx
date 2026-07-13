/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData), 
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal melakukan registrasi");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
      
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Terjadi kesalahan yang tidak diketahui.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#C7C7C7] flex items-center justify-center p-6 font-sans">
      
      {/* Card Utama (Desain konsisten dengan Dashboard & Form Tambah) */}
      <div className="bg-white w-full max-w-lg rounded-4xl p-10 md:p-12 shadow-[0_4px_24px_rgba(0,0,0,0.08)] relative overflow-hidden">
        
        {/* Aksen Kuning FIKOM di sudut atas */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FDE047] rounded-bl-full opacity-20 pointer-events-none"></div>

        {/* Header Form */}
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-2 mb-6">
            <img src="/logo-umi.png" alt="Logo UMI" className="w-12 h-12 object-contain drop-shadow-sm" />
            <img src="/logo-fikom.png" alt="Logo FIKOM" className="w-12 h-12 object-contain drop-shadow-sm" />
          </div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1 text-center">
            Daftar Akun
          </h2>
          <p className="text-gray-500 font-medium text-sm text-center">
            Bergabung dengan Repository FIKOM UMI
          </p>
        </div>

        {/* Notifikasi Error */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-700 font-bold rounded-xl border-2 border-red-200 text-sm text-center">
            {error}
          </div>
        )}

        {/* Notifikasi Sukses */}
        {success && (
          <div className="mb-8 p-4 bg-green-50 text-green-700 font-bold rounded-xl border-2 border-green-200 text-sm text-center flex flex-col items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
            </svg>
            <span>Registrasi berhasil! Mengarahkan ke halaman login...</span>
          </div>
        )}

        {/* Form Register */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Nama Lengkap</label>
            <input
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Masukkan nama lengkap"
              className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Username (NIM)</label>
            <input
              name="username"
              type="text"
              required
              value={formData.username}
              onChange={handleChange}
              placeholder="Contoh: 13020..."
              className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Password</label>
            <input
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 outline-none font-medium transition-all text-black placeholder-gray-400"
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-[#1A1A1A] hover:bg-black text-[#FDE047] py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400 disabled:text-gray-200 flex justify-center items-center gap-2"
            >
              {loading ? "MEMPROSES..." : "DAFTAR SEKARANG"}
            </button>
          </div>

        </form>

        {/* Footer Link */}
        <p className="mt-8 text-center text-sm text-gray-500 font-medium">
          Sudah memiliki akun?{" "}
          <Link href="/auth/login" className="font-bold text-black hover:text-yellow-600 transition-colors">
            Masuk di sini
          </Link>
        </p>

      </div>
    </div>
  );
}