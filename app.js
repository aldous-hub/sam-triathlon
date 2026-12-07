{
/* ---------- setup ---------- */
const START = new Date(2026, 11, 14);            // Monday 14 Dec 2026. Change this line to move the whole program.
const DAY = 864e5, WEEKS = 8;
const HOLS = [1, 2];                             // weeks 2 and 3 (Christmas, New Year): chip only, the 20 min switch is always there
const OW = [4, 6];                               // weeks 5 and 7: swim main set can be an open water swim
const TOTAL = WEEKS * 4;
const SLOTS = [
  { id: 'swim', name: 'Swim', short: 'Swim', day: 'Monday', off: 0 },
  { id: 'run', name: 'Run and strength', short: 'Run', day: 'Wednesday', off: 2 },
  { id: 'bike', name: 'Bike', short: 'Bike', day: 'Friday', off: 4 },
  { id: 'brick', name: 'Brick and transitions', short: 'Brick', day: 'Saturday', off: 5 }
];
const STRETCH = SESS.stretch;
const OWEX = ['ow', 'Open water swim', ['8 min easy', '10 min easy', '12 min easy'],
  'Swim parallel to the shore, inside the flags at a patrolled beach. An adult watches from the sand and a buddy swims with you. Bright cap and a tow float. Sight every 6 strokes. No beach or no adult? Do 8 × 50 m in the pool instead and tick it.',
  'Real practice for race day: waves, no lane lines and no wall.', 'swim skill'];
const TG = { swim: ['Swim', 'var(--swim)'], bike: ['Bike', 'var(--bike)'], run: ['Run', 'var(--run)'], strength: ['Strength', 'var(--sun)'], skill: ['Skills', 'var(--brick)'] };
const TESTFIG = { swim: 'swim', run: 'jog', bike: 'cyclist' };
const TESTS = [['swim', '200 m swim', 'm:ss', -1], ['bike', '5 km bike', 'm:ss', -1], ['run', '3 km run', 'm:ss', -1], ['plank', 'Plank hold', 'seconds', 1]];
const URL_ = (window.SHEET_URL || '').trim();
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let S = { ticks: {}, swaps: {}, tests: {}, seen: [], queue: [], synced: false };
try { S = Object.assign(S, JSON.parse(localStorage.getItem('samTri') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('samTri', JSON.stringify(S)); } catch (e) {} };

const today = new Date(); today.setHours(0, 0, 0, 0);
const wkToday = Math.max(0, Math.min(WEEKS - 1, Math.floor((today - START) / DAY / 7)));
let W = wkToday, openSlot = null;
const phase = w => (w < 2 ? 0 : w < 5 ? 1 : 2);
const phaseName = p => ['Base · Weeks 1 to 2', 'Build · Weeks 3 to 5', 'Sharpen · Weeks 6 to 8'][p];
const wkStart = w => new Date(START.getTime() + w * 7 * DAY);
const dfmt = d => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
const dlong = d => d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'short' });
const slotOf = id => SLOTS.find(x => x.id === id);

/* ---------- session logic ---------- */
const isTravel = (w, slot) => !!S.swaps[w + '|' + slot];
const hasTest = (w, slot) => (w === 0 || w === WEEKS - 1) && !!TEST_INFO[slot] && !isTravel(w, slot);
function plan(w, slot) {
  if (isTravel(w, slot)) return TRAVEL[slot];
  const base = SESS[slot];
  if (slot === 'swim' && OW.includes(w)) return Object.assign({}, base, { x: base.x.map((e, i) => (i === 3 ? OWEX : e)) });
  return base;
}
const items = (w, slot) => {
  const p = plan(w, slot), skip = hasTest(w, slot) ? TEST_INFO[slot].skip : -1;
  return ['warm', ...(hasTest(w, slot) ? ['test'] : []), ...p.x.map((_, i) => String(i)).filter(i => +i !== skip), 'cool'];
};
const key = (w, slot, item) => `${w}|${slot}|${isTravel(w, slot) ? 'travel' : 'main'}|${item}`;
const count = (w, slot) => items(w, slot).filter(i => S.ticks[key(w, slot, i)]).length;
const isDone = (w, slot) => count(w, slot) === items(w, slot).length;
const label = (w, slot, item) => item === 'warm' ? 'Warm-up' : item === 'cool' ? 'Cool-down stretches' : item === 'test' ? TEST_INFO[slot].name : plan(w, slot).x[+item][1];

function stats() {
  const per = { swim: 0, run: 0, bike: 0, brick: 0 }, strong = [];
  let done = 0, travel = 0, perfect = 0, ow = 0;
  for (let w = 0; w < WEEKS; w++) {
    let n = 0;
    SLOTS.forEach(s => {
      if (isDone(w, s.id)) {
        done++; n++; per[s.id]++;
        if (isTravel(w, s.id)) travel++;
        if (s.id === 'swim' && OW.includes(w) && !isTravel(w, s.id)) ow++;
      }
    });
    if (n === 4) perfect++;
    strong.push(n >= 3);
  }
  let streak = 0;
  for (let w = wkToday; w >= 0; w--) {
    if (strong[w]) streak++;
    else if (w === wkToday) continue;
    else break;
  }
  let best = 0, run = 0;
  strong.forEach(p => { run = p ? run + 1 : 0; best = Math.max(best, run); });
  const tests1 = TESTS.filter(t => S.tests[t[0] + 'a']).length;
  return { done, per, travel, perfect, ow, streak, best, tests1 };
}

/* ---------- badges ---------- */
const BADGES = [
  ['first', 'Gun goes off', 'Finish your first session', s => s.done >= 1, '#27c7ff', 'M34 76V26M34 28h32l-8 10 8 10H34'],
  ['swim', 'Fast fish', '4 swim sessions', s => s.per.swim >= 4, '#0098cc', 'M18 62c8-6 16-6 24 0s16 6 24 0 16-6 16 0M26 44c8-6 16-6 24 0s16 6 24 0'],
  ['bike', 'Pedal power', '4 bike sessions', s => s.per.bike >= 4, '#e86f00', 'M18 62a12 12 0 1 0 24 0a12 12 0 1 0-24 0M58 62a12 12 0 1 0 24 0a12 12 0 1 0-24 0M30 62l12-22h20l8 22M42 40l8 22'],
  ['run', 'Road runner', '4 run sessions', s => s.per.run >= 4, '#5fa800', 'M54 20L34 54h14l-4 26 22-36H52z'],
  ['brick', 'Quick change', '4 brick sessions', s => s.per.brick >= 4, '#7c4dff', 'M22 34h56v40h-56v-40M22 54h56M50 34v20M36 54v20M64 54v20'],
  ['ow', 'Open water ace', 'Do an open water swim', s => s.ow >= 1, '#0a7fa8', 'M20 68c8-6 16-6 24 0s16 6 24 0 8-3 12-3M50 26v14M36 32l8 10M64 32l-8 10'],
  ['perfect', 'Perfect week', 'All 4 sessions in one week', s => s.perfect >= 1, '#e0a800', 'M50 20l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z'],
  ['tester', 'Test pilot', 'All 4 Week 1 tests logged', s => s.tests1 >= 4, '#17a05a', 'M30 52l14 14 26-30'],
  ['half', 'Halfway there', '16 sessions done', s => s.done >= 16, '#c13ce0', 'M50 24a26 26 0 1 0 0 52zM50 24a26 26 0 0 1 0 52'],
  ['fire', 'On fire', '3 strong weeks in a row', s => s.best >= 3, '#ff6a2a', 'M50 20c10 16 24 22 18 40a18 18 0 0 1-36 0c-2-10 6-16 8-22 4 8 8 10 10 10-2-10 0-20 0-28z'],
  ['tri', 'Triathlete', 'All 32 sessions done', s => s.done >= TOTAL, '#0b2a4a', 'M34 26h32v16a16 16 0 0 1-32 0zM34 32h-8v6a8 8 0 0 0 8 8M66 32h8v6a8 8 0 0 1-8 8M50 58v12M38 74h24']
];
const medal = (b, size = 100) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><path d="M34 6h12l-6 22zM54 6h12l-6 22z" fill="${b[4]}" opacity=".6"/><circle cx="50" cy="56" r="40" fill="${b[4]}"/><circle cx="50" cy="56" r="33" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><g transform="translate(0,6)"><path d="${b[5]}" fill="${/z/.test(b[5]) ? '#fff' : 'none'}" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

function checkBadges(silent) {
  const st = stats(), fresh = [];
  BADGES.forEach(b => { if (b[3](st) && !S.seen.includes(b[0])) { S.seen.push(b[0]); fresh.push(b); } });
  if (fresh.length) {
    save();
    if (!silent) { fresh.forEach(b => log('badge', '', '', '', b[0], b[1], 'Earned')); showBadge(fresh[0]); }
  }
}

/* ---------- sync with Google Sheet ---------- */
let flushing = false;
function log(kind, week, slot, variant, item, lab, value) {
  S.queue.push({ ts: new Date().toISOString(), kind, week: week === '' ? '' : +week + 1, slot, variant, item, label: lab, value });
  save(); flush();
}
function setSync(t) { $('sync').textContent = t; }
async function flush() {
  if (!URL_) { setSync('Saved on this phone.'); return; }
  if (flushing || !S.queue.length) { if (!S.queue.length) setSync('All saved to the Google Sheet ✓'); return; }
  flushing = true;
  const batch = S.queue.slice(0, 40);
  try {
    const r = await fetch(URL_, { method: 'POST', body: JSON.stringify({ events: batch }), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
    if (!r.ok) throw new Error(r.status);
    S.queue.splice(0, batch.length); save();
    setSync(S.queue.length ? 'Saving…' : 'All saved to the Google Sheet ✓');
  } catch (e) { setSync('Saved on this phone. Will send to the sheet when back online.'); flushing = false; return; }
  flushing = false;
  if (S.queue.length) flush();
}
async function pull() {
  if (!URL_) return;
  await flush();
  if (S.queue.length) return;
  try {
    const r = await fetch(URL_ + '?t=' + Date.now());
    const j = await r.json();
    if (!Array.isArray(j.rows)) return;
    const t = {}, sw = {}, te = {};
    j.rows.forEach(([ts, kind, week, slot, variant, item, lab, value]) => {
      const w = +week - 1;
      if (kind === 'tick') { const k = `${w}|${slot}|${variant}|${item}`; if (value === 'Done') t[k] = true; else delete t[k]; }
      if (kind === 'swap') { if (value === 'Travel') sw[w + '|' + slot] = true; else delete sw[w + '|' + slot]; }
      if (kind === 'test') te[item] = String(value);
    });
    S.ticks = t; S.swaps = sw; S.tests = te;
    const first = !S.synced; S.synced = true; save();
    checkBadges(first); renderAll();
  } catch (e) {}
}

/* ---------- confetti ---------- */
const fx = $('fx'), ctx = fx.getContext('2d');
let parts = [], anim = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(x, y, n) {
  if (calm) return;
  const dpr = devicePixelRatio || 1;
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#27c7ff', '#ff8f2a', '#9be31f', '#c6ff3d', '#b08cff', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * (n > 60 ? 9 : 5);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (n > 60 ? 6 : 3), r: Math.random() * 6, s: 4 + Math.random() * 6, c: cols[i % cols.length], life: 90 + Math.random() * 40 });
  }
  if (!anim) anim = requestAnimationFrame(step);
}
function step() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life-- > 0 && p.y < innerHeight + 20);
  parts.forEach(p => { p.vy += .22; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += .2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
  anim = parts.length ? requestAnimationFrame(step) : 0;
}
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }
function showBadge(b) {
  $('modal-in').innerHTML = `${medal(b, 120)}<h2>${esc(b[1])}</h2><p style="margin:0;font-weight:700">${esc(b[2])}</p><button id="mclose">Yes!</button>`;
  $('modal').classList.add('on');
  burst(innerWidth / 2, innerHeight / 2, 140);
  $('mclose').onclick = () => $('modal').classList.remove('on');
}

/* ---------- rendering ---------- */
const ring = (n, of) => {
  const r = 26, c = 2 * Math.PI * r, f = of ? n / of : 0;
  return `<svg class="ring" viewBox="0 0 64 64"><circle class="t" cx="32" cy="32" r="${r}"/><circle class="p" cx="32" cy="32" r="${r}" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle">${n}/${of}</text></svg>`;
};
const tags = t => t.split(' ').map(k => `<span class="tg"><i style="background:${TG[k][1]}"></i>${TG[k][0]}</span>`).join('');

function renderToday() {
  const p = phase(W), st = stats();
  $('wlabel').textContent = 'Week ' + (W + 1);
  const ws = wkStart(W);
  $('wdates').textContent = `${dfmt(ws)} to ${dfmt(new Date(ws.getTime() + 6 * DAY))}${W === wkToday && today >= START ? ' · this week' : ''}`;
  $('wprev').disabled = W === 0; $('wnext').disabled = W === WEEKS - 1;
  $('chips').innerHTML = `<span class="chip">${phaseName(p)}</span>` +
    (st.streak ? `<span class="chip fire">🔥 ${st.streak} week streak</span>` : '') +
    (HOLS.includes(W) ? `<span class="chip hol">Holiday week: 20 min switch is inside each session</span>` : '') +
    (W === 0 || W === WEEKS - 1 ? `<span class="chip hol">Test week</span>` : '');
  const dow = (today.getDay() + 6) % 7, live = today >= START && today < new Date(START.getTime() + WEEKS * 7 * DAY) && W === wkToday;
  const ts = SLOTS.find(x => x.off === dow);
  $('todaybox').innerHTML = today < START ? `<div class="today">Your program starts on <b>${esc(dlong(START))}</b>. Have a look around.</div>`
    : live ? (ts ? `<div class="today">Today: <b>${esc(ts.name)}</b></div>` : `<div class="today"><b>Rest day.</b> Easy walk, a stretch and an early night.</div>`) : '';
  $('tiles').innerHTML = SLOTS.map(s => {
    const n = count(W, s.id), of = items(W, s.id).length, d = n === of;
    const when = new Date(ws.getTime() + s.off * DAY);
    return `<button class="tile ${s.id}${live && ts && ts.id === s.id ? ' isnow' : ''}" data-slot="${s.id}">${ring(n, of)}<div><h2>${esc(s.name)}</h2><small>${s.day} ${dfmt(when)} · ${isTravel(W, s.id) ? '20 min version' : '45 min'}</small></div>${d ? '<span class="done-badge">Done!</span>' : '<span style="font-size:28px;font-weight:800">›</span>'}</button>`;
  }).join('');
  const left = TOTAL - st.done;
  $('sub').textContent = left ? `${st.done} of ${TOTAL} sessions done. ${left} to go!` : 'All 32 done. Triathlete!';
}

const WARM = `<ul><li>Jog on the spot or skip for 1 minute</li><li>10 arm circles each way</li><li>10 leg swings each leg, front and side</li><li>10 slow squats</li><li>5 inchworms (walk hands out and back)</li></ul>`;

function exRow(w, slot, item) {
  const k = key(w, slot, item), on = !!S.ticks[k], p = phase(w), pl = plan(w, slot);
  let fig, name, reps, body;
  if (item === 'warm') {
    fig = svg('jog'); name = 'Warm-up'; reps = '3 min'; body = WARM;
  } else if (item === 'test') {
    const ti = TEST_INFO[slot];
    fig = svg(TESTFIG[slot]); name = ti.name; reps = 'Test day';
    body = `<p>${esc(ti.how)}</p><p class="why">Do it again in Week 8 to see how much faster you got.</p>`;
  } else if (item === 'cool') {
    fig = svg('ham'); name = 'Cool-down stretches'; reps = '5 min';
    const xs = isTravel(w, slot) ? STRETCH.x.slice(0, 3) : STRETCH.x;
    body = xs.map(s => `<p><b>${esc(s[1])}</b> · ${esc(s[2][p])}<br>${esc(s[3])}</p>`).join('') + `<p class="why">${esc(STRETCH.tip)}</p>`;
  } else {
    const e = pl.x[+item];
    fig = svg(e[0]); name = e[1]; reps = e[2][p];
    body = `<div class="big">${svg(e[0])}</div><p>${esc(e[3])}</p><p class="why">${esc(e[4])}</p><p>${tags(e[5])}</p>`;
  }
  return `<div class="ex${on ? ' ticked' : ''}" data-k="${esc(item)}"><div class="exh"><button class="fig" data-open aria-label="Show how">${fig}</button><div><h3>${esc(name)}</h3><span class="reps">${esc(reps)}</span><br><button class="more" data-open>How to do it ▾</button></div><button class="tick" data-tick aria-pressed="${on}" aria-label="Done: ${esc(name)}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div><div class="exb">${body}</div></div>`;
}

function renderSession() {
  if (!openSlot) return;
  const s = slotOf(openSlot), w = W, pl = plan(w, s.id);
  const n = count(w, s.id), of = items(w, s.id).length;
  $('v-session').innerHTML = `<div class="${s.id}"><div class="shead"><button class="back" id="back" aria-label="Back">‹</button><div><h2>${esc(isTravel(w, s.id) ? pl.t : s.name)}</h2><small style="font-weight:700;color:var(--mute)">Week ${w + 1} · ${phaseName(phase(w))} · ${n} of ${of} done</small></div></div>
  <div class="bar"><i style="width:${(n / of) * 100}%"></i></div>
  <div class="swap"><span>Away or bad weather? Do the 20 min version</span><button class="switch" id="swap" role="switch" aria-checked="${isTravel(w, s.id)}" aria-label="20 minute version"></button></div>
  ${items(w, s.id).map(it => exRow(w, s.id, it)).join('')}
  <p class="tip">${esc(pl.tip)}</p></div>`;
}

const secs = v => { v = String(v || '').trim(); if (!v) return NaN; if (v.includes(':')) { const [m, s] = v.split(':'); return (+m) * 60 + (+s); } return parseFloat(v); };
const mmss = n => { n = Math.abs(Math.round(n)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };

function renderProgress() {
  const st = stats();
  $('st-done').textContent = st.done; $('st-streak').textContent = st.streak; $('st-badges').textContent = S.seen.length;
  let g = '<span></span>' + SLOTS.map(s => `<span class="h">${s.short}</span>`).join('');
  for (let w = 0; w < WEEKS; w++) {
    g += `<span class="w">Wk ${w + 1}${HOLS.includes(w) ? ' 🎄' : ''}</span>` + SLOTS.map(s => `<button class="cell ${s.id}${isDone(w, s.id) ? ' d' : ''}${w === wkToday ? ' now' : ''}" data-w="${w}" data-slot="${s.id}" aria-label="Week ${w + 1} ${s.short}">${isDone(w, s.id) ? '✓' : count(w, s.id) ? count(w, s.id) + '/' + items(w, s.id).length : ''}</button>`).join('');
  }
  $('grid8').innerHTML = g;
  $('tests').innerHTML = TESTS.map(t => {
    const a = secs(S.tests[t[0] + 'a']), b = secs(S.tests[t[0] + 'b']);
    let ch = '';
    if (!isNaN(a) && !isNaN(b)) {
      if (t[3] < 0) { const d = a - b; ch = d === 0 ? 'Same' : mmss(d) + (d > 0 ? ' faster' : ' slower'); }
      else { const d = b - a; ch = d === 0 ? 'Same' : (d > 0 ? '+' : '') + d + ' s'; }
    }
    const im = t[3] < 0 ? 'text' : 'numeric';
    return `<tr><td><b>${t[1]}</b><br><small style="color:var(--mute)">${t[2]}</small></td>${['a', 'b'].map(c => `<td><input inputmode="${im}" data-t="${t[0] + c}" placeholder="${t[3] < 0 ? 'm:ss' : 's'}" value="${esc(S.tests[t[0] + c] || '')}" aria-label="${t[1]} week ${c === 'a' ? 1 : 8}"></td>`).join('')}<td class="up">${esc(ch)}</td></tr>`;
  }).join('');
}

function renderBadges() {
  $('bgrid').innerHTML = BADGES.map(b => `<div class="badge${S.seen.includes(b[0]) ? '' : ' locked'}">${medal(b, 76)}<b>${esc(b[1])}</b><small>${esc(b[2])}</small></div>`).join('');
}
function renderAll() { renderToday(); renderSession(); renderProgress(); renderBadges(); }

/* ---------- navigation ---------- */
function show(v) {
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v || (v === 'session' && b.dataset.v === 'today')));
  scrollTo(0, 0);
}
function openSession(slot) { openSlot = slot; renderSession(); show('session'); }

document.querySelector('.tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  openSlot = null; renderAll(); show(b.dataset.v);
});
$('wprev').onclick = () => { if (W > 0) { W--; renderToday(); } };
$('wnext').onclick = () => { if (W < WEEKS - 1) { W++; renderToday(); } };
$('tiles').addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) openSession(t.dataset.slot); });
$('grid8').addEventListener('click', e => { const c = e.target.closest('.cell'); if (c) { W = +c.dataset.w; openSession(c.dataset.slot); } });

$('v-session').addEventListener('click', e => {
  if (e.target.closest('#back')) { openSlot = null; renderToday(); show('today'); return; }
  if (e.target.closest('#swap')) {
    const k = W + '|' + openSlot, now = !S.swaps[k];
    if (now) S.swaps[k] = true; else delete S.swaps[k];
    save(); log('swap', W, openSlot, '', '', slotOf(openSlot).short, now ? 'Travel' : 'Normal');
    renderSession(); return;
  }
  const ex = e.target.closest('.ex'); if (!ex) return;
  if (e.target.closest('[data-open]')) { ex.classList.toggle('open'); return; }
  const tb = e.target.closest('[data-tick]'); if (!tb) return;
  const item = ex.dataset.k, k = key(W, openSlot, item), was = isDone(W, openSlot);
  if (S.ticks[k]) delete S.ticks[k]; else S.ticks[k] = true;
  const on = !!S.ticks[k];
  save();
  const sl = slotOf(openSlot);
  log('tick', W, openSlot, isTravel(W, openSlot) ? 'travel' : 'main', item, label(W, openSlot, item), on ? 'Done' : 'Undone');
  const r = tb.getBoundingClientRect();
  if (on) burst(r.left + r.width / 2, r.top + r.height / 2, 24);
  const now = isDone(W, openSlot);
  if (now !== was) log('session', W, openSlot, isTravel(W, openSlot) ? 'travel' : 'main', 'session', sl.short + ' session', now ? 'Done' : 'Undone');
  renderSession();
  if (now && !was) {
    burst(innerWidth / 2, innerHeight / 3, 160);
    toast(['Session done!', 'Nailed it!', 'Stronger already!', 'One more in the bank!'][Math.floor(Math.random() * 4)]);
    setTimeout(() => checkBadges(false), 900);
  } else if (on) {
    const left = items(W, openSlot).length - count(W, openSlot);
    if (left <= 2) toast(left === 1 ? 'One to go!' : 'Two to go!');
  }
});

$('tests').addEventListener('change', e => {
  const i = e.target.closest('input'); if (!i) return;
  S.tests[i.dataset.t] = i.value.trim(); save();
  const t = TESTS.find(x => i.dataset.t.startsWith(x[0]));
  log('test', '', '', '', i.dataset.t, `${t[1]} (week ${i.dataset.t.endsWith('a') ? 1 : 8})`, i.value.trim());
  renderProgress(); checkBadges(false);
});

/* ---------- start ---------- */
const h = new Date().getHours();
$('hello').textContent = h < 12 ? 'Morning, Sam' : h < 17 ? "Let's go, Sam" : 'Evening, Sam';
renderAll();
flush(); pull();
addEventListener('online', flush);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
