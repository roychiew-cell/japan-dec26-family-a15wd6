/* Saved locations only: local data, no external requests or inline styles. */
'use strict';
(async () => {
 const host = document.querySelector('[data-map]');
 if (!host) return;
 const listLink = document.querySelector('[data-pin-list-link]');
 listLink?.addEventListener('click', () => { const list = document.getElementById('saved-pins'); if (list) list.open = true; });
 const listRows = [...(document.querySelectorAll?.('[data-map-list-group]') || [])];
 const more = document.querySelector('[data-map-more]');
 const area = document.querySelector('[data-map-group]');
 let limit = 10;
 const updateList = () => { const matches = listRows.filter(row => !area || area.value === 'all' || row.dataset.mapListGroup === area.value); listRows.forEach(row => { row.hidden = !matches.includes(row) || matches.indexOf(row) >= limit; }); if (more) { more.hidden = matches.length <= limit; more.textContent = `Show all ${matches.length} places`; } };
 more?.addEventListener('click', () => { limit = listRows.length; updateList(); });
 area?.addEventListener('change', () => { limit = 10; updateList(); });
 updateList();
 const status = document.querySelector('[data-basemap-status]');
 if (status) status.textContent = '';
 try {
  const response = await fetch(`assets/${host.dataset.map}.json`);
  if (!response.ok) throw new Error('Local data unavailable');
  const {pins} = await response.json();
  const select = document.querySelector('[data-map-group]');
  const make = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
  function update() {
   const shown = pins.filter(locationPin => !select || select.value === 'all' || locationPin.group === select.value);
   for (const row of (document.querySelectorAll?.('[data-map-list-group]') || [])) row.hidden = Boolean(select && select.value !== 'all' && row.dataset.mapListGroup !== select.value);
   updateList();
   const plots = [];
   const countries = [['Japan', shown.filter(p => p.lat > 20)], ['Singapore', shown.filter(p => p.lat <= 20)]];
   for (const [country, locations] of countries) {
    if (!locations.length) continue;
    const svg = make('svg'); svg.setAttribute('viewBox','0 0 800 440'); svg.setAttribute('role','img'); svg.setAttribute('aria-label', country + ' location illustration. Use the list above for directions.');
    const panel=document.createElement('section'); const title=document.createElement('h3');title.className='map-plot-title';title.textContent=country;panel.append(title); const labels=document.createElement('div');labels.className='map-area-labels';
    const xs=locations.map(p=>p.lng), ys=locations.map(p=>p.lat);
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.max(...ys),bottom=Math.min(...ys);
    const point=p=>[90+(p.lng-left)/Math.max(right-left,0.01)*620, 100+(top-p.lat)/Math.max(top-bottom,0.01)*280];
    for(const locationPin of locations){
     const dot=make('circle'), [x,y]=point(locationPin);dot.setAttribute('cx',String(x));dot.setAttribute('cy',String(y));dot.setAttribute('r',locationPin.hotel?'8':'6');dot.setAttribute('class',locationPin.hotel?'locationPin hotel':'locationPin');dot.setAttribute('aria-hidden','true');svg.append(dot);
    }
    const groups=[...new Set(locations.map(p=>p.group))];
    // Labels use separate fixed lanes with leaders, so neighbouring cities do
    // not collide even when their geographical positions are very close.
    groups.sort((a,b)=>locations.filter(p=>p.group===a)[0].lng-locations.filter(p=>p.group===b)[0].lng);
    // A single area needs no label beside the country heading.
    // Orchestrator after S25 (1 Dec 2026): numbered areas. A number sits on each cluster in the plot and the same
    // number names the area in the legend above it. (Leader lines to a separate text row pointed at nothing.)
    const NAMES={osaka:'Osaka',ise:'Ise-Shima','ise-shima':'Ise-Shima',nagoya:'Nagoya',fuji:'Mount Fuji',yamanaka:'Lake Yamanaka',tokyo:'Tokyo',singapore:'Singapore',sg:'Singapore',road:'Road stops'};
    if(groups.length>1)groups.forEach((group,index)=>{
     const groupPins=locations.filter(p=>p.group===group);
     const pts=groupPins.map(point);const x=pts.reduce((t,q)=>t+q[0],0)/pts.length;const y=Math.min(...pts.map(q=>q[1]));
     const number=make('text');number.textContent=String(index+1);number.setAttribute('x',String(x));number.setAttribute('y',String(Math.max(y-16,34)));number.setAttribute('class','area-number');number.setAttribute('aria-hidden','true');svg.append(number);
     const label=document.createElement('span');const badge=document.createElement('b');badge.textContent=String(index+1);label.append(badge,' ',NAMES[group]||group);labels.append(label);
    });panel.append(labels);panel.append(svg);plots.push(panel);
   }
   host.replaceChildren(...plots);
   const count=document.querySelector('[data-map-count]'); if(count)count.textContent=`${shown.length} ${shown.length === 1 ? 'pin' : 'pins'}`;
  }
  select?.addEventListener('change',update); update();
 } catch (_) { host.textContent='Saved locations could not load. Use the saved-place list above.'; }
})();
