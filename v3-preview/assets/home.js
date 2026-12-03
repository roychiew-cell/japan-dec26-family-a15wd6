"use strict";
// Add labels only; every static day and its link remain in document order.
function tripDate(now, zone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = type => parts.find(part => part.type === type).value;
  return get("year") + "-" + get("month") + "-" + get("day");
}
function labelToday() {
  const now = new Date();
  const singapore = tripDate(now, "Asia/Singapore");
  const tokyo = tripDate(now, "Asia/Tokyo");
  const special = ["2026-12-15", "2026-12-29"];
  const current = special.includes(singapore) || special.includes(tokyo) ? singapore : tokyo;
  const state = document.getElementById("date-state");
  document.querySelectorAll(".day-state").forEach(label => { label.textContent = ""; });
  const row = Array.from(document.querySelectorAll("[data-day]")).find(day => day.dataset.day === current);
  state.replaceChildren();
  if (row) {
    row.querySelector(".day-state").textContent = "Today · ";
    const jump = document.createElement("a");
    jump.href = "#" + row.id; jump.textContent = "Jump to today";
    state.append("Today · ", jump, " · ");
    const dayLink = row.querySelector("a").cloneNode(true);
    state.append(dayLink, " · " + row.dataset.address + " · ");
    if (row.dataset.map) {
      const map = document.createElement("a"); map.href = row.dataset.map; map.textContent = "Open in Google Maps"; state.append(map, " · ");
    }
    const phone = row.dataset.phone;
    if (/^[+\d]/.test(phone)) {
      const call = document.createElement("a"); call.href = "tel:" + phone.replace(/[^+\d]/g, ""); call.textContent = phone.replace(/\d{4}/g, digits => digits.slice(0, 2) + " " + digits.slice(2)); state.append(call);
    } else { state.append(phone); }
    state.append(" · Next fixed time: " + row.dataset.next);
  } else {
    state.textContent = current < "2026-12-15" ? "The complete itinerary is below. Trip starts Tue 15 Dec." : "Trip dates have passed. The complete itinerary remains below.";
  }
}
labelToday();
window.addEventListener("pageshow", labelToday);
