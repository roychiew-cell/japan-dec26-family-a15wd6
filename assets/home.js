"use strict";
function tripDate(now, zone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = type => parts.find(part => part.type === type).value;
  return get("year") + "-" + get("month") + "-" + get("day");
}
function currentTripDate(now) {
  now = new Date(now.getTime() - 4 * 60 * 60 * 1000);
  const singapore = tripDate(now, "Asia/Singapore");
  const tokyo = tripDate(now, "Asia/Tokyo");
  const special = ["2026-12-15", "2026-12-29"];
  return special.includes(singapore) || special.includes(tokyo) ? singapore : tokyo;
}
function labelToday(now = new Date()) {
  const current = currentTripDate(now);
  const state = document.getElementById("date-state");
  const panel = document.getElementById("today-panel");
  const days = Array.from(document.querySelectorAll("[data-day]"));
  const row = days.find(day => day.dataset.day === current);
  document.querySelectorAll("[data-pretrip]").forEach(block => { block.hidden = current >= "2026-12-15"; });
  document.querySelectorAll(".transfer-notice").forEach(block => { block.hidden = current > "2026-12-15"; });
  days.forEach(day => {
    day.hidden = day !== row;
    day.querySelector(".day-state").textContent = "";
  });
  panel.hidden = !row;
  document.getElementById("main").classList.toggle("on-trip", Boolean(row));
  state.replaceChildren();
  if (row) {
    const jump = document.createElement("a");
    jump.href = "#today-panel";
    jump.textContent = "Open today’s plans";
    state.append(jump);
    const anchors = Array.from(row.querySelectorAll("[data-fixed-at]"));
    const next = anchors.filter(item => Number(item.dataset.fixedAt) >= now.getTime()).sort((a, b) => Number(a.dataset.fixedAt) - Number(b.dataset.fixedAt))[0];
    let label = "No later fixed time today; open the day for plans.";
    if (next) {
      label = (next.dataset.fixedLabel.includes("(our estimate; van not booked)") ? "Next: " : "Next fixed time: ") + next.dataset.fixedLabel;
    } else {
      const followingDate = new Date(current + "T00:00:00Z");
      followingDate.setUTCDate(followingDate.getUTCDate() + 1);
      const following = days.find(day => day.dataset.day === followingDate.toISOString().slice(0, 10));
      const first = following && Array.from(following.querySelectorAll("[data-fixed-at]")).sort((a, b) => Number(a.dataset.fixedAt) - Number(b.dataset.fixedAt))[0];
      if (first && Number(first.dataset.fixedAt) >= now.getTime()) {
        const date = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(followingDate).replace(",", "");
        label = "Next (" + date + "): " + first.dataset.fixedLabel;
      }
    }
    row.querySelector(".next-fixed").textContent = label;
  } else {
    const itinerary = document.createElement("a");
    itinerary.href = "itinerary.html";
    itinerary.textContent = current < "2026-12-15" ? "Open the full itinerary." : "View the itinerary.";
    state.append(current < "2026-12-15" ? "Trip starts Tue 15 Dec. " : "Our trip ran 15–29 December 2026. ", itinerary);
  }
}
labelToday();
window.addEventListener("pageshow", () => labelToday());
// A page left open overnight must not keep showing yesterday.
document.addEventListener("visibilitychange", () => { if (!document.hidden) labelToday(); });
