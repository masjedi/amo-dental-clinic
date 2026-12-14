import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";

export function Heading({ badge, title, description, main = false }) {
  const Tag = main ? "h1" : "h2";
  return (
    <div className="max-w-2xl">
      {badge && <p className="clinic-label section-kicker">{badge}</p>}
      <Tag className={main ? "page-title" : "clinic-heading"}>{title}</Tag>
      {description && <p className="clinic-body mt-3">{description}</p>}
    </div>
  );
}

export function Categories({ items, current, onChange, copy }) {
  const options = [...new Set(items.map((item) => item.category))];
  return options.length > 1 && (
    <div className="flex flex-wrap gap-2">
      {["all", ...options].map((key) => (
        <button key={key} className="category-tab" aria-pressed={current === key} onClick={() => onChange(key)}>
          {copy[key]}
        </button>
      ))}
    </div>
  );
}

export function Breadcrumbs({ home, page, detail }) {
  return (
    <div className="clinic-wrap flex items-center gap-2 pt-6 text-sm font-medium text-[var(--muted)]">
      <a className="clinic-link" href={home.href}>{home.name}</a>
      <ChevronRight size={14} className="shrink-0 rtl:rotate-180" />
      {detail ? <>
        <a className="clinic-link" href={page.href}>{page.name}</a>
        <ChevronRight size={14} className="shrink-0 rtl:rotate-180" />
        <span className="truncate" aria-current="page">{detail}</span>
      </> : <span aria-current="page">{page.name}</span>}
    </div>
  );
}

export function Navigation({ links, page, services, copy, ui, mobile = false, onNavigate }) {
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const trigger = useRef(null);
  const panelId = mobile ? "mobile-treatments" : "desktop-treatments";

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!panel.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return links.map(({ id, href, name }) => {
    const link = <a key={id} className="clinic-nav-link" href={href} onClick={onNavigate}
      aria-current={id === page ? "page" : undefined}>{name}</a>;
    if (id !== "services" || !services.length) return link;
    return (
      <div key={id} ref={panel} onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          setOpen(false);
          trigger.current.focus();
        }
      }}>
        <div className="flex items-center justify-between">
          {link}
          <button ref={trigger} aria-expanded={open} aria-label={name} aria-controls={panelId}
            onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full hover:bg-[var(--hover)] lg:w-7">
            <ChevronDown size={16} className={open ? "rotate-180" : ""} />
          </button>
        </div>
        {open && <div id={panelId} className="service-menu">
          <div className="grid gap-5 lg:grid-cols-3 lg:gap-8">
            {["general", "cosmetic", "specialized"].map((key) => {
              const items = services.filter((s) => s.category === key);
              return items.length > 0 && <div key={key}>
                <p className="clinic-label mb-2">{copy[key]}</p>
                {items.map((item) => <a href={item.href} key={item.id}
                  className="block py-2.5 text-sm leading-5 hover:underline">{item.title}</a>)}
              </div>;
            })}
          </div>
          <a className="clinic-link mt-4 min-h-11" href={href}>{ui.showAll}<ArrowRight size={16} className="rtl:rotate-180" /></a>
        </div>}
      </div>
    );
  });
}
