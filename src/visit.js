export const defaultHours = { opens: "08:00", closes: "18:00", closedDay: 5 };

export function describeHours(hours, language) {
  const locale = language === "en" ? "en-US" : language + "-AF";
  const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });
  const weekdays = {
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    fa: ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"],
    ps: ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"],
  };
  const weekday = (offset) => weekdays[language][(hours.closedDay + offset + 7) % 7];
  const time = (value) => clock.format(new Date("2000-01-01T" + value + ":00Z"));
  return {
    days: weekday(1) + " – " + weekday(-1),
    times: time(hours.opens) + " – " + time(hours.closes),
    closed: weekday(0),
  };
}

export function kabulNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kabul", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const { year, month, day, hour, minute } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return { date: [year, month, day].join("-"), time: hour + ":" + minute };
}

export function validPreference(date, time, hours, now = kabulNow()) {
  if (time && (time < hours.opens || time >= hours.closes)) return false;
  if (!date) return true;
  if (new Date(date + "T00:00Z").getUTCDay() === hours.closedDay) return false;
  return date > now.date || (date === now.date && (time || hours.closes) > now.time);
}

export function requestUrl(whatsapp, ui, treatment, date, time) {
  const url = new URL(whatsapp);
  const lines = [ui.intent, treatment || ui.consult, date, time && time + " (Kabul)"];
  url.searchParams.set("text", lines.filter(Boolean).join("\n"));
  return url.href;
}
