"use strict";
// Matching copies appear first; no entry in the complete static list is removed.
const box = document.getElementById("search-tools");
const label = document.createElement("label"); label.htmlFor = "query"; label.textContent = "Search questions, bookings, days and places";
const input = document.createElement("input"); input.type = "search"; input.id = "query";
const reset = document.createElement("button"); reset.type = "button"; reset.textContent = "Clear search";
const output = document.createElement("div"); output.setAttribute("aria-live", "polite");
box.append(label, input, reset, output);
const entries = Array.from(document.querySelectorAll(".find-list li"));
const synonyms = [["restaurant", "restaurants", "dinner", "lunch", "food", "eat"], ["sights", "places of interest"], ["insurance", "insurer"], ["medicine", "medicines", "medication", "medications", "pills", "prescription"], ["esim", "e-sim", "sim"], ["nappy", "nappies", "diaper", "diapers"], ["car seat", "child seat", "child seats"], ["hospital", "doctor", "clinic", "medical"], ["wifi", "wi-fi", "wi fi", "internet"], ["toilet", "toilets", "restroom", "bathroom"]];
const fold = text => text.normalize("NFKC").toLocaleLowerCase().replace(/[‐‑–—]/g, "-");
function search() {
  output.replaceChildren();
  const query = fold(input.value).trim(); if (!query) return;
  const variants = new Set([query]);
  synonyms.forEach(group => { if (group.some(word => query.includes(word))) group.forEach(word => variants.add(word)); });
  const matches = entries.filter(entry => {
    const words = fold(entry.textContent + " " + (entry.dataset.k || "")).split(/[^\p{L}\p{N}-]+/u).filter(Boolean);
    return Array.from(variants).some(variant => variant.split(/\s+/).every(part => words.some(word => word.startsWith(part))));
  });
  const count = document.createElement("p"); count.textContent = matches.length + (matches.length === 1 ? " match." : " matches.") + " The full list remains below."; output.append(count);
  const list = document.createElement("ul"); list.className = "find-list compact-lines"; matches.forEach(entry => list.append(entry.cloneNode(true))); output.append(list);
}
input.addEventListener("input", search);
reset.addEventListener("click", () => { input.value = ""; search(); });
