import { usePage } from "@inertiajs/react";
import { useState } from "react";
import { useClinicTheme } from "../../../../src/useClinicTheme";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function AdminLayout({ children }) {
  const [darkMode, setDarkMode] = useClinicTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { props, url, flash } = usePage();
  const status = flash?.status;

  return (
    <div dir="ltr" className="min-h-screen bg-[#f6f8ff] font-normal text-slate-900 dark:bg-[#0e0d26] dark:text-white">
      <Navbar
        staffName={props.staffName}
        darkMode={darkMode}
        toggleTheme={() => setDarkMode((dark) => !dark)}
        sidebarOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen((open) => !open)}
        status={status}
      />
      <div className="flex flex-col md:flex-row">
        <Sidebar open={sidebarOpen} path={url.split("?")[0]} onNavigate={() => setSidebarOpen(false)} />
        <main className="min-w-0 flex-1 px-3 py-5 sm:px-5 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-4">
            {status && <p role="status" className="rounded-md border border-emerald-200 px-4 py-2.5 text-sm font-normal text-emerald-800 dark:border-emerald-300/25 dark:text-emerald-200">{status}</p>}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
