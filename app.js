/* The page around sim.js: the car, the Samsonix Pro Cam screens, the memory card. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), S = window.CameraSim;
  let sim = S.create(), s = sim.s;
  const asked = new URLSearchParams(location.search).get('lang');
  const ui = { lang: ['he', 'ru', 'en'].includes(asked) ? asked : 'he', night: false, speed: 1, sound: true, page: 'home', lens: 'front', view: 'grid', folder: 'normal', play: null, sheet: null, mic: true, toast: '' };
  const t = (k, v) => window.TEXT(k, ui.lang).replace(/\{(\w+)\}/g, (m, x) => v?.[x] ?? m);
  let start = new Date(), tour = null; // tour: the running scenario
  const COLOR = { normal: '#2ecc71', event: '#e53935', parking: '#fdc62d', photo: '#2286e6' };
  const I = {
    back: 'M19 12H5M12 5l-7 7 7 7', play: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM10 8.5v7l5.500-3.500z', files: 'M4 7v13h13M8 4h12v12H8zM12.500 7.500v5l4-2.500z', set: 'M4 7h9M17 7h3M15 5v4M4 12h3M11 12h9M9 10v4M4 17h9M17 17h3M15 15v4', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4', plus: 'M12 5v14M5 12h14', dots: 'M12 5v.01M12 12v.01M12 19v.01', photo: 'M4 7h4l1.500-2h5L16 7h4v12H4zM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', stop: 'M8 8h8v8H8z', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', line: 'M3 16l5-6 4 4 4-7 5 4', next: 'M9 5l7 7-7 7', home: 'M4 11l8-7 8 7v9H4zM9 20v-6h6v6', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 21c0-4 3-6 7-6s7 2 7 6', live: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', none: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM6.500 6.500l11 11', pause: 'M9 6v12M15 6v12', go: 'M8 5l11 7-11 7z', finger: 'M9 11V5a2 2 0 0 1 4 0v6l5 1.500V17l-2 4h-6l-4-6 1.500-1.500z', again: 'M5 12a7 7 0 1 0 2-5L5 9M5 4v5h5', x: 'M6 6l12 12M18 6L6 18', up: 'M6 15l6-6 6 6', ask: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.8v.1', lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3', hd: 'M4 5h16v14H4zM8 9v6M8 12h3M11 9v6M14 9v6h1.5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2z', flip: 'M8 20V5M5 8l3-3 3 3M16 4v15M13 16l3 3 3-3', rate: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3.5 3.5', bang: 'M12 2l2.500 6 6-2-3 5.500 5 3.500-6 1 .5 6-5-4-5 4 .5-6-6-1 5-3.500-3-5.500 6 2z', wifi: 'M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0M9.500 16.500a4 4 0 0 1 5 0M12 20v.01', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5', moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z', snd: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6', mute: 'M4 10v4h4l5 4V6L8 10zM16 10l5 4M21 10l-5 4', car: 'M4 16v-4l2-5h12l2 5v4zM7 16v2M17 16v2M7 13h.01M17 13h.01', gs: 'M8 5h8v14H8zM4 9v6M20 9v6', park: 'M8 20V4h5a4.500 4.500 0 0 1 0 9H8', hour: 'M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9', batt: 'M3 8h16v9H3zM21 11v3M10 10l-2 3h4l-2 3', loop: 'M5 12a7 7 0 0 1 12-5l2 2M19 12a7 7 0 0 1-12 5l-2-2M19 4v5h-5M5 20v-5h5',
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  const two = (n) => String(n).padStart(2, '0');
  const clock = (sec) => { const d = new Date(+start + sec * 1000); return [`${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`]; };
  const at = (sec) => clock(sec)[1];
  const mmss = (n) => { n = Math.max(0, Math.ceil(n)); return (n >= 3600 ? Math.floor(n / 3600) + ':' : '') + two(Math.floor(n / 60) % 60) + ':' + two(n % 60); };
  const film = (kind, night) => 'media/' + { drive: 'drive-front', rear: 'drive-rear', parked: 'parked', lapse: 'lapse', parkhit: 'parkhit', drivehit: night ? 'drive-front' : 'drivehit' }[kind] + (night ? '-night' : '-day');
  const clipFilm = (c) => film(c.kind === 'drive' && c.folder === 'event' && !c.byKey ? 'drivehit' : c.kind, c.night);
  const online = () => s.wifi && s.mode === 'drive';
  const pressed = (on) => `aria-pressed="${!!on}"`;

  /* ---- phone: the page is one fixed screen, the same nodes in other places ---- */
  const phone = matchMedia('(max-width:700px),(max-height:500px)');
  function place() {
    document.body.classList.toggle('phone1', phone.matches); closePop();
    (phone.matches ? $('more') : document.querySelector('main')).append($('card')); (phone.matches ? $('scene') : document.querySelector('main')).append($('tour'));
    if (phone.matches) $('more').append($('site')); else document.querySelector('footer').before($('site'));
    screenKey = ''; texts();
  }
  let popFrom = null, popKind = '';
  function openPop(kind) { // bottom sheets: more, force, start, lang
    popFrom = document.activeElement; popKind = kind; ui.note = null; $('shade').hidden = false; drawPop(); $('pop').focus({ preventScroll: true });
  }
  function drawPop() {
    if (!popKind) return; const p = $('pop'), title = { more: 'moreBtn', force: 'strength', start: 'tours', lang: 'langName' }[popKind]; p.setAttribute('aria-label', t(title));
    $('shade').dataset.k = popKind; if (popKind === 'more' && p.contains($('more'))) { p.querySelector('h2').textContent = t(title); return; }
    p.innerHTML = `<div class="ph"><h2>${t(title)}</h2><button data-p="x" aria-label="${t('close')}">${ic('x')}</button></div>`;
    if (popKind === 'more') p.append($('more'));
    if (popKind === 'force') p.insertAdjacentHTML('beforeend', `<div class="str six">${[0, 1, 2, 3, 4, 5].map((n) => `<button data-p="force" data-v="${n}" ${pressed(+$('strength').value === n)}>${t('h' + n)}</button>`).join('')}</div>`);
    if (popKind === 'lang') p.insertAdjacentHTML('beforeend', `<div class="big">${[['he', 'עברית'], ['ru', 'Русский'], ['en', 'English']].map(([l, n]) => `<button data-p="lang" data-v="${l}" ${pressed(ui.lang === l)}>${n}</button>`).join('')}</div>`);
    if (popKind === 'start') p.insertAdjacentHTML('beforeend', `<div class="big">${Object.keys(window.TOURS).map((k) => `<button data-p="tour" data-v="${k}">${ic(TOUR_ICON[k])}${t('t_' + k)}</button>`).join('')}<button data-p="x" class="plain">${t('self')}</button></div><p class="fwl">${fwLine()}</p>`);
  }
  function closePop() {
    if (!popKind) return; if (popKind === 'more') $('panel').append($('more')); popKind = ''; $('pop').innerHTML = ''; $('shade').hidden = true;
    try { localStorage.setItem('seen', '1'); } catch { /* private mode: the start sheet comes again */ }
    popFrom?.focus({ preventScroll: true });
  }
  $('shade').onclick = (e) => {
    if (e.target === $('shade')) return closePop(); const b = e.target.closest('[data-p]'); if (!b) return; const v = b.dataset.v;
    closePop(); if (b.dataset.p === 'force') { $('strength').value = v; paint(); } if (b.dataset.p === 'lang') setLang(v); if (b.dataset.p === 'tour') playTour(v);
  };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
  const TOUR_ICON = { drive: 'car', park: 'park', battery: 'batt', button: 'finger' };

  /* ---- sounds of the camera ---- */
  // One player for the whole page: a new prompt, a scenario, the mute button or a hidden tab stops the old one, also one still waiting.
  const player = new Audio(), others = window.BroadcastChannel ? new BroadcastChannel('r588-voice') : null;
  const hush = () => { for (const p of s.prompts) if (p.from <= s.t) p.done = true; player.pause(); };
  const voice = (n) => {
    player.pause(); if (!ui.sound || ui.speed > 10 || document.hidden) return;
    player.src = `audio/${n}.mp3`; player.load(); others?.postMessage('stop');
    player.play().catch(() => {});
  };
  // The camera speaks by its own clock (sim.js); a prompt the clock has jumped over is dropped, never played late.
  const runCues = () => { const due = s.prompts.filter((p) => !p.done && p.from <= s.t); for (const p of due) p.done = true; const p = due.at(-1); if (p && !skip && s.t - p.from <= 1.2) voice(p.name); };
  if (others) others.onmessage = hush;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  /* ---- car ---- */
  /* The car acts at once, whatever the camera does; then the page says what the camera did. */
  function ignition(on) { if (sim.setIgnition(on) === 'unknown') tell({ k: 'notShown' }); }
  let ear; // the knock itself; the camera's voice and beep have their own player
  function knock() {
    const A = window.AudioContext; if (!A || !ui.sound || document.hidden) return;
    ear ??= new A(); ear.resume?.(); const o = ear.createOscillator(), g = ear.createGain(), n = ear.currentTime;
    o.frequency.setValueAtTime(110, n); o.frequency.exponentialRampToValueAtTime(40, n + 0.12); g.gain.setValueAtTime(0.5, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.15); o.connect(g).connect(ear.destination); o.start(n); o.stop(n + 0.16);
  }
  function hit() {
    for (const el of [$('scene'), document.querySelector('.pic')]) if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    const n = +$('strength').value, r = sim.hit(n); knock(); meterHit(n, r); runCues();
    if (['speaking', 'unknown'].includes(r)) tell({ k: r === 'unknown' ? 'notShown' : 'l_hit_speaking' });
    else if (ui.page !== 'gs' && ['weak', 'missed'].includes(r)) tell(r === 'weak' ? { k: 'l_hit_weak', a: online() ? 'change' : '' } : { k: 'l_hit_' + r });
    paint();
  }

  /* ---- the button on the camera: press, hold, let go ---- */
  let held = null; // { at, raf }
  const heldFor = () => (performance.now() - held.at) / 1000;
  function keyDown(auto) { if (held || (tour && !auto)) return; held = { at: performance.now(), auto }; $('key').classList.add('down'); keyTick(); }
  function keyTick() {
    if (!held) return; const n = heldFor(), max = S.RULES['key.auto'], z = sim.keyZone(n), h = $('hold');
    h.hidden = false; h.dataset.z = z; $('holdSec').textContent = n.toFixed(1); $('holdDo').textContent = t('hold_' + z); $('holdBar').style.width = Math.min(100, n / max * 100) + '%';
    if (n > (held.auto || max)) return keyUp(); held.raf = requestAnimationFrame(keyTick);
  }
  function keyStop() { if (held) cancelAnimationFrame(held.raf); held = null; $('hold').hidden = true; $('key').classList.remove('down'); }
  function keyUp() {
    if (!held) return; const n = heldFor(); keyStop(); const r = sim.button(n); runCues();
    tell({ k: { wifiOn: s.car.key ? 'l_wifiOn' : 'wifiPark', wifiOff: 'l_wifiOff', unknown: 'notShown' }[r] || 'l_key_' + r }); paint();
  }
  const key = $('key');
  key.onpointerdown = (e) => { if (e.button) return; e.preventDefault(); key.focus({ preventScroll: true }); key.setPointerCapture(e.pointerId); keyDown(); };
  key.onpointermove = (e) => { if (!held) return; const b = key.getBoundingClientRect(), m = 14; if (e.clientX < b.left - m || e.clientX > b.right + m || e.clientY < b.top - m || e.clientY > b.bottom + m) keyStop(); };
  key.onpointerup = keyUp; key.onpointercancel = keyStop; key.onblur = keyStop; key.oncontextmenu = (e) => e.preventDefault();
  key.onkeydown = (e) => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) keyDown(); } else if (e.key === 'Escape') keyStop(); };
  key.onkeyup = (e) => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); keyUp(); } };
  addEventListener('blur', () => { if (!held?.auto) keyStop(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && !held?.auto) keyStop(); });

  let skip = null; // the visitor shortens a wait of the camera: at most 1.5 s of fast time
  let noteTimer;
  function tell(note) { if (tour) return; ui.note = note; clearTimeout(noteTimer); noteTimer = setTimeout(() => { ui.note = null; paint(); }, note.id ? 7000 : 4000); }
  function paintNote() {
    const n = tour ? null : ui.note, b = $('note'); b.hidden = !n; if (!n) return;
    const h = `<span>${t(n.k)}</span>${n.a ? `<b>${t(n.a)}</b>` : ''}`; if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; }
  }
  $('note').onclick = () => {
    const n = ui.note; ui.note = null;
    if (n?.a === 'open' && online() && s.clips.some((c) => c.id === n.id)) { go('files'); ui.folder = 'event'; ui.view = 'grid'; ui.play = n.id; }
    if (n?.a === 'change' && online()) { go('settings'); ui.sheet = s.mode === 'drive' ? 'driving' : 'parking'; } paint();
  };
  let lastClip = 0;
  function watchClips() { // a finished emergency clip is announced once
    const c = s.clips.filter((x) => x.folder === 'event').at(-1); if (!c || c.id <= lastClip) return; lastClip = c.id;
    if (ui.speed <= 60) tell({ k: 'saved', a: online() ? 'open' : 'viewHow', id: c.id });
  }
  const leaving = () => s.car.key && ['lapse', 'event', 'wakeclip'].includes(s.mode);
  function shown() { // mode as the visitor reads it
    if (leaving()) return 'leaving';
    if (s.mode === 'drive') return s.clip && s.clip.folder === 'event' ? 'driveEvent' : s.car.key ? (s.album ? 'album' : 'drive') : 'delay';
    return s.mode;
  }
  function left() {
    if (leaving()) return S.RULES['on.delay'] - s.on;
    if (s.clip && s.clip.stopAt) return s.clip.stopAt - s.t;
    if (s.mode === 'drive' && !s.car.key) return S.RULES['off.delay'] - s.off % S.RULES['off.delay'];
    if (s.mode === 'lapse') return s.lapseLeft;
    return ['wake', 'closing'].includes(s.mode) || (s.mode === 'boot' && s.from !== 'off' && s.from !== 'reset') ? s.left : null;
  }
  const setFilm = (v, name) => { if (v.dataset.f === name) return; v.dataset.f = name; v.poster = name + '.jpg'; v.src = name + '.mp4'; };
  const run = (v, go) => { if (go && v.paused) v.play().catch(() => {}); else if (!go && !v.paused) v.pause(); };

  let logLen = -1, screenKey = '';
  function paint() {
    const m = shown(), road = $('road');
    setFilm(road, film(s.car.key ? 'drive' : 'parked', ui.night)); road.playbackRate = ui.speed > 1 ? 3 : 1; run(road, road.offsetParent !== null && !tour?.paused);
    $('stTitle').textContent = skip ? '▶▶ ' + t('fast') : t('m_' + m); $('stText').textContent = t('d_' + m + (['sleep', 'lapse'].includes(m) && s.set.parking === 'OFF' ? 'Off' : m === 'boot' && s.from === 'off' ? 'Off' : m === 'boot' && s.from === 'reset' ? 'Reset' : '')); $('stV').textContent = s.car.volts.toFixed(1) + ' V'; const n = left(); $('stTime').textContent = n == null ? '' : mmss(n);
    $('state').dataset.c = { drive: 'rec', driveEvent: 'rec', leaving: 'rec', event: 'rec', wakeclip: 'rec', delay: 'rec', lapse: 'lapse', sleep: 'sleep', off: 'off' }[m] || 'wait';
    $('led').className = m === 'driveEvent' || m === 'event' || m === 'wakeclip' ? 'ev' : ['sleep', 'off'].includes(m) ? '' : 'on';
    $('ign').setAttribute('aria-pressed', s.car.key); $('ign').setAttribute('aria-label', t('ign') + ': ' + t(s.car.key ? 'on' : 'off'));
    $('v').value = s.car.volts; $('vNow').textContent = s.car.volts.toFixed(2) + ' V'; $('hitName').textContent = t('h' + $('strength').value); const fh = `<small>${t('force')}</small><b>${t('h' + $('strength').value)}</b>`; if ($('force').dataset.h !== fh) { $('force').dataset.h = fh; $('force').innerHTML = fh; }
    const collapsed = phone.matches && !tour && (['live', 'gs', 'settings'].includes(ui.page) || (innerHeight < 600 && ui.page !== 'home')) && innerHeight > innerWidth; document.body.classList.toggle('thin', collapsed); document.body.dataset.page = ui.page; document.body.classList.toggle('lowv', ['lapse', 'event'].includes(s.mode) && s.car.volts <= S.RULES['battery.trip'][s.set.battery]);
    if (!tour) watchClips(); paintNote();
    $('low').hidden = !(['lapse', 'event'].includes(s.mode) && s.car.volts <= S.RULES['battery.trip'][s.set.battery]);
    $('state').classList.toggle('can', canSkip());
    const now = s.log.length + (s.log.at(-1)?.t || 0) + ui.lang;
    if (now !== logLen) { logLen = now; $('log').innerHTML = s.log.slice(-40).reverse().map((l) => `<li><time dir="ltr">${at(l.t)}</time><span>${t('l_' + l.k)}</span></li>`).join(''); }
    const count = (f) => s.clips.filter((c) => c.folder === f).length;
    const fk = ui.lang + ['normal', 'event', 'parking'].map(count); if ($('folders').dataset.k !== fk) { $('folders').dataset.k = fk; $('folders').innerHTML = ['normal', 'event', 'parking'].map((f) => `<div class="folder" style="--c:${COLOR[f]}"><b>${count(f)}</b><span>${t(f)}</span></div>`).join(''); }
    for (const c of s.clips) c.night ??= ui.night;
    if (!online() && ui.page !== 'home') { go('home'); return; }
    const key = JSON.stringify([phone.matches, ui.lang, ui.page, ui.lens, ui.view, ui.folder, ui.play, ui.sheet, gsKey(), ui.toast, ui.night, online(), s.set, ['files', 'gs'].includes(ui.page) ? s.clips.length : 0]);
    if (key !== screenKey) { screenKey = key; const top = $('screen').querySelector('.body')?.scrollTop || 0; const was = $('screen').querySelector('.pic video'); $('screen').innerHTML = bar() + SCREENS[ui.page]() + (ui.sheet ? sheet() : '') + (ui.toast ? `<div class="toast">${ui.toast}</div>` : '');  const now = $('screen').querySelector('.pic video'); if (was && now && was.dataset.src === now.dataset.src) { now.replaceWith(was); was.play().catch(() => {}); } // the picture goes on
     const b = $('screen').querySelector('.body'); if (b) b.scrollTop = top; const f = $('screen').querySelector('video[data-src]'); if (f) setFilm(f, f.dataset.src); }
    paintMeter();
    const osd = $('screen').querySelector('.osd span'), lv = $('screen').querySelector('video');
    if (osd && !ui.play) osd.textContent = clock(s.t).join(' ') + '   ' + s.car.volts.toFixed(1) + 'V';
    if (lv) { run(lv, lv.offsetParent !== null && !tour?.paused); if (!ui.play && ui.lens === 'front' && road.offsetParent && Math.abs(lv.currentTime - road.currentTime) > 0.3) lv.currentTime = road.currentTime; }
  }

  /* ---- Samsonix Pro Cam ---- */
  const bar = () => ''; // the status bar is part of each screen
  const status = () => { const c = at(s.t).slice(0, 5); return `<div class="sb"><span>${c}</span><i>${online() ? 'Wi-Fi' : ''}</i></div>`; };
  const PRE = S.LEVELS.defaults, FW = S.LEVELS.firmware, fwLine = () => t('fw', { f: `\u2066${FW}\u2069` });
  const head = (title, extra = '', sub = '') => `<div class="bar"><button class="back" data-a="back" aria-label="←">${ic('back')}</button><h3>${title}${sub && `<small>${sub}</small>`}</h3>${extra}</div>`;
  const inHead = (html) => phone.matches ? [html, ''] : ['', html]; // on a phone a switch sits in the title line
  const osd = (text) => `<div class="osd"><b>samsonix</b><span>${text}</span></div>`;
  const val = (k, v) => k === 'battery' ? (ui.lang === 'ru' ? v.replace('.', ',').replace('V', ' В') : v.replace('V', ' V')) : /^\d$/.test(v) ? v : t('v_' + v);
  const fixed = (icon, name, end, lock) => `<button class="row" data-a="only">${ic(icon)}<span>${t('s_' + name)}</span>${end}${ic(lock ? 'lock' : 'next')}</button>`; // shown as in the app, not simulated
  const flick = (icon, name, on) => `<button class="row" data-a="only">${ic(icon)}<span>${t('s_' + name)}</span><i class="flick${on ? ' on' : ''}"></i></button>`;
  const SCREENS = {
    home: () => `<div class="body home">${status()}<div class="bar"><h3>${t('device')}</h3></div>
      <div class="dev" ${online() ? '' : 'data-off'}><img src="media/r588.webp" alt="R588"><div class="dv"><h4>R588</h4><p>Samsonix · <bdi dir="ltr">${FW}</bdi></p><p class="${online() ? 'g' : ''}">● ${t(online() ? 'conn' : 'noconn')}</p><p class="br">${t('active')}</p></div>
      ${online() ? `<button class="main" data-a="live">${ic('play')}${t('live')}</button>` : ''}<div class="two"><button data-a="files">${ic('files')}${t('files')}</button><button data-a="settings">${ic('set')}${t('settings')}</button></div><p class="mine">${t('mine')}</p></div></div>
      <div class="bn"><div class="a">${ic('home')}${t('nDev')}</div><div>${ic('files')}${t('nGal')}</div><div>${ic('user')}${t('nAcc')}</div></div>`,
    live: () => `<div class="dark">${status()}${head('R588')}<div class="pic"><video muted playsinline loop data-src="${film(ui.lens === 'rear' ? 'rear' : s.car.key ? 'drive' : 'parked', ui.night)}" poster="${film(ui.lens === 'rear' ? 'rear' : s.car.key ? 'drive' : 'parked', ui.night).replace('.mp4', '.jpg')}"></video>${osd('')}</div>
      <div class="tags"><span class="r">REC</span><span>${t(ui.lens)}</span></div><div class="sw"><button data-a="lens" data-v="front" ${pressed(ui.lens === 'front')}>${t('front')}</button><button data-a="lens" data-v="rear" ${pressed(ui.lens === 'rear')}>${t('rear')}</button></div>
      <div class="ctl"><button data-a="photo" aria-label="${t('aPhoto')}">${ic('photo')}</button><span class="recb"><button data-a="only" class="rec" aria-label="${t('aStop')}">${ic('stop')}</button><small>${t('rec')}</small></span><button data-a="only" class="mic" aria-label="${t('aMic')}">${ic('mic')}</button></div>
      <div class="two"><button data-a="files">${ic('files')}${t('files')}</button><button data-a="settings">${ic('set')}${t('settings')}</button></div></div>`,
    files: () => {
      const all = s.clips.filter((c) => c.folder === ui.folder).slice(-60).reverse(), p = ui.play ? s.clips.find((c) => c.id === ui.play) : ui.view === 'timeline' && s.clips.at(-1);
      const pic = p ? `<div class="pic">${p.folder === 'photo' ? `<img src="${clipFilm(p)}.jpg" alt="">` : `<video muted playsinline loop data-src="${clipFilm(p)}" poster="${clipFilm(p).replace('.mp4', '.jpg')}"></video>`}${osd(clock(p.start).join(' '))}</div><p class="fh" style="padding-top:8px">${t(p.folder)} · <span dir="ltr">${at(p.start)}</span>${p.folder === 'photo' ? '' : ` · <span dir="ltr">${mmss(playTime(p))}</span>`}</p>` : '';
      const [up, down] = inHead(`<div class="pill"><button data-a="view" data-v="grid" ${pressed(ui.view === 'grid')} aria-label="${t('grid')}">${ic('grid')}<span>${t('grid')}</span></button><button data-a="view" data-v="timeline" aria-label="${t('timeline')}" ${pressed(ui.view === 'timeline')}>${ic('line')}<span>${t('timeline')}</span></button></div>`);
      return `${status()}${head(t('files'), up)}<div class="body">${down && `<div class="fh">R588 · ${nFiles(ui.view === 'timeline' ? s.clips.length : s.clips.filter((c) => c.folder === ui.folder).length)}</div>`}${down}
        ${pic}${ui.view === 'grid' ? `<div class="ft">${['normal', 'event', 'parking', 'photo'].map((f) => `<button data-a="folder" data-v="${f}" ${pressed(ui.folder === f)}>${t(f)}</button>`).join('')}</div><div class="fh paused">${t('paused')}</div>
        ${all.length ? [...new Set(all.map((c) => dayOf(c.start)))].map((d) => `<p class="day">${dayName(d)}</p><div class="g3">${all.filter((c) => dayOf(c.start) === d).map((c) => `<button class="th" data-a="play" data-v="${c.id}" style="--c:${COLOR[c.folder]}" aria-label="${at(c.start)}"><img src="${clipFilm(c)}.jpg" alt=""><span dir="ltr">${c.folder === 'photo' ? '' : '▶ '}${at(c.start)}</span><i></i></button>`).join('')}</div>`).join('') : `<p class="fh" style="padding:40px">${t('empty')}</p>`}` : `<div class="fh paused">${t('paused')}</div>${strip()}`}</div>`;
    },
    settings: () => `${status()}${head(t('camSet'), '', `R588 · ${t('nSet')} · <bdi dir="ltr">${FW}</bdi>`)}<div class="body"><div class="fh" style="text-align:start;padding-inline:16px">${t('applied')}</div>
      <div class="gh">${t('gVideo')}</div>${fixed('hd', 'resolution', `<em dir="ltr">${PRE.resolution.replace('+', ' + ').replace('P', 'p')}</em>`, true)}${row('loop', 'loop')}${flick('mic', 'audio', true)}${fixed('snd', 'volume', `<em>${t('v_' + PRE.volume)}</em>`)}${flick('flip', 'flip', false)}
      <div class="gh">${t('gAdv')}</div>${row('driving', 'car')}<button class="row" data-a="gs">${ic('gs')}<span>${t('gs')}</span>${ic('next')}</button>
      <div class="gh">${t('gPark')}</div>${row('lapse', 'hour')}${fixed('rate', 'rate', `<em dir="auto">${parseInt(PRE.rate) + ' ' + t('fps')}</em>`)}${row('parking', 'park')}
      <div class="gh">${t('gGen')}</div>${row('battery', 'batt')}</div>`,
    gs: () => {
      const set = s.set.driving, off = set === 'OFF', [saved, other] = savedClips(), res = gs.result;
      const mark = (l) => `<b class="${set === l ? 'on' : ''}" style="left:${scaleAt(TH[l - 1]) * 100}%">${l}</b>`;
      return `${status()}${head(t('gs'))}<div class="body gs"><div class="gst" role="status">${ic('ask')}<span></span><em></em></div>
        <p class="note">${t('srcNote')}</p><h5>${t('savedN', { n: saved })}</h5>${other ? `<p class="note">${t('unlinked', { n: other })}</p>` : ''}<p class="note">${t('clipNote')}</p>
        <div class="lv" dir="ltr">${S.OPTIONS.driving.map((l) => `<button data-a="level" data-v="${l}" ${pressed(set === l)} aria-label="${l === 'OFF' ? t('v_OFF') : t('l_' + l)}">${l === 'OFF' ? t('v_OFF') : l}</button>`).join('')}</div><div class="ends" dir="ltr"><span>${t('less')}</span><span>${t('more')}</span></div>
        <div class="meter"><div class="mh"><span>${t('shaking')}</span><b class="fire">${t('fire')}</b></div><div dir="ltr"><div class="marks">${S.OPTIONS.driving.slice(1).map(mark).join('')}</div>
          <div class="bars">${off ? '' : `<s style="left:${scaleAt(TH[set - 1]) * 100}%"></s><u style="left:${scaleAt(TH[set - 1]) * 100}%"></u>`}<u class="pk"></u>${'<i></i>'.repeat(SEG)}</div>
          <div class="ends3"><span>0</span><span>${fmt(LOW)}</span><span>${fmt(HIGH)}</span></div></div>
          <div class="nums"><div>${t('now')}<b class="now" dir="ltr"></b></div><div>${t('peak')}<b class="peak" dir="ltr"></b></div></div>
          <div class="axes" dir="ltr">${['X', 'Y', 'Z'].map((x) => `<p>${x}<span><i></i></span><b></b></p>`).join('')}</div>${off ? `<p class="offn">${t('gsOff')}</p>` : ''}</div>
        <p class="note">${t('rock')}</p>
        ${gs.until ? `<p class="cal"></p>` : `${res ? `<p class="calr">${t(res.level ? 'recom' : 'noLevel', { n: res.max, l: res.level, th: res.level && TH[res.level - 1] })}</p>${res.level && res.level !== set ? `<button class="main" data-a="level" data-v="${res.level}">${t('setLv', { l: res.level })}</button>` : ''}` : ''}<button class="calb" data-a="calib">${ic('set')}${t('calib')}</button>`}
        <p class="note">${t('margin')}</p>${gs.saved ? `<p>${t('savedOk')}</p>` : ''}<p class="note">${t('keep')}</p></div>`;
    },
  };
  /* The app's G-sensor check: its scale, bar, peak, count and 30-second calibration. */
  const TH = S.LEVELS.thresholds, SEG = 44, LOW = Math.min(...TH) * 0.9, HIGH = Math.min(Math.max(...TH) * 1.1, 65535), QUIET = 0.3, FLOOR = 50;
  const scaleAt = (v) => Math.min(1, v >= LOW ? QUIET + (1 - QUIET) * (v - LOW) / (HIGH - LOW) : v <= FLOOR ? 0 : QUIET * Math.log(v / FLOOR) / Math.log(LOW / FLOOR));
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  let gs = { found: [], fired: -9, from: 0, count: 0, peak: 0, tick: 0, hitAt: -9, v: 0, max: 0 };
  const gsKey = () => [ui.page === 'gs' && gs.until ? 1 : 0, gs.result, gs.saved];
  function savedClips() { // as the app: nothing is linked in the first 60 s; later one clip to one detection 10-60 s before it closed
    const used = new Set(), now = s.clips.filter((c) => c.folder === 'event' && c.end > gs.from); let linked = 0;
    for (const c of now) { const i = c.end - gs.from < 60 ? -1 : gs.found.findIndex((h, k) => !used.has(k) && c.end - h >= 10 && c.end - h < 60); if (i >= 0) { used.add(i); linked++; } }
    return [linked, now.length - linked];
  }
  const openGs = () => { gs = { found: [], fired: -9, from: s.t, count: 0, peak: 0, tick: 0, hitAt: -9, v: 0, max: 0 }; };
  function meterHit(n, r) { if (ui.page !== 'gs') return; gs.hitAt = s.t; gs.v = S.HITS[n]; gs.max = Math.max(gs.max, gs.v); gs.peak = Math.max(gs.peak, gs.v); if (!['weak', 'speaking', 'unknown'].includes(r)) { if (s.t - gs.fired >= 1.5) { gs.count++; gs.found.push(s.t); } gs.fired = s.t; } }
  function paintMeter() {
    const box = $('screen').querySelector('.gs'); if (!box) return; const set = s.set.driving, th = set === 'OFF' ? Infinity : TH[set - 1], hot = s.t - gs.hitAt < 0.3, q = Math.floor(s.t * 10);
    const quiet = [40 + q * 37 % 90, 60 + q * 53 % 130, 50 + q * 29 % 110], xyz = hot ? [gs.v * 0.3, gs.v, gs.v * 0.2] : quiet, v = Math.max(...xyz);
    if (q !== gs.tick) { gs.peak = Math.max(v, gs.peak * 0.94 ** Math.max(0, q - gs.tick)); gs.tick = q; }
    const at = Math.round(scaleAt(th) * SEG), lit = Math.max(Math.round(scaleAt(v) * SEG), v > th ? at + 1 : 0);
    box.querySelectorAll('.bars i').forEach((e, i) => { e.className = i >= lit ? '' : set === 'OFF' ? 'm' : i >= at ? 'x' : i >= at - 5 ? 'w' : 'f'; });
    box.querySelector('.pk').style.left = scaleAt(gs.peak) * 100 + '%'; box.querySelector('.now').textContent = fmt(v); box.querySelector('.peak').textContent = fmt(gs.peak); box.querySelector('.fire').style.opacity = +(gs.peak > th);
    box.querySelectorAll('.axes p').forEach((e, i) => { e.querySelector('i').style.width = scaleAt(xyz[i]) * 100 + '%'; e.lastChild.textContent = fmt(xyz[i]); });
    const det = s.t - gs.fired < 3, st = box.querySelector('.gst'); st.classList.toggle('hit', det); st.children[1].textContent = t(det ? 'hitNow' : 'waiting'); st.children[2].textContent = t('detN', { n: gs.count });
    if (gs.until) { gs.max = Math.max(gs.max, Math.round(v)); if (s.t >= gs.until) { const need = gs.max * 1.5, l = ['5', '4', '3', '2', '1'].find((k) => TH[k - 1] >= need); gs.result = { max: gs.max, level: l }; gs.until = 0; } else box.querySelector('.cal').textContent = t('calN', { s: Math.floor(gs.until - s.t), n: gs.max }); }
  }
  const playTime = (c) => Math.round((c.end - c.start) / (c.folder === 'parking' ? S.RULES['lapse.file'] : 1)); // time-lapse plays ten times faster
  const nFiles = (n) => ui.lang === 'ru' ? `${n} ${{ one: 'файл', few: 'файла' }[new Intl.PluralRules('ru').select(n)] || 'файлов'}` : ui.lang === 'he' ? (n === 1 ? 'קובץ אחד' : `${n} קבצים`) : n === 1 ? '1 file' : `${n} files`;
  const dayOf = (sec) => { const d = new Date(+start + sec * 1000); d.setHours(0, 0, 0, 0); return +d; };
  const dayName = (d) => { const n = Math.round((dayOf(s.t) - d) / 864e5); return n < 1 ? t('today') : n === 1 ? t('yest') : new Date(d).toLocaleDateString(ui.lang); };
  const row = (k, icon) => `<button class="row" data-a="sheet" data-v="${k}">${ic(icon)}<span>${t('s_' + k)}</span><em>${val(k, s.set[k])}</em>${ic('next')}</button>`;
  const sheet = () => `<div class="sheet" data-a="shut"><div role="dialog" aria-label="${t('s_' + ui.sheet)}"><h4>${t('s_' + ui.sheet)}</h4>${S.OPTIONS[ui.sheet].map((o) => `<button data-a="pick" data-v="${o}" ${pressed(s.set[ui.sheet] === o)}>${val(ui.sheet, o)}</button>`).join('')}</div></div>`;
  function strip() {
    const from = s.clips.length ? s.clips[0].start : 0, all = Math.max(60, s.t - from), last = s.clips;
    const marks = [0.1, 0.4, 0.7].map((p) => `<em style="left:${p * 100}%">${at(from + p * all).slice(0, 5)}</em>`).join('');
    return `<div class="two"><button data-a="near" data-v="-1" aria-label="${t('prevR')}">${ic('back')}${t('prev')}</button><button data-a="near" data-v="1" aria-label="${t('nextR')}">${ic('next')}${t('next')}</button></div><div class="tl">${marks}${last.map((c) => `<button data-a="play" data-v="${c.id}" aria-label="${at(c.start)}" style="--c:${COLOR[c.folder]};left:${(c.start - from) / all * 100}%;width:${(c.end - c.start) / all * 100}%"></button>`).join('')}</div><div class="leg">${['normal', 'event', 'parking', 'photo'].map((f) => `<span><i style="--c:${COLOR[f]}"></i>${t(f)}</span>`).join('')}</div>`;
  }
  function go(page) { ui.page = page; ui.play = ui.sheet = null; ui.toast = ''; sim.setAlbum(page === 'files'); paint(); }
  const flashText = (k) => { ui.toast = t(k); setTimeout(() => { ui.toast = ''; paint(); }, 2000); };
  const back = { live: 'home', files: 'home', settings: 'home', gs: 'settings' };
  const DO = {
    back: () => go(back[ui.page]), live: () => go('live'), files: () => { back.files = ui.page; go('files'); const has = ['normal', 'event', 'parking', 'photo'].filter((f) => s.clips.some((c) => c.folder === f)); if (!has.includes(ui.folder)) ui.folder = has[0] || 'normal'; }, settings: () => { back.settings = ui.page; go('settings'); }, gs: () => { openGs(); go('gs'); }, only: () => flashText('only'), calib: () => { gs.until = s.t + 30; gs.max = 0; gs.result = null; },
    lens: (v) => { ui.lens = v; }, view: (v) => { ui.view = v; }, folder: (v) => { ui.folder = v; ui.play = null; }, play: (v) => { ui.play = +v; },
    sheet: (v) => { ui.sheet = v; }, shut: () => { ui.sheet = null; }, pick: (v) => { sim.set(ui.sheet, v); ui.sheet = null; }, level: (v) => { if (v === s.set.driving) return; sim.set('driving', v); gs.saved = true; gs.result = null; gs.peak = 0; },
    near: (v) => { const i = s.clips.findIndex((c) => c.id === ui.play), n = (i < 0 ? s.clips.length - 1 : i) + +v; if (s.clips[n]) ui.play = s.clips[n].id; },
    photo: () => { s.clips.push({ id: -s.clips.length - 1, folder: 'photo', kind: ui.lens === 'rear' ? 'rear' : 'drive', start: s.t, end: s.t, night: ui.night }); const p = document.querySelector('.pic'); p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash'); flashText('shot'); },
  };
  $('screen').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b || (b.dataset.a === 'shut' && e.target !== b)) return;
    if (!online() && ['live', 'files', 'settings'].includes(b.dataset.a)) { ui.toast = t('goWifi'); setTimeout(() => { ui.toast = ''; paint(); }, 3500); paint(); return; }
    DO[b.dataset.a](b.dataset.v); paint();
  });

  document.addEventListener('animationend', (e) => e.target.classList?.remove('shake', 'flash')); // else it plays again when the tab comes back

  /* ---- controls ---- */
  $('ign').onclick = () => { ignition(!s.car.key); paint(); };
  $('hit').onclick = hit; $('strength').oninput = paint; $('v').oninput = (e) => { sim.setVolts(+e.target.value); paint(); };
  $('sound').onclick = () => { ui.sound = !ui.sound; hush(); texts(); }; $('night').onclick = () => { ui.night = !ui.night; texts(); };
  $('speed').innerHTML = [1, 10, 60, 600].map((n) => `<button data-n="${n}">×${n}</button>`).join('');
  $('speed').onclick = (e) => { const n = +e.target.dataset.n; if (n) { ui.speed = n; texts(); } };
  document.querySelector('.langs').onclick = (e) => { if (e.target.dataset.lang) setLang(e.target.dataset.lang); };
  function setLang(l) { ui.lang = l; const q = new URLSearchParams(location.search); q.set('lang', l); history.replaceState(null, '', '?' + q); texts(); }
  $('lang1').onclick = () => openPop('lang'); $('demo').onclick = () => openPop('start'); $('force').onclick = () => openPop('force'); $('moreb').onclick = () => openPop('more');
  const canSkip = () => { const n = left(); return !tour && !skip && ui.speed === 1 && n > 1.5 && n < 100; };
  $('state').onclick = () => {
    if (canSkip()) { hush(); skip = { m: shown() + s.clip?.id, rate: left() / 1.3, until: performance.now() + 1500 }; return paint(); }
    const on = $('state').getAttribute('aria-expanded') !== 'true'; $('state').setAttribute('aria-expanded', on);
  };
  function texts() {
    document.documentElement.lang = ui.lang; document.documentElement.dir = ui.lang === 'he' ? 'rtl' : 'ltr'; document.title = t('page'); $('manual').href = 'https://samsonix.co.il/' + { he: 'r588-manual', ru: 'r588-manual-ru', en: 'en/r588-manual-en' }[ui.lang];
    for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
    $('fwl').textContent = fwLine();
    for (const b of document.querySelectorAll('.langs button')) b.setAttribute('aria-pressed', b.dataset.lang === ui.lang);
    for (const b of $('speed').children) b.setAttribute('aria-pressed', +b.dataset.n === ui.speed);
    $('tours').innerHTML = `<h2>${t('tours')}</h2>` + Object.keys(window.TOURS).map((k) => `<button data-tour="${k}">${ic(TOUR_ICON[k])}<span>${t('t_' + k)}</span></button>`).join('');
    $('key').setAttribute('aria-label', t('keyName') + '. ' + t('keyHint')); $('hit').innerHTML = ic('bang') + `<span>${t(phone.matches ? 'hitS' : 'hit')}</span>`; $('moreb').innerHTML = ic('up') + `<span>${t('moreBtn')}</span>`; $('demo').innerHTML = ic('go') + `<span>${t('demoBtn')}</span>`; $('lang1').textContent = { he: 'עב', ru: 'RU', en: 'EN' }[ui.lang]; $('lang1').setAttribute('aria-label', t('langName')); drawPop(); $('night').innerHTML = ic(ui.night ? 'moon' : 'sun') + `<span>${t(ui.night ? 'night' : 'day')}</span>`; $('night').setAttribute('aria-label', t(ui.night ? 'night' : 'day')); $('sound').innerHTML = ic(ui.sound ? 'snd' : 'mute'); $('sound').setAttribute('aria-label', t('sound')); $('sound').setAttribute('aria-pressed', ui.sound);
    paint(); paintTour();
  }

  /* ---- guided scenarios: a camera of their own, the visitor's one waits untouched ---- */
  function playTour(name) { hush(); keyStop(); skip = null;
    const kept = tour ? tour.kept : { sim, start, ui: { ...ui }, strength: $('strength').value};
    const def = window.TOURS[name];
    sim = window.__sim = S.create(def.set); s = sim.s; def.before(sim); start = new Date(Date.now() - s.t * 1000); mode = s.mode;
    Object.assign(ui, { page: 'home', play: null, sheet: null, toast: '', lens: 'front', view: 'grid' });
    tour = { name, def, kept, i: -1, t: 0, paused: false, mark: 0 };
    document.body.classList.add('touring'); for (const e of document.querySelectorAll('.panel,.phone,#demo,#key')) e.inert = true;
    closePop(); nextStep(); if (!phone.matches) $('tour').scrollIntoView({ block: 'nearest' }); $('tour').querySelector('button').focus({ preventScroll: true });
  }
  function leaveTour() { hush(); keyStop();
    const { kept } = tour; tour = null; sim = window.__sim = kept.sim; s = sim.s; start = kept.start; mode = s.mode; rest = 0;
    Object.assign(ui, kept.ui, { lang: ui.lang, sound: ui.sound, night: ui.night, toast: '' }); $('strength').value = kept.strength;
    document.body.classList.remove('touring'); for (const e of document.querySelectorAll('.panel,.phone,#demo,#key')) e.inert = false;
    lastClip = s.clips.filter((c) => c.folder === 'event').at(-1)?.id || 0; spot(); texts();
  }
  const spot = (id) => { document.querySelector('.spot')?.classList.remove('spot'); if (id) $(id === 'v' && phone.matches ? 'stV' : id).classList.add('spot'); };
  const hands = { // what a scenario may do: the same calls as the visitor's buttons
    get s() { return s; }, ignition, hit: (n) => { $('strength').value = n; hit(); }, volts: (v) => sim.setVolts(v), mark: () => { tour.mark = s.t; },
    wifi: () => sim.setWifi(true), hold: keyDown, showClip: (c) => { go('files'); ui.folder = c.folder; ui.play = c.id; },
  };
  function nextStep() {
    const st = tour.def.steps[++tour.i]; tour.t = 0; ui.speed = st.speed || 1; spot(st.spot); st.do?.(hands); texts();
  }
  function tickTour(d) {
    const st = tour.def.steps[tour.i]; tour.t += d;
    if (!st.end && tour.t >= st.min && (!st.until || st.until(s))) nextStep();
  }
  const btn = (a, icon, label, cls = '') => `<button data-do="${a}" class="${cls}" aria-label="${t(label)}">${ic(icon)}<span>${t(label)}</span></button>`;
  function paintTour() {
    $('tour').hidden = !tour; $('tours').hidden = !!tour; if (!tour) return;
    const { def, i } = tour, st = def.steps[i], r = st.result?.(s, tour.mark);
    const shown = !r ? '' : r.clip ? `<div class="res"><img src="${clipFilm(r.clip)}.jpg" alt=""><span><b style="--c:${COLOR[r.clip.folder]}">${t(r.clip.folder)}</b>${t('len')}: <bdi dir="ltr">${mmss(Math.round(r.clip.end - r.clip.start))}</bdi></span></div>` : `<div class="res"><span>${t('offAfter')} <b>${t('about1')}</b></span></div>`;
    $('tour').innerHTML = `<div class="th2"><b>${t('t_' + tour.name)}</b><i>▶ ${t('auto')}</i><span dir="ltr">${i + 1} / ${def.steps.length}</span>${tour.name === 'battery' ? `<b class="tv" dir="ltr">${s.car.volts.toFixed(1)} V</b>` : ''}${st.speed ? `<em>${t('fast')} <bdi dir="ltr">×${st.speed}</bdi></em>` : ''}</div><progress max="${def.steps.length}" value="${i + 1}"></progress><p>${t(st.k)}</p>${shown}${st.end ? `<a class="tsite" href="https://samsonix.co.il/" target="_blank" rel="noopener">${t('tourSite')}</a>` : ''}
      <div class="tb">${st.end ? '' : btn('pause', tour.paused ? 'go' : 'pause', tour.paused ? 'resume' : 'pause')}${btn('again', 'again', 'again')}${btn('leave', 'x', st.end ? 'finish' : 'skip', st.end ? 'pri' : '')}</div>`;
  }
  $('tours').onclick = (e) => { const b = e.target.closest('[data-tour]'); if (b) playTour(b.dataset.tour); };
  $('tour').onclick = (e) => {
    const a = e.target.closest('[data-do]')?.dataset.do; if (a === 'leave') leaveTour(); else if (a === 'again') playTour(tour.name);
    else if (a === 'pause') { tour.paused = !tour.paused; paint(); paintTour(); $('tour').querySelector('button').focus(); }
  };
  let before = performance.now(), rest = 0, mode = s.mode;
  setInterval(() => {
    const now = performance.now(), real = Math.min(1, (now - before) / 1000); before = now; if (tour?.paused) return;
    if (skip && (now > skip.until || shown() + s.clip?.id !== skip.m)) { skip = null; hush(); }
    rest += real * (skip ? skip.rate : ui.speed);
    const n = Math.floor(rest * 10) / 10; rest -= n; sim.advance(n);
    mode = s.mode; runCues();
    if (tour) tickTour(real);
    if (!document.hidden) paint();
  }, 100);
  window.__sim = sim; phone.onchange = place; place();
  let seen = false; try { seen = !!localStorage.getItem('seen'); } catch { /* private mode */ }
  if (phone.matches && !seen) openPop('start');
})();
