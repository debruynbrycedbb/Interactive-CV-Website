/* Home slider and page transitions.
   P is where the slider is, T is where it is heading (both in slides). M is 0 on home and 1 on a page. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s), root = document.documentElement, body = document.body;
  const NAVY = '#03203D', STONE = '#639CC5', RED = '#EB2F33', LIGHT = '#F3F7FB', WHITE = '#FFFFFF';

  /* bg = slide background, title and ink = its text, hero = the colour that wipes across when the page opens,
     name = the page's name where the title is a greeting, n = title length used to size it */
  const S = [
    { id:'about', t:'Hi, I’m Bryce', n:11, side:true, name:'About me', d:'I work in marketing and social media, and I’m <strong>well versed in AI for digital marketing and content creation</strong>. I’m looking for an internship in Barcelona.', go:'About me', bg:NAVY, title:RED, ink:WHITE, hero:RED, on:WHITE, thumbs:['slides/journey','photos/barcelona'] },
    { id:'journey', t:'Journey', d:'Eight countries on three continents, from primary school in Ghana to my master’s in Barcelona.', go:'Follow my journey', bg:LIGHT, title:NAVY, ink:NAVY, hero:NAVY, on:WHITE, thumbs:['photos/paris','photos/utrecht','photos/barcelona'] },
    { id:'experience', t:'Experience', d:'Communications and social media at ING and Oikocredit, plus my own freelance work.', go:'See my experience', bg:STONE, title:NAVY, ink:NAVY, hero:NAVY, on:WHITE, side:true, thumbs:['slides/about','photos/utrecht'] },
    { id:'websites', t:'Websites', d:'Five sites I designed, from a 3D photography globe to a racing game above the Moon.', go:'See the websites', bg:NAVY, title:STONE, ink:WHITE, hero:STONE, on:NAVY, thumbs:['sites/u9-xtreme','sites/weeknight','sites/infinite-gallery','sites/moon-racer'] },
    { id:'photography', t:'Photography', d:'Six years of taking photos, from Florence to the bush in South Africa.', go:'See the photos', bg:LIGHT, title:NAVY, ink:NAVY, hero:STONE, on:NAVY, thumbs:['photos/leopard','photos/dome','photos/falls'] },
    { id:'tiktok', t:'Social Media', d:'103.4K views in a year on @bdbmedia, the TikTok account I run for my photography.', go:'See the numbers', bg:RED, title:WHITE, ink:WHITE, hero:NAVY, on:WHITE, thumbs:['photos/market','photos/rhino','photos/florence','photos/duck'] },
    { id:'easya', t:'EasyA', d:'A plan to let a million-user Web3 app’s community lead itself. My bachelor’s project.', go:'Open case study', bg:STONE, title:NAVY, ink:NAVY, hero:RED, on:WHITE, thumbs:['slides/easya'] },
    { id:'volunteering', t:'Volunteering', d:'Fundraising, teaching and conservation in Tanzania, Thailand, Borneo and Namibia.', go:'See the projects', bg:LIGHT, title:RED, ink:NAVY, hero:RED, on:WHITE, thumbs:['photos/elephant','photos/rhino'] }
  ];
  const N = S.length, src = (p) => `assets/${p}.jpg${/slides.(experience|websites)/.test(p)?'?v=3':''}`;
  const clamp = (v,a=0,b=1) => Math.max(a, Math.min(b, v)), mix = (a,b,t) => a+(b-a)*t;
  const step = (a,b,v) => { v = clamp((v-a)/(b-a)); return v*v*(3-2*v); };
  const rgb = (h) => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
  const blend = (a,b,t) => { a = rgb(a); b = rgb(b); return a.map((v,i) => mix(v,b[i],t)); };
  const css = (c) => `rgb(${c.map(Math.round)})`;
  const ease = (t) => t < .5 ? 8*t*t*t*t : 1-8*(1-t)**4;

  /* ---------- markup ---------- */
  $('#slides').innerHTML = S.map((s,i) => `<li class="slide${s.bg===RED?' slide--bold':''}" style="--title:${s.title};--ink:${s.ink};--n:${s.n||s.t.length}"><h2>${s.t}</h2><p>${s.d}</p><a href="#/${s.id}">${s.go}<svg viewBox="0 0 28 14" aria-hidden="true"><path d="M0 7h26M20 1l6 6-6 6"/></svg></a></li>`).join('');
  $('#pics').innerHTML = S.map(s => `<img src="${src('slides/'+s.id)}" alt="">`).join('');
  $('#dots').innerHTML = S.map((s,i) => `<button type="button" aria-label="${s.name||s.t}" data-i="${i}"></button>`).join('');
  const li = [...document.querySelectorAll('.slide')], pics = [...document.querySelectorAll('#pics img')], dots = [...document.querySelectorAll('#dots button')];
  const wipe = $('#wipe'), wipeT = $('.wipe__t'), ghost = $('#ghost'), bar = $('#bar'), cover = $('#cover'), down = $('#down'), thumb = $('#thumb'), next = $('#next');

  /* ---------- layout ---------- */
  let W, H, phone, L = {};   // every picture frame is 1.6 wide to 1 high, like the website screenshots, so nothing is cut off
  function size() {
    W = root.clientWidth; H = innerHeight; phone = W < 820;
    if (phone) { const w = Math.min(W-48, H*.46); L = { x:W/2, y:H*.31, w, h:w/1.6, pitch:w*.74, pw:Math.min(W*.84,H*.6), py:H*.46 }; }
    else { const w = Math.min(H*.8, W*.4125), h = w/1.6; L = { x:W*.69, y:H*.53, w, h, pitch:h*1.14, pw:Math.min(W*.47,H*.9), py:H*.5 }; }
    wake();
  }

  /* ---------- state ---------- */
  let P = 0, T = 0, M = 0, open = null, busy = false, rise = 0, hover = 0, hoverT = 0, mx = 0, my = 0, shown = -1;
  let awake = false, prev = 0;
  const wake = () => { if (!awake) { awake = true; prev = performance.now(); requestAnimationFrame(frame); } };
  const tween = (ms, fn) => new Promise(done => {
    if (calm) { fn(1); wake(); return done(); }
    const s = performance.now(); (function go(n) { const t = clamp((n-s)/ms); fn(t); wake(); t < 1 ? requestAnimationFrame(go) : done(); })(s);
  });

  function frame(now) {
    const dt = Math.min(.05, (now-prev)/1000); prev = now;
    P = calm ? T : mix(P, T, 1-Math.exp(-dt*6.5)); if (Math.abs(T-P) < .0004) P = T;
    hover = mix(hover, hoverT, .16);
    paint();
    if (P !== T || Math.abs(hover-hoverT) > .004 || busy) requestAnimationFrame(frame); else awake = false;
  }

  function paint() {
    const i = clamp(Math.floor(P),0,N-1), j = Math.min(N-1,i+1), f = P-i, t = step(.32,.68,f), m = ease(M), scroll = open ? scrollY : 0;
    /* colours and words */
    root.style.setProperty('--bg', css(blend(S[i].bg,S[j].bg,t)));
    root.style.setProperty('--top', css(blend(S[i].ink,S[j].ink,t)));
    const hero = css(blend(S[i].hero,S[j].hero,t)); wipe.style.background = hero;
    const bw = phone ? 6 : 9; wipe.style.width = mix(bw + hover*12, W, m) + 'px';
    li.forEach((el,k) => { const d = k-P, o = 1-step(.1,.42,Math.abs(d)); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${d*46}px)`; });
    const at = Math.round(P); if (at !== shown) show(at);
    const turn = P-at; thumb.style.transform = `perspective(700px) rotateX(${-turn*178}deg)`;
    /* page header */
    ghost.style.opacity = m > .02 && !S[at].side && !phone ? 1 : 0;
    const gx = ghost.offsetLeft, pl = mix(L.x-L.w/2, W/2-L.pw/2, m), pr = pl + mix(L.w, L.pw, m);      // the outline only shows where the picture covers the title
    ghost.style.clipPath = `inset(0 ${Math.max(0, gx+ghost.offsetWidth-pr)}px 0 ${Math.max(0, pl-gx)}px)`; const ty = (phone ? H*.75 : H*.5) - scroll*.55;
    wipeT.style.transform = ghost.style.transform = `translateY(${ty}px) translateY(-50%)`;
    $('#top').style.clipPath = m > 0 ? `inset(0 0 0 ${W*m}px)` : '';
    if (open || busy) bar.style.clipPath = m < 1 ? `inset(0 ${W*(1-m)}px 0 0)` : '';
    /* pictures: flat images, the one in the middle grows into the page header */
    pics.forEach((im,k) => {
      const main = k === at, d = k-P, far = Math.abs(d), z = main ? m : 0;
      if (far > 2.3 || (!main && m >= 1) || scroll > H*1.15) { im.style.visibility = 'hidden'; return; }
      const side = S[k].side && !phone, pw = side ? W*.39 : L.pw;                                     // side: the picture stands next to the title, never over it
      const w = mix(L.w, pw, z), h = mix(L.h, pw/1.6, z), sc = mix(1-.17*Math.min(1,far), 1, z);
      const x = mix(L.x + mx*8, side ? W*.745 : W/2, z), y = mix(L.y + my*6 + d*L.pitch, L.py, z) - scroll*.62 + rise*H;
      const g = step(.12,.6,far)*(1-z), low = phone ? 1-z : 0, up = H < 700 ? .06 : 0;                 // low: on phones the words sit under the picture
      const at0 = (v) => ((v*H - y)/sc + h/2).toFixed(1) + 'px', c = im.style;                         // a height on the screen, measured inside the picture
      c.visibility = 'visible'; c.zIndex = main ? 1 : 0; c.width = w+'px'; c.height = h+'px';
      c.transform = `translate(${x-w/2}px, ${y-h/2}px) scale(${sc})`;
      c.opacity = mix(1,.5,g); c.filter = g ? `grayscale(${g})` : '';
      const fade = (g && y-h/2 < H*.2) || (low && y+h/2 > H*(.53-up)) ? `linear-gradient(rgb(0 0 0/${1-.88*g}) ${at0(.093)}, #000 ${at0(.195)}, #000 ${at0(.53-up)}, rgb(0 0 0/${1-low}) ${at0(.64-up)})` : 'none';
      c.webkitMaskImage = c.maskImage = fade;
      c.clipPath = !main && m > 0 ? `inset(0 0 0 ${Math.max(0, (W*m-x)/sc + w/2)}px)` : '';           // the colour wipes over the neighbours
    });
  }

  /* ---------- small picture, bottom left: changes by itself, like a clip ---------- */
  let clip = 0; const [ta,tb] = thumb.children;
  function show(i) {
    shown = i; clip = 0; ta.src = tb.src = src(S[i].thumbs[0]); tb.style.opacity = 0; thumb.style.borderColor = S[i].bg === RED ? WHITE : S[i].title;
    dots.forEach((d,k) => d.setAttribute('aria-current', k === i)); root.style.setProperty('--dot', S[i].bg === RED ? WHITE : S[i].title);
    wipeT.textContent = ghost.textContent = S[i].t; root.style.setProperty('--on', S[i].on); root.style.setProperty('--n', S[i].n||S[i].t.length);
  }
  if (!calm) setInterval(() => {
    const l = S[shown].thumbs; if (open || l.length < 2 || document.hidden) return;
    const was = l[clip]; clip = (clip+1) % l.length; ta.src = src(was); tb.style.transition = 'none'; tb.style.opacity = 0; tb.src = src(l[clip]);
    tb.offsetWidth; tb.style.transition = ''; tb.style.opacity = 1;
  }, 1900);

  /* ---------- moving through the slides: one gesture, one slide ---------- */
  const to = (i) => { T = clamp(i,0,N-1); wake(); };
  let base = 0, lastW = 0, lastD = 0, rest, began = 0;
  addEventListener('wheel', (e) => {
    if (open || busy) { if (busy) e.preventDefault(); return; } e.preventDefault(); if (e.ctrlKey) return;
    const n = performance.now(), dy = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? 32 : 1);
    const fresh = n-lastW > 110 || (n-began > 420 && Math.abs(dy) > Math.abs(lastD)*1.5+6);       // a new push, not the glide of the last one
    if (fresh) { base = Math.round(T); began = n; }
    lastW = n; lastD = dy;
    T = clamp(T + dy*.0016, Math.max(0,base-1), Math.min(N-1,base+1)); wake();
    clearTimeout(rest); rest = setTimeout(() => { const g = T-base; to(Math.abs(g) > .1 ? base+Math.sign(g) : base); }, 90);
  }, { passive:false });
  let drag = null;
  const home = $('#home');
  home.addEventListener('touchstart', (e) => { if (open || busy) return; drag = { y:e.touches[0].clientY, b:Math.round(T), t:performance.now() }; }, { passive:true });
  home.addEventListener('touchmove', (e) => { if (!drag) return; e.preventDefault(); T = clamp(drag.b + (drag.y-e.touches[0].clientY)/(H*.42), Math.max(-.2,drag.b-1), Math.min(N-.8,drag.b+1)); wake(); }, { passive:false });
  addEventListener('touchend', () => { if (!drag) return; const g = T-drag.b, quick = performance.now()-drag.t < 300; to(Math.abs(g) > (quick ? .06 : .28) ? drag.b+Math.sign(g) : drag.b); drag = null; });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open && !busy) { location.hash = '#/'; return; }
    if (open || busy || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = { ArrowDown:1, ArrowRight:1, PageDown:1, ArrowUp:-1, ArrowLeft:-1, PageUp:-1 }[e.key];
    if (k) { e.preventDefault(); to(Math.round(T)+k); } else if (e.key === 'Home') to(0); else if (e.key === 'End') to(N-1);
  });
  dots.forEach(d => d.addEventListener('click', () => to(+d.dataset.i)));
  addEventListener('pointermove', (e) => {
    if (open || busy || e.pointerType === 'touch') return;
    if (!calm) { mx = e.clientX/W-.5; my = e.clientY/H-.5; }
    const link = e.target.closest && e.target.closest('.slide a'); hoverT = link || onPicture(e) ? 1 : 0; home.style.cursor = onPicture(e) ? 'pointer' : ''; wake();
  });
  const onPicture = (e) => { const y = e.clientY-L.y, x = e.clientX-L.x; return Math.abs(x) < L.w*.5 && Math.abs(y) < L.h*.5; };
  home.addEventListener('click', (e) => { if (!e.target.closest('a,button') && onPicture(e) && Math.abs(P-T) < .1) location.hash = '#/' + S[Math.round(P)].id; });

  /* ---------- opening, closing and swapping pages ---------- */
  const page = (id) => document.getElementById('p-'+id);
  function reveal(i, sub) {
    open = S[i].id; body.className = body.className.replace('is-home','is-page');
    document.querySelectorAll('.page').forEach(p => p.hidden = p !== page(open));
    const n = S[(i+1)%N]; next.hidden = false; next.href = '#/'+n.id; next.style.cssText = `--c:${n.hero};--i:${n.on}`; next.children[1].textContent = n.name||n.t; next.children[2].src = src('slides/'+n.id);
    bar.hidden = false; bar.style.setProperty('--paper', getComputedStyle(page(open)).backgroundColor); bar.style.setProperty('--ink', getComputedStyle(page(open)).color);
    down.hidden = false; down.classList.add('ready'); home.inert = true; bar.querySelector('a').focus({ preventScroll:true });
    document.title = (S[i].name || S[i].t) + ' | Bryce de Bruyn';
    // Google Analytics ignores #/ addresses, so each section is counted as its own page (/experience); consent.js decides about cookies
    if (window.gtag) gtag('event', 'page_view', { page_location: location.origin + '/' + open, page_title: document.title });
    scrollTo({ top:0, behavior:'instant' }); onScroll(); dispatchEvent(new CustomEvent('page', { detail:open }));
    if (sub && document.getElementById(sub)) scrollTo({ top:document.getElementById(sub).offsetTop + H, behavior:'instant' });
  }
  async function enter(i, sub, jump) {
    busy = true; T = P = i; hoverT = 0; mx = my = 0; paint();
    down.hidden = false; down.classList.remove('ready'); bar.hidden = false; bar.classList.remove('solid');
    if (jump) M = 1; else await tween(1150, t => M = t);
    reveal(i, sub); busy = false; wake();
  }
  async function leave() {
    busy = true; if (scrollY > 4) { body.classList.add('fading'); await new Promise(r => setTimeout(r, calm?0:220)); }
    body.className = 'is-home'; open = null; scrollTo({ top:0, behavior:'instant' });
    document.querySelectorAll('.page').forEach(p => p.hidden = true); next.hidden = true; down.hidden = true; home.inert = false;
    document.title = 'Bryce de Bruyn | Marketing and social media';
    await tween(950, t => M = 1-t); bar.hidden = true; li[Math.round(T)].querySelector('a').focus({ preventScroll:true }); busy = false; wake();
  }
  async function swap(i, sub) {                                    // from one page straight to another
    busy = true; cover.style.background = S[i].hero; cover.style.display = 'block';
    await tween(650, t => cover.style.width = ease(t)*100+'%');
    T = P = i; rise = calm ? 0 : 1; show(i); reveal(i, sub); paint(); cover.style.display = 'none'; cover.style.width = 0;
    if (!sub) await tween(800, t => rise = (1-t)**4); rise = 0; busy = false; wake();
  }
  async function route(first) {
    if (busy) { queued = true; return; }
    const [id,sub] = location.hash.replace(/^#\/?/,'').split('/'), i = S.findIndex(s => s.id === id);
    if (i < 0) { if (open) await leave(); }
    else if (open === id) { const el = sub && document.getElementById(sub); scrollTo({ top: el ? el.offsetTop + H : 0, behavior: calm ? 'instant' : 'smooth' }); }
    else if (open) await swap(i, sub);
    else await enter(i, sub, first);
    if (queued) { queued = false; route(); }
  }
  let queued = false;
  addEventListener('hashchange', () => route());
  /* the same link twice (for example Contact, Contact) still scrolls */
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/"]'); if (a && a.hash === location.hash) { e.preventDefault(); route(); } });

  const onScroll = () => { if (!open) return; bar.classList.toggle('solid', scrollY > H-64); down.style.opacity = clamp(1-scrollY/(H*.12)); down.style.pointerEvents = scrollY > H*.1 ? 'none' : ''; wake(); };
  addEventListener('scroll', onScroll, { passive:true });
  down.addEventListener('click', () => scrollTo({ top:H-63, behavior: calm ? 'instant' : 'smooth' }));
  addEventListener('resize', size);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  pics.forEach(im => im.decode && im.decode().catch(() => {}));   // ready before they scroll in, so the first pass is smooth
  size(); show(0); paint(); if (location.hash.length > 2) route(true);
})();
