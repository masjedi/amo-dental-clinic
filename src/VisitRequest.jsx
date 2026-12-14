import { useState } from "react";
import { ArrowUpRight, ChevronDown, Phone } from "lucide-react";
import Dialog from "../resources/js/components/admin/Dialog";
import { kabulNow, requestUrl, validPreference } from "./visit";

export default function VisitRequest({ ui, services, initialService, hours, schedule, whatsapp, phone, onClose }) {
  const [selected, setSelected] = useState(initialService || "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [expired, setExpired] = useState(false);
  const valid = validPreference(date, time, hours);
  const treatment = services.find((item) => item.id === selected)?.title;
  const url = requestUrl(whatsapp, ui, treatment, date, time);

  return (
    <Dialog title={ui.request} closeLabel={ui.close} onClose={onClose}>
      <div className="space-y-4 text-start text-sm leading-6">
        <p>{ui.note}</p>
        <label className="block font-semibold">
          {ui.service}
          <span className="relative block rounded-lg focus-within:ring-2 focus-within:ring-[var(--accent)]">
            <span className="visit-input flex items-center justify-between gap-3" aria-hidden="true">
              {treatment || ui.consult}<ChevronDown size={17} className="shrink-0" />
            </span>
            <select className="absolute inset-0 size-full cursor-pointer opacity-0" value={selected}
              onChange={(event) => setSelected(event.target.value)}>
              <option value="">{ui.consult}</option>
              {services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}
            </select>
          </span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="min-w-0 font-semibold">
            {ui.date}
            <input type="date" min={kabulNow().date} value={date} className="visit-input" dir="ltr"
              onChange={(event) => { setDate(event.target.value); setExpired(false); }} />
          </label>
          <label className="min-w-0 font-semibold">
            {ui.time}
            <input type="time" min={hours.opens} max={hours.closes} value={time} className="visit-input" dir="ltr"
              onChange={(event) => { setTime(event.target.value); setExpired(false); }} />
          </label>
        </div>
        <p>{schedule.days} · <bdi>{schedule.times}</bdi> · {schedule.closed} ({ui.closed})</p>
        {(!valid || expired) && <p role="alert" className="clinic-alert">{ui.invalid}</p>}
        <p className="text-[var(--muted)]">{ui.privacy}</p>
        <div className="flex flex-wrap gap-2 [&_a]:max-sm:grow [&_a]:max-sm:px-3 [&_a]:max-sm:text-sm">
          <a href={valid && !expired ? url : undefined} target="_blank" rel="noreferrer"
            className="clinic-primary aria-disabled:opacity-50" aria-disabled={!valid || expired}
            onClick={(event) => {
              if (!validPreference(date, time, hours)) {
                event.preventDefault();
                setExpired(true);
              }
            }}>
            {ui.continue}<ArrowUpRight size={17} className="rtl:-rotate-90" />
          </a>
          <a href={phone} className="clinic-secondary"><Phone size={16} />{ui.call}</a>
        </div>
      </div>
    </Dialog>
  );
}
