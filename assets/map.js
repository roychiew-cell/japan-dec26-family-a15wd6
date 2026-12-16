/* Trip map: Leaflet + OpenStreetMap tiles. Pins come from assets/map-data.js. The visitor's position never leaves the browser. */
(() => {
'use strict';
const box = document.querySelector('[data-trip-map]');
if (!box || !window.L || !window.TRIP_PLACES) return;
const L = window.L, P = window.TRIP_PLACES, full = box.dataset.tripMap === 'full';
const KINDS = [['eat', 'Eat'], ['do', 'See & do'], ['shop', 'Shops'], ['road', 'Road stops'], ['stay', 'Hotels']];
const AREAS = [['osaka', 'Osaka'], ['ise', 'Ise-Shima'], ['nagoya', 'Nagoya'], ['fuji', 'Lake Yamanaka'], ['tokyo', 'Tokyo'], ['road', 'On the road'], ['sg', 'Singapore'], ['all', 'All Japan']];
const KIND = Object.fromEntries(KINDS);
const $ = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function areaToday() {
  const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());
  if (d < '2026-12-15' || d > '2026-12-29') return 'osaka';
  if (d === '2026-12-15' || d >= '2026-12-28') return 'sg';
  if (d === '2026-12-16') return 'osaka';
  if (d <= '2026-12-18') return 'ise';
  if (d === '2026-12-19') return 'nagoya';
  if (d <= '2026-12-22') return 'fuji';
  return 'tokyo';
}
let area = box.dataset.area || areaToday();
let kinds = new Set(box.dataset.kinds ? box.dataset.kinds.split(',') : KINDS.map(k => k[0]));
const only = box.dataset.page || '';
if (full && location.hash) {
  const q = new URLSearchParams(location.hash.slice(1));
  if (AREAS.some(a => a[0] === q.get('area'))) area = q.get('area');
  if (q.get('kind')) { const k = q.get('kind').split(',').filter(x => KIND[x]); if (k.length) kinds = new Set(k.concat('stay')); }
}
const wanted = p => {
  if (!kinds.has(p.kind)) return false;
  if (only && p.kind !== 'stay') return p.page === only;
  if (area === 'all') return p.area !== 'sg';
  return p.area === area;
};
const canvas = box.querySelector('.trip-map-canvas'), note = box.querySelector('.trip-map-note');
const say = t => { note.textContent = t || ''; note.hidden = !t; };
const map = L.map(canvas, { scrollWheelZoom: full, zoomControl: true, maxZoom: 19 }).setView([34.6655, 135.502], 13);
map.attributionControl.setPrefix(false);
const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
let tileOk = false;
const offline = () => say('The street map needs signal, so it can’t load right now. The pins, the list and the Google Maps links still work.');
tiles.on('tileload', () => { if (!tileOk) { tileOk = true; if (note.textContent.startsWith('The street map')) say(''); } });
tiles.on('tileerror', () => { if (!tileOk) offline(); });
const layer = L.layerGroup().addTo(map), markers = new Map();
let me = null, meLayer = null;
function popup(p) {
  const d = $('div', 'trip-pop');
  d.append($('strong', null, p.name), $('span', 'trip-pop-kind', KIND[p.kind]));
  if (p.rating) d.append($('span', 'trip-pop-rating', p.rating));
  if (me) d.append($('span', 'trip-pop-rating', far(map.distance(me, [p.lat, p.lng])) + ' away'));
  const a = $('a', 'trip-pop-btn', 'Details'); a.href = p.page + (p.id ? '#' + p.id : '');
  const g = $('a', 'trip-pop-btn main', 'Open in Google Maps'); g.href = p.href; g.target = '_blank'; g.rel = 'noopener';
  d.append(g, a); return d;
}
const far = m => m < 950 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : m < 20000 ? (m / 1000).toFixed(1) + ' km' : Math.round(m / 1000) + ' km';
function draw(fit) {
  layer.clearLayers(); markers.clear();
  const show = P.filter(wanted);
  show.forEach(p => {
    const icon = L.divIcon({ className: 'trip-pin trip-pin-' + p.kind, iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -12] });
    const m = L.marker([p.lat, p.lng], { icon, title: p.name, alt: p.name, zIndexOffset: p.kind === 'stay' ? 500 : 0 }).bindPopup(() => popup(p), { minWidth: 210, maxWidth: 270, autoPanPadding: [24, 24] });
    m.addTo(layer); markers.set(p, m);
  });
  if (fit) {
    let pts = show.filter(p => p.kind !== 'stay'); if (!pts.length) pts = show;
    if (pts.length) map.fitBounds(L.latLngBounds(pts.map(p => [p.lat, p.lng])), { padding: [28, 28], maxZoom: 16, animate: false });
  }
  list();
}
const rows = box.querySelector('.trip-map-list'), count = box.querySelector('.trip-map-count');
function list() {
  if (!rows) return;
  const b = map.getBounds(), from = me || map.getCenter();
  const all = P.filter(wanted), seen = all.filter(p => b.contains([p.lat, p.lng]))
    .map(p => [map.distance(from, [p.lat, p.lng]), p]).sort((x, y) => x[0] - y[0]);
  count.textContent = seen.length === all.length ? all.length + (all.length === 1 ? ' place' : ' places') : seen.length + ' of ' + all.length + ' places on this part of the map';
  rows.replaceChildren(...seen.slice(0, 40).map(([dist, p]) => {
    const li = $('li'), btn = $('button', 'trip-row'); btn.type = 'button';
    btn.append($('i', 'trip-dot trip-pin-' + p.kind), $('span', 'trip-row-name', p.name), $('span', 'trip-row-meta', KIND[p.kind] + (me ? ' · ' + far(dist) : '')));
    btn.addEventListener('click', () => {
      canvas.scrollIntoView({ block: 'center' });
      map.setView([p.lat, p.lng], Math.max(map.getZoom(), 15), { animate: false });
      markers.get(p)?.openPopup();
    });
    li.append(btn); return li;
  }));
}
if (full) {
  const ab = box.querySelector('.trip-areas'), kb = box.querySelector('.trip-kinds');
  const paint = () => {
    ab.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === area)));
    kb.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(kinds.has(b.dataset.v))));
  };
  AREAS.forEach(([v, t]) => { const b = $('button', 'trip-chip', t); b.type = 'button'; b.dataset.v = v;
    b.addEventListener('click', () => { area = v; map.closePopup(); paint(); draw(true); }); ab.append(b); });
  KINDS.forEach(([v, t]) => { const b = $('button', 'trip-chip'); b.type = 'button'; b.dataset.v = v;
    b.append($('i', 'trip-dot trip-pin-' + v), document.createTextNode(t));
    b.addEventListener('click', () => { kinds.has(v) ? kinds.delete(v) : kinds.add(v); map.closePopup(); paint(); draw(false); }); kb.append(b); });
  paint();
  requestAnimationFrame(() => { const on = ab.querySelector('[aria-pressed="true"]'); if (on) ab.scrollLeft = on.offsetLeft - ab.offsetLeft - 8; });
}
map.on('moveend', list);
draw(true);
if (navigator.onLine === false) offline();
const meBtn = box.querySelector('.trip-map-me');
meBtn?.addEventListener('click', () => {
  if (!navigator.geolocation) return say('This browser can’t share your location.');
  meBtn.disabled = true; const label = meBtn.textContent; meBtn.textContent = 'Finding you…';
  navigator.geolocation.getCurrentPosition(pos => {
    meBtn.disabled = false; meBtn.textContent = label; say('');
    me = L.latLng(pos.coords.latitude, pos.coords.longitude);
    if (meLayer) meLayer.remove();
    meLayer = L.marker(me, { icon: L.divIcon({ className: 'trip-me', iconSize: [20, 20], iconAnchor: [10, 10] }), title: 'You are here', alt: 'You are here', zIndexOffset: 1000 }).addTo(map);
    if (full) { area = me.lat < 20 ? 'sg' : 'all'; box.querySelectorAll('.trip-areas button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === area))); }
    draw(false);
    map.setView(me, 15, { animate: false }); list();
  }, err => {
    meBtn.disabled = false; meBtn.textContent = label;
    say(err.code === 1 ? 'Location is switched off for this site. Allow it in your phone’s settings and try again.' : 'Couldn’t find your location. Try again in a moment.');
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
});
window.addEventListener('pageshow', () => map.invalidateSize());
})();
