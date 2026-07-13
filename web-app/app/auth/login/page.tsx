/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // 1. Memanggil fungsi signIn bawaan NextAuth
    const res = await signIn("credentials", {
      redirect: false, // Kita matikan redirect otomatis agar bisa kita atur manual
      username: formData.username,
      password: formData.password,
    });

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      // 2. Jika sukses login, tarik data sesi untuk mengecek Role-nya
      const session = await getSession();
      
      // 3. Logika Penyeleksi Jalan (Routing Berbasis Role)
      if (session?.user?.role === "Super Admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/user/dashboard");
      }
      
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-[#C7C7C7] flex items-center justify-center p-6 font-sans">
      
      <div className="bg-white w-full max-w-lg rounded-4xl p-10 md:p-12 shadow-[0_4px_24px_rgba(0,0,0,0.08)] relative overflow-hidden">
        
        {/* Aksen Kuning FIKOM */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FDE047] rounded-bl-full opacity-20 pointer-events-none"></div>

        {/* Header Form */}
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-2 mb-6">
            <img src="/logo-umi.png" alt="Logo UMI" className="w-12 h-12 object-contain drop-shadow-sm" />
            <img src="/logo-fikom.png" alt="Logo FIKOM" className="w-12 h-12 object-contain drop-shadow-sm" />
          </div>
          <h2 className="text-3xl font-bold text-black font-serif tracking-wide mb-1 text-center">
            Selamat Datang
          </h2>
          <p className="text-gray-500 font-medium text-sm text-center">
            Masuk ke Sistem Repository FIKOM UMI
          </p>
        </div>

        {/* Notifikasi Error */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-700 font-bold rounded-xl border-2 border-red-200 text-sm text-center">
            {error}
          </div>
        )}

        {/* Form Login */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Username (NIM)</label>
            <input
              name="username"
              type="text"
              required
              value={formData.username}
              onChange={handleChange}
              placeholder="Masukkan username atau NIM"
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
              disabled={loading}
              className="w-full bg-[#1A1A1A] hover:bg-black text-[#FDE047] py-4 rounded-xl font-bold transition-all shadow-md disabled:bg-gray-400 disabled:text-gray-200 flex justify-center items-center gap-2"
            >
              {loading ? "MEMERIKSA DATA..." : "MASUK SEKARANG"}
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500 font-medium">
          Belum memiliki akun?{" "}
          <Link href="/auth/register" className="font-bold text-black hover:text-yellow-600 transition-colors">
            Daftar di sini
          </Link>
        </p>

      </div>
    </div>
  );
}