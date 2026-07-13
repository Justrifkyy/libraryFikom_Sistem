import UserSidebar from "../components/UserSidebar";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#C7C7C7] overflow-hidden">
      
      {/* Sidebar Khusus Mahasiswa */}
      <UserSidebar />
      
      {/* Area Konten Utama */}
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        {children}
      </main>
      
    </div>
  );
}