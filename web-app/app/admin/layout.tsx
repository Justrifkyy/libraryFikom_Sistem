import Sidebar from "../components/Sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#C7C7C7] overflow-hidden">
      
      {/* Sidebar Admin */}
      <Sidebar />
      
      {/* Konten Utama Admin */}
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        {children}
      </main>
      
    </div>
  );
}