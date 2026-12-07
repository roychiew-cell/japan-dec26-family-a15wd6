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
      const call = document.createElement("a"); call.href = "tel:" + phone.replace(/[^+\d]/g, ""); call.textContent = phone; state.append(call);
    } else { state.append(phone); }
    state.append(" · Next fixed time: " + row.dataset.next);
  } else if (current >= "2026-12-15" && current <= "2026-12-29") {
    const todayLink = document.createElement("a");
    todayLink.href = "day-" + current.slice(5) + ".html";
    todayLink.textContent = "Open today’s plans and address";
    state.append("Today · ", todayLink);
  } else {
    const itinerary = document.createElement("a");
    itinerary.href = "itinerary.html";
    itinerary.textContent = current < "2026-12-15" ? "Open the full itinerary." : "View the itinerary.";
    state.append(current < "2026-12-15" ? "Trip starts Tue 15 Dec. " : "Our trip ran 15–29 December 2026. ", itinerary);
  }
}
labelToday();
window.addEventListener("pageshow", labelToday);
