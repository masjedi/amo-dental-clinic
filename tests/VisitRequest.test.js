import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultHours, describeHours, kabulNow, requestUrl, validPreference } from "../src/visit.js";

const now = { date: "2026-12-14", time: "09:22" };
const valid = (date, time) => validPreference(date, time, defaultHours, now);

test("Booking uses Kabul time even when the visitor is abroad", () => {
  assert.deepEqual(kabulNow(new Date("2026-12-13T19:31:00Z")), { date: "2026-12-14", time: "00:01" });
});

test("Accept open hours and reject closed days, past dates and times", () => {
  assert.equal(valid("", ""), true);
  assert.equal(valid("2026-12-13", ""), false);
  assert.equal(valid(now.date, "09:22"), false);
  assert.equal(valid(now.date, "09:23"), true);
  assert.equal(valid("2026-12-17", "07:59"), false);
  assert.equal(valid("2026-12-17", "08:00"), true);
  assert.equal(valid("2026-12-17", "17:59"), true);
  assert.equal(valid("2026-12-17", "18:00"), false);
  assert.equal(valid("2026-12-18", ""), false);
  assert.equal(valid("2026-12-19", "11:00"), true);
});

test("The display and booking check both use the published schedule", () => {
  assert.deepEqual(describeHours(defaultHours, "en"), {
    days: "Saturday – Thursday", times: "8:00 AM – 6:00 PM", closed: "Friday",
  });
  const hours = { ...defaultHours, closedDay: 6, closes: "15:00" };
  assert.equal(describeHours(hours, "en").closed, "Saturday");
  assert.equal(validPreference("2026-12-19", "12:00", hours, now), false);
  assert.equal(validPreference("2026-12-18", "12:00", hours, now), true);
  assert.equal(validPreference("2026-12-18", "15:00", hours, now), false);
});

test("The WhatsApp draft retains the treatment and preferences without extra URL parameters", () => {
  const treatment = "ترمیم & cleaning + care";
  const url = new URL(requestUrl("https://wa.me/123", { intent: "Hello" }, treatment, "2026-12-17", "09:30"));
  assert.equal(url.pathname, "/123");
  assert.deepEqual([...url.searchParams], [["text", "Hello\n" + treatment + "\n2026-12-17\n09:30 (Kabul)"]]);
});
