"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Username atau password salah!");
      } else {
        router.push("/admin/dashboard");
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      setError("Terjadi kesalahan sistem saat mencoba masuk.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#A3A3A3] flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-3xl shadow-[8px_8px_0px_rgba(0,0,0,1)] border-4 border-black w-full max-w-md overflow-hidden">
        
        <div className="bg-black text-[#FFD700] p-8 text-center border-b-4 border-black">
          <h1 className="text-3xl font-black tracking-widest drop-shadow-md">LOGIN ADMIN</h1>
          <p className="text-xs font-bold text-gray-300 mt-2 tracking-wide uppercase">Repository FIK UMI</p>
        </div>

        <form onSubmit={handleLogin} className="p-8 flex flex-col gap-6">
          {error && (
            <div className="bg-red-100 text-red-700 font-bold p-4 rounded-xl border-2 border-red-700 text-center text-sm shadow-[2px_2px_0px_rgba(185,28,28,1)]">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="font-black text-black text-sm uppercase">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#F6F6F6] border-2 border-black rounded-xl p-4 font-bold text-black focus:outline-none focus:ring-4 focus:ring-[#FFD700]/60 transition-all placeholder-gray-400"
              placeholder="Masukkan username"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-black text-black text-sm uppercase">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F6F6F6] border-2 border-black rounded-xl p-4 font-bold text-black focus:outline-none focus:ring-4 focus:ring-[#FFD700]/60 transition-all placeholder-gray-400"
              placeholder="Masukkan password"
              required
            />
          </div>

          {/* Opsi Tambahan */}
          <div className="flex justify-between items-center text-xs font-bold text-gray-500 -mt-2.5">
            <Link href="/auth/forgot-password" className="hover:text-black transition-colors">Lupa Password?</Link>
            <Link href="/auth/register" className="hover:text-black transition-colors">Belum punya akun?</Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#FFD700] hover:bg-[#e0c31d] text-black font-black text-lg py-4 rounded-xl border-2 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-[0px_0px_0px_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 transition-all mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "MEMPROSES..." : "MASUK"}
          </button>

          <Link href="/" className="text-center font-bold text-gray-500 hover:text-black mt-4 text-sm transition-colors flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
            Kembali ke Beranda
          </Link>
        </form>
      </div>
    </div>
  );
}