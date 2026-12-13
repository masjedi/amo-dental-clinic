import { Link, useForm } from "@inertiajs/react";
import { Bell, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import clinicLogo from "../../../../src/assets/logo/sharifi_symbol.svg";
import { border, focusRing, iconButton, surface } from "./styles";

export default function Navbar({ staffName, darkMode, toggleTheme, sidebarOpen, toggleSidebar, status }) {
  const logout = useForm({});
  const ThemeIcon = darkMode ? Sun : Moon;
  const MenuIcon = sidebarOpen ? X : Menu;
  const themeAction = darkMode ? "Switch to light mode" : "Switch to dark mode";

  return (
    <header className={`sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-white px-3 dark:bg-[#131233] sm:gap-3 sm:px-5 ${border}`}>
      <button
        type="button"
        aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={sidebarOpen}
        aria-controls="staff-sidebar"
        onClick={toggleSidebar}
        className={`${iconButton} md:hidden`}
      >
        <MenuIcon className="size-5" aria-hidden="true" />
      </button>

      <Link href="/admin" aria-label="Clinic dashboard" className={`flex min-w-0 shrink-0 items-center gap-2.5 rounded-sm ${focusRing}`}>
        <img src={clinicLogo} alt="" className="size-8 shrink-0" />
        <span className="hidden text-sm font-medium text-[#1b174c] dark:text-white sm:inline">Sharifi Dental Clinic</span>
      </Link>

      <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
        <p title={`Welcome, ${staffName}`} className="min-w-0 truncate pe-1 text-sm font-normal text-slate-700 dark:text-slate-200 sm:pe-3">
          Welcome, {staffName}
        </p>
        <button type="button" className={iconButton} aria-label={themeAction} title={themeAction} onClick={toggleTheme}>
          <ThemeIcon className="size-[18px]" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={iconButton}
          aria-label="Notifications"
          title="Notifications"
          popoverTarget="staff-notifications"
        >
          <Bell className="size-[18px]" aria-hidden="true" />
        </button>
        <section
          id="staff-notifications"
          popover="auto"
          aria-labelledby="notification-title"
          className={`fixed inset-auto top-[4.5rem] right-3 m-0 w-64 p-4 text-slate-900 shadow-lg dark:text-white ${surface}`}
        >
          <h2 id="notification-title" className="text-sm font-medium">Notifications</h2>
          <p className="mt-2 text-sm font-normal text-slate-600 dark:text-slate-300">{status || "No notifications."}</p>
        </section>
        <button
          type="button"
          className={iconButton}
          aria-label="Logout"
          title="Logout"
          disabled={logout.processing}
          onClick={() => logout.post("/admin/logout")}
        >
          <LogOut className="size-[18px]" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
