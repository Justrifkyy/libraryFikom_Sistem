"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ActionButtons({ docId }: { docId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmed = confirm("Apakah Anda yakin ingin menghapus dokumen ini beserta file PDF-nya secara permanen?");
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "DELETE",
      });
      
      if (res.ok) {
        alert("Data dan file berhasil dihapus!");
        router.refresh(); 
      } else {
        const data = await res.json();
        alert(`Gagal menghapus: ${data.error}`);
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex justify-center items-center gap-3">
      {/* Tombol Edit */}
      <Link 
        href={`/admin/documents/${docId}/edit`} 
        className="bg-[#0A0A0A] hover:bg-gray-800 text-white px-5 py-2 rounded-sm text-xs font-bold transition-colors shadow-sm"
      >
        Edit
      </Link>
      
      {/* Tombol Hapus */}
      <button 
        onClick={handleDelete} 
        disabled={isDeleting}
        className="bg-[#0A0A0A] hover:bg-gray-800 text-white px-4 py-2 rounded-sm text-xs font-bold transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isDeleting ? "..." : "Hapus"}
      </button>
    </div>
  );
}