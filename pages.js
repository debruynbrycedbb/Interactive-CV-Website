/* The journey map and the TikTok dots. */
(() => {
  const $ = (s) => document.querySelector(s), NAVY = '#03203D', STONE = '#639CC5', RED = '#EB2F33';
  const STOPS = [
    { iso:'710', n:'South Africa', y:'2001 to 2005', at:[28.05,-26.2], look:[25,-29], z:2.1, items:[['Born here','']] },
    { iso:'288', n:'Ghana', y:'2005 to 2010', at:[-.19,5.6], look:[-1.2,7.9], z:4, items:[['Primary school','Lincoln International Community School']] },
    { iso:'834', n:'Tanzania', y:'2010 to 2013', at:[39.21,-6.79], look:[35,-6.4], z:2.8, items:[['Secondary school','International School of Tanganyika'],['Charcoal Eradication Project','Led the fundraising and a deforestation exhibition']] },
    { iso:'702', n:'Singapore', y:'2013 to 2017', at:[103.82,1.35], look:[103.6,3.2], z:5, items:[['Secondary school','International School of Singapore'],['Volunteering nearby','Elephant rehabilitation in Thailand and reforestation in Borneo']] },
    { iso:'250', n:'France', y:'2017 to 2019', at:[2.35,48.86], look:[2.4,46.7], z:3.1, items:[['IB Diploma','International School of Paris'],['A month in Namibia','Raised funds, expanded a library and taught English and maths']] },
    { iso:'528', n:'Netherlands', y:'2019 to 2025', at:[5.12,52.09], look:[5.3,52.2], z:8.6, items:[["Bachelor's in Creative Business",'HU University of Applied Sciences, Utrecht'],['Oikocredit','Communications and Social Media Intern'],['ING','Communications Intern, Financial Department'],['EasyA','Community strategy for a Web3 education app']] },
    { iso:'826', n:'England', y:'2021 to 2022', at:[-1.09,50.8], look:[-2,53.2], z:4, items:[['Film and photography','Additional studies at the University of Portsmouth']] },
    { iso:'724', n:'Spain', y:'2026 to 2027', at:[2.17,41.39], look:[-2.6,40.2], z:3.4, items:[["Master's in Marketing and Social Media Management",'Marketing AI, at La Salle BCN in Barcelona. I am studying this now.']] }
  ];
  const N = STOPS.length;
  $('#stops').innerHTML = STOPS.map(s => `<li><p>${s.y}</p><h3>${s.n}</h3><ul>${s.items.map(([a,b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></li>`).join('');
  const li = [...$('#stops').children], cv = $('#map'), x = cv.getContext('2d');
  const prep = (w) => topojson.feature(w, w.objects.countries).features.filter(f => f.id !== '010').map(f => { const c = d3.geoCentroid(f), b = d3.geoBounds(f); return { f, id:String(f.id).padStart(3,'0'), c, r:Math.max(d3.geoDistance(c,b[0]), d3.geoDistance(c,b[1])) }; });
  let FINE, COARSE, W = 0, H = 0, D = 1, last = -1, live = false;
  const proj = d3.geoOrthographic().clipAngle(90).precision(.4), path = d3.geoPath(proj, x), ease = d3.easeCubicInOut, clamp = v => Math.max(0,Math.min(1,v));
  const LEGS = STOPS.slice(0,-1).map((s,i) => { const n = STOPS[i+1], d = d3.geoDistance(s.look,n.look); return { look:d3.geoInterpolate(s.look,n.look), line:d3.geoInterpolate(s.at,n.at), dip:Math.min(0, Math.log(.62/d)-(Math.log(s.z)+Math.log(n.z))/2) }; });
  function size() { if (!live) return; D = Math.min(devicePixelRatio||1,2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W*D; cv.height = H*D; last = -1; tick(); }
  function draw(p) {
    const i = Math.min(N-1,Math.floor(p)), t = i < N-1 ? ease(clamp((p-i-.25)/.6)) : 0, a = STOPS[i], b = STOPS[Math.min(N-1,i+1)], leg = LEGS[i];
    const look = t ? leg.look(t) : a.look, z = t ? Math.exp(Math.log(a.z)*(1-t)+Math.log(b.z)*t+leg.dip*4*t*(1-t)) : a.z, near = t < .5 ? a : b, R = Math.min(W,H)*.9*z, cx = W/2, cy = H/2;
    const view = Math.asin(Math.min(1,Math.hypot(cx,cy)/R))+.06;
    x.setTransform(D,0,0,D,0,0); x.fillStyle = NAVY; x.fillRect(0,0,W,H);
    proj.scale(R).translate([cx,cy]).rotate([-look[0],-look[1]]).clipExtent([[-20,-20],[W+20,H+20]]);
    const set = (z < (t > 0 && t < 1 ? 3 : 1.8) ? COARSE : FINE).filter(o => d3.geoDistance(look,o.c)-o.r < view);
    x.beginPath(); set.forEach(o => path(o.f)); x.fillStyle = '#1F4B74'; x.fill(); x.strokeStyle = NAVY; x.lineWidth = 1; x.stroke();
    set.forEach(o => { const k = STOPS.findIndex(s => s.iso === o.id); if (k < 0 || k > i+(t>.5?1:0)) return; x.beginPath(); path(o.f); x.fillStyle = STOPS[k] === near ? RED : STONE; x.fill(); x.stroke(); });
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineCap = 'round';
    for (let k=0;k<=Math.min(i,N-2);k++) { const e = k < i ? 1 : t; if (!e) continue; x.beginPath(); path({ type:'LineString', coordinates:d3.range(0,1.0001,.04).map(u => LEGS[k].line(u*e)) }); x.stroke(); }
    STOPS.forEach((s,k) => { if (k > i+(t>.97?1:0) || d3.geoDistance(look,s.at) > 1.5) return; const q = proj(s.at); if (!q) return; const on = s === near; x.beginPath(); x.arc(q[0],q[1],on?8:5,0,7); x.fillStyle = '#fff'; x.fill(); if (on && s.iso === '702') { x.beginPath(); x.arc(q[0],q[1],24,0,7); x.strokeStyle = RED; x.lineWidth = 4; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 3; } });
    const at = STOPS.indexOf(near); li.forEach((el,k) => el.classList.toggle('on', k === at));
  }
  function tick() {
    if (!live) return; const small = innerWidth < 820, line = small ? innerHeight*.68 : innerHeight*.5, ref = r => small ? r.top : r.top+r.height/2; let p = 0;
    for (let k=0;k<N;k++) { const r = li[k].getBoundingClientRect(), mid = ref(r); if (mid <= line) { const nx = li[k+1] && li[k+1].getBoundingClientRect(); p = nx ? k+clamp((line-mid)/(ref(nx)-mid)) : k; } }
    if (Math.abs(p-last) < .0005) return; last = p; draw(p);
  }
  let q = false; addEventListener('scroll', () => { if (live && !q) { q = true; requestAnimationFrame(() => { q = false; tick(); }); } }, { passive:true });
  addEventListener('resize', size);

  /* 1,034 dots, one per 100 views */
  const svg = $('#views');
  function dots() {
    const rows = innerWidth < 760 ? 34 : 14, cols = Math.ceil(1034/rows); let s = '';
    for (let k=0;k<1034;k++) { const c = k < 51 ? RED : k === 51 ? '#fff' : k === 52 ? STONE : '#23486C'; s += `<circle cx="${Math.floor(k/rows)*10+4}" cy="${(k%rows)*10+4}" r="3.4" fill="${c}"/>`; }
    svg.setAttribute('viewBox', `0 0 ${cols*10-2} ${rows*10-2}`); svg.innerHTML = s;
  }
  matchMedia('(max-width:759px)').addEventListener('change', dots);
  const seen = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin:'0px 0px -12% 0px' });
  document.querySelectorAll('.tt__n,.bars,.shots a,.jobs article').forEach(e => seen.observe(e));

  addEventListener('page', (e) => {
    live = e.detail === 'journey';
    if (live) { FINE ||= prep(window.WORLD); COARSE ||= prep(window.WORLD110); requestAnimationFrame(size); }
    if (e.detail === 'tiktok' && !svg.childElementCount) dots();
  });
  if (document.body.classList.contains('is-page')) dispatchEvent(new CustomEvent('page', { detail: location.hash.replace(/^#\/?/,'').split('/')[0] }));
})();
