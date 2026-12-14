import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Search } from "lucide-react";
import { Categories, Heading } from "./PageElements";
import { serviceIcons } from "./servicePresentation";
import ToothServiceCard, { DentalChair } from "./ToothServiceCard";

function Cards({ items, ui }) {
  return (
    <div className="treatment-grid grid gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((service) => (
        <ToothServiceCard key={service.id} title={service.title}
          icon={service.icon === serviceIcons.HeartPulse ? DentalChair : service.icon}
          category={service.eyebrow} href={service.href} actionLabel={ui.view} />
      ))}
    </div>
  );
}

function TreatmentPage({ services, selected, copy, ui, onRequest, href }) {
  const related = services.filter((s) => s.id !== selected.id)
    .sort((a, b) => Number(b.category === selected.category) - Number(a.category === selected.category)).slice(0, 3);
  const fields = ["benefits", "suitability", "expectations", "aftercare"].filter((key) => selected[key]);
  return (
    <article id="services" className="clinic-wrap pb-16">
      <div className="page-split">
        <div>
          <Heading main badge={selected.eyebrow} title={selected.title} description={selected.summary} />
          <ul className="my-7 space-y-3">
            {selected.highlights.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <Check size={19} className="mt-0.5 shrink-0 text-[var(--accent)]" />{item}
              </li>
            ))}
          </ul>
          <button className="clinic-primary" onClick={() => onRequest(selected.id)}>
            {ui.book}<ArrowRight size={17} className="rtl:rotate-180" />
          </button>
        </div>
        <img className={"feature-photo " + (selected.imageClassName || "object-cover")} src={selected.image}
          alt={selected.alt === selected.title ? "" : selected.alt ?? ""} />
      </div>
      {fields.map((key) => (
        <section className="grid gap-4 border-t border-[var(--line)] py-7 md:grid-cols-[1fr_2fr]" key={key}>
          <h2 className="text-xl font-semibold">{copy[key]}</h2>
          <p className="clinic-body whitespace-pre-line">{selected[key]}</p>
        </section>
      ))}
      {selected.answer && selected.question && <details className="group border-t border-[var(--line)] py-6">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-lg font-semibold">
          {selected.question}<ChevronDown className="shrink-0 group-open:rotate-180" size={20} />
        </summary>
        <p className="clinic-body mt-4 whitespace-pre-line">{selected.answer}</p>
      </details>}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-9 pb-7">
        {related.length > 0 && <Heading title={copy.related} />}
        <a href={href} className="clinic-link">{ui.showAll} <ArrowRight size={17} className="rtl:rotate-180" /></a>
      </div>
      <Cards items={related} ui={ui} />
    </article>
  );
}

export default function Treatments({ services, selected, copy, ui, onRequest, href, heading, home }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  if (selected) return <TreatmentPage {...{ services, selected, copy, ui, onRequest, href }} />;
  const term = query.trim().toLowerCase();
  const results = home ? services.slice(0, 3) : services.filter((s) =>
    (category === "all" || category === s.category) &&
    [s.title, s.eyebrow, s.summary, ...s.highlights].some((value) => value.toLowerCase().includes(term)));

  return (
    <section id="services" className={"clinic-wrap " + (home ? "clinic-section" : "pt-9 pb-16")}>
      <div className="flex flex-wrap items-end justify-between gap-5 pb-8">
        <Heading main={!home} badge={heading.badge} title={heading.title} description={home ? null : heading.description} />
        {home && <a href={href} className="clinic-link min-h-11">{ui.showAll} <ArrowRight size={18} className="rtl:rotate-180" /></a>}
      </div>
      {!home && services.length > 0 && (
        <div className="mb-9 flex flex-wrap-reverse items-center justify-between gap-5 border-b border-[var(--line)] pb-6">
          <Categories items={services} current={category} onChange={setCategory} copy={copy} />
          <label className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 focus-within:border-[var(--accent)] sm:w-80">
            <Search size={19} className="shrink-0 text-[var(--accent)]" />
            <input type="search" className="min-w-0 grow focus-visible:outline-none" aria-label={copy.search}
              value={query} placeholder={copy.search} onChange={(event) => setQuery(event.target.value)} />
          </label>
        </div>
      )}
      <Cards items={results} ui={ui} />
      {results.length === 0 && <div role="status" className="space-y-4 py-10 text-center">
        <p>{services.length ? copy.empty : ui.noServices}</p>
        {services.length > 0 && <button className="clinic-secondary" onClick={() => { setCategory("all"); setQuery(""); }}>{copy.clear}</button>}
      </div>}
      {!home && <div className="care-banner mt-12">
        <p className="max-w-2xl text-xl font-medium">{heading.featuredText}</p>
        <button className="clinic-primary" onClick={() => onRequest()}>{ui.request}<ArrowRight size={17} className="rtl:rotate-180" /></button>
      </div>}
    </section>
  );
}
