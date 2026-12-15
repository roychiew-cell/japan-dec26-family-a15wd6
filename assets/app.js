"use strict";
(() => {
  const rail = document.querySelector(".day-rail"), here = rail?.querySelector("[aria-current]");
  if (here && rail.scrollWidth > rail.clientWidth) rail.scrollLeft = here.offsetLeft - rail.offsetLeft - (rail.clientWidth - here.offsetWidth) / 2;
  // Close must not leave an extra step for the Back button
  document.addEventListener("click", e => { if (e.target.closest(".driver-close")) { e.preventDefault(); location.replace("#main"); } });
  const build = document.querySelector('meta[name="trip-build"]')?.content;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  document.documentElement.classList.toggle("standalone", standalone);
  if (!("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  sw.register("sw.js", { updateViaCache: "none" }).catch(() => {});
  if (standalone) navigator.storage?.persist?.();
  sw.addEventListener("message", e => {
    if (e.data.type === "current") document.querySelector(".saved-note")?.remove();
    if (e.data.type === "newer" && !document.querySelector(".newer-note")) {
      const p = document.createElement("p"), a = document.createElement("a");
      p.className = "saved-note newer-note"; p.setAttribute("role", "status");
      a.href = location.href.split("#")[0]; a.textContent = "Show the newer page";
      a.addEventListener("click", ev => { ev.preventDefault(); location.reload(); });
      p.append("This page has changed. ", a); document.querySelector(".saved-note")?.remove();
      document.getElementById("main").prepend(p);
    }
  });
  // A home-screen app is frozen, not reloaded, when he switches away: check again on return.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") sw.controller?.postMessage({ type: "check", build });
  });
})();
