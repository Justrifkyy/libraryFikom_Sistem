"use client";

import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  
  if (pathname.startsWith("/admin") || pathname.startsWith("/auth")) return null;

  return (
    <footer className="w-full border-t border-gray-400/30 py-8 mt-auto text-black">
      <div className="max-w-7xl mx-auto px-8 flex justify-center items-center text-center">
        <div className="text-xs font-black tracking-widest">
          &copy; {new Date().getFullYear()} REPOSITORY ILMU KOMPUTER<br/>
          UNIVERSITAS MUSLIM INDONESIA
        </div>
      </div>
    </footer>
  );
}