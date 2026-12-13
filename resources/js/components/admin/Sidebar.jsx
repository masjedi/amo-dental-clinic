import { Link } from "@inertiajs/react";
import { dashboardLink, websiteLinks } from "./navigation";
import { border, focusRing } from "./styles";

function SidebarLink({ item, path, onNavigate }) {
  const active = path === item.href;
  const Icon = item.Icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm font-normal ${focusRing} ${
        active
          ? "bg-[#1b174c]/8 text-[#1b174c] dark:bg-[#6fd3c1]/12 dark:text-[#6fd3c1]"
          : "text-slate-700 hover:bg-[#1b174c]/5 dark:text-slate-200 dark:hover:bg-white/8"
      }`}
    >
      <Icon className="size-[17px] shrink-0" aria-hidden="true" />
      {item.label}
    </Link>
  );
}

export default function Sidebar({ open, path, onNavigate }) {
  return (
    <aside id="staff-sidebar" className={`${open ? "block" : "hidden"} shrink-0 border-b bg-white dark:bg-[#131233] md:sticky md:top-16 md:block md:h-[calc(100dvh-4rem)] md:w-56 md:self-start md:overflow-y-auto md:border-e md:border-b-0 ${border}`}>
      <nav aria-label="Staff navigation" className="space-y-5 p-3 md:py-5">
        <SidebarLink item={dashboardLink} path={path} onNavigate={onNavigate} />
        <div>
          <p className="px-3 pb-2 text-xs font-normal text-slate-500 dark:text-slate-300">Website</p>
          <ul className="space-y-1">
            {websiteLinks.map((item) => (
              <li key={item.id}><SidebarLink item={item} path={path} onNavigate={onNavigate} /></li>
            ))}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
