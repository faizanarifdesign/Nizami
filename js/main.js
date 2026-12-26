const $ = id => document.getElementById(id);
const all = (q, el = document) => [...el.querySelectorAll(q)];
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/* ---------- Navigation and gentle reveals ---------- */
const nav = open => { $('nav').classList.toggle('open', open); $('menu').setAttribute('aria-expanded', open); };
$('menu').onclick = () => nav(!$('nav').classList.contains('open'));
$('nav').onclick = () => nav(false);
addEventListener('keydown', e => { if (e.key === 'Escape') nav(false); });
// Mark one menu item only: the last section whose top has passed a line 40% down the window.
const places = all('section[id]'), links = all('#nav a');
function onScroll() {
  document.querySelector('.head').classList.toggle('up', scrollY > 8);
  const atEnd = scrollY > 8 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const spots = places.filter(x => x.getClientRects().length), here = atEnd ? spots.at(-1) : spots.filter(x => x.getBoundingClientRect().top <= innerHeight * .4).at(-1);
  links.forEach(a => { const on = !!here && a.hash === '#' + here.id; a.classList.toggle('now', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (!calm) {
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  all('.rv').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('wait'); seen.observe(e); } });
}
// The phone bar stays away while the first buttons or the booking form are on screen.
const busy = new Set();
const watch = new IntersectionObserver(es => { es.forEach(e => busy[e.isIntersecting ? 'add' : 'delete'](e.target)); $('bar').classList.toggle('off', busy.size > 0); });
watch.observe(document.querySelector('.stage .acts')); watch.observe($('end')); 

/* ---------- Four steps: the picture follows the step you are reading ---------- */
const path = document.querySelector('.path'), steps = all('.path li'), views = all('.show img');
let step = 0;
const tellStep = () => dispatchEvent(new CustomEvent('nizami:step', { detail: step }));
function follow() {
  const line = innerHeight * .5, r = path.getBoundingClientRect(); if (!r.height || r.bottom < -innerHeight || r.top > innerHeight * 2) return;
  path.style.setProperty('--done', Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(3));
  const i = Math.max(0, steps.findLastIndex(x => x.getBoundingClientRect().top <= line)); if (i === step) return;
  step = i; [steps, views].forEach(set => set.forEach((e, k) => e.classList.toggle('on', k === i))); tellStep();
}
addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow); follow();

/* ---------- Concerns ---------- */
const CONCERNS = [
  ['Acne and eczema', 'skin pimples rash itching', 'Triggers, products you use, and how long flare-ups last.', 'Photos from a bad day, and every cream you use.', 'A rash that spreads fast with fever, or swelling of the face.'],
  ['Hair fall', 'scalp dandruff bald', 'Family history, recent illness, diet and stress.', 'Blood reports, if you have had iron or thyroid checked.', 'Sudden patches of hair loss with a painful or weeping scalp.'],
  ['Allergies', 'sneezing dust cold food', 'Seasons, dust, food and any past severe reactions.', 'A note of when and where symptoms start.', 'Swelling of the lips or tongue, or trouble breathing. Call 112.'],
  ['Headache and migraine', 'head pain sleep', 'Frequency, warning signs, screens, sleep and meals.', 'A simple diary of the last few headaches.', 'A sudden severe headache, or one with weakness, confusion or a stiff neck. Call 112.'],
  ['Digestion', 'stomach acidity gas constipation', 'Meal times, foods that disagree with you, and weight changes.', 'A few days of meals written down.', 'Blood in stool or vomit, severe pain, or vomiting that will not stop.'],
  ['Joint pain and stiffness', 'knee back arthritis', 'Which joints, morning stiffness, and old injuries.', 'X-rays and blood reports.', 'A hot, swollen joint with fever, or no weight on it after a fall.'],
  ['Periods and PCOS', 'women cycle hormone', 'Cycle dates, pain, and any plans for pregnancy.', 'Scans and hormone reports.', 'Very heavy bleeding, or severe pain when you could be pregnant.'],
  ['Children’s health', 'child baby kids cough', 'Growth, repeated colds, appetite and sleep.', 'The vaccination card and growth record.', 'Trouble breathing, a fit, unusual sleepiness, or fever in a baby under three months.'],
];
function drawConcerns() {
  const q = $('search').value.trim().toLowerCase(), hits = CONCERNS.filter(c => c.slice(0, 5).join(' ').toLowerCase().includes(q));
  $('none').hidden = hits.length > 0; $('none-q').textContent = `Nothing matches “${$('search').value.trim()}”.`;
  $('list').replaceChildren(...hits.map(c => {
    const b = make('button', { type: 'button', onclick: () => openConcern(c) });
    b.append(make('b', { textContent: c[0] }), make('span', { textContent: c[2] }));
    return b;
  }));
}
function openConcern(c) {
  $('c-title').textContent = c[0]; $('c-ask').textContent = c[2]; $('c-bring').textContent = c[3]; $('c-now').textContent = c[4];
  $('c-book').onclick = () => { $('sheet').close(); S.concern = c[0]; S.step = 0; reopen(); };
  $('sheet').showModal();
}
$('search').oninput = drawConcerns;
$('sheet').onclick = e => { if (e.target === $('sheet')) $('sheet').close(); };
$('c-close').onclick = () => $('sheet').close();

/* ---------- Booking ---------- */
const VISITS = { first: 'First visit', returning: 'Returning patient', video: 'Video consultation' };
// Sunday 10 am to 8 pm, Monday to Saturday 4:30 pm to 8:30 pm.
const SUNDAY = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
const WEEKDAY = ['16:30', '17:30', '18:30', '19:30'];
const timesOn = day => new Date(day + 'T12:00').getDay() === 0 ? SUNDAY : WEEKDAY;
const ahead = day => { const n = new Date(), now = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); return timesOn(day).filter(t => day !== key(n) || t > now); };
const clock = t => { const h = +t.slice(0, 2); return `${h % 12 || 12}${t.endsWith(':00') ? '' : t.slice(2)} ${h < 12 ? 'am' : 'pm'}`; };
const key = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
// "Open now", always in clinic time (India) wherever the visitor is.
const REST = [['Sunday', '10:00', '20:00'], ...['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => [d, '16:30', '20:30'])];
function drawHours() {
  const n = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const i = REST.findIndex(d => d[0] === n.weekday), t = n.hour + ':' + n.minute, [, from, to] = REST[i], next = REST[(i + 1) % 7], open = t >= from && t < to;
  const say = open ? `Open now until ${clock(to)}` : t < from ? `Opens today at ${clock(from)}` : `Opens tomorrow at ${clock(next[1])}`;
  all('.info .open').forEach(e => { e.textContent = say; e.classList.toggle('yes', open); });
}
const nice = k => new Date(k + 'T12:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
const fresh = () => ({ step: 0, visit: 'first', concern: 'Something else', date: '', slot: '', name: '', phone: '', note: '' });
let S = fresh(), last = null;
const PREVIEW = typeof window.claude?.use === 'function'; // the private preview page blocks messages to other services
const form = $('form');

// Emails each request to the clinic. This Web3Forms key is public by design; it can only send to the clinic's own inbox.
const WEB3FORMS_KEY = '0c15979f-b1c5-4df3-aade-4e32575a327e';
async function emailClinic() {
  const data = new FormData(); // the browser's own form format, which Web3Forms accepts without an extra permission check
  for (const [k, v] of Object.entries({
    access_key: WEB3FORMS_KEY, from_name: 'Nizami Homoeopathy website', subject: `Appointment request: ${S.name.trim()}, ${nice(S.date)}, ${clock(S.slot)}`,
    name: S.name.trim(), phone: S.phone.trim(), visit: VISITS[S.visit], concern: S.concern, date: nice(S.date), time: clock(S.slot),
    message: S.note.trim() || 'No note added',
  })) data.append(k, v);
  const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { accept: 'application/json' }, body: data, signal: AbortSignal.timeout(20000) });
  const body = await r.json();
  if (!r.ok || !body.success) throw new Error(body.message || 'Email not accepted');
}
function nextDays() {
  const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
  while (out.length < 14) { if (ahead(key(d)).length) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
  return out;
}
const chip = (name, value, on, off, ...text) => make('label', { className: 'o' }, make('input', { type: 'radio', name, value, checked: on, disabled: off }), make('span', {}, ...text));
function drawDays() {
  $('days').replaceChildren(...nextDays().map(d => chip('date', key(d), S.date === key(d), false, d.toLocaleDateString('en-IN', { weekday: 'short' }), make('b', { textContent: d.getDate() }), d.toLocaleDateString('en-IN', { month: 'short' }))));
}
function drawSlots() {
  if (!S.date) { $('slots').textContent = 'Times appear once you choose a day.'; return; }
  const day = S.date, times = timesOn(day);
  const open = ahead(day);
  if (S.slot && !open.includes(S.slot)) S.slot = '';
  $('slots').classList.toggle('many', times.length > 4);
  $('slots').replaceChildren(...times.map(t => chip('slot', t, S.slot === t, !open.includes(t), clock(t))));
}
function draw() {
  all('.pane').forEach((p, i) => p.hidden = i !== S.step); all('.prog li').forEach((l, i) => l.classList.toggle('on', i <= S.step));
  $('prev').hidden = S.step === 0; $('next').textContent = S.step < 2 ? 'Continue' : 'Send my request'; $('err').textContent = '';
  all('[name=visit]').forEach(r => r.checked = r.value === S.visit); $('concern').value = S.concern;
  $('fname').value = S.name; $('phone').value = S.phone; $('note').value = S.note;
  $('recap').textContent = S.date ? `${VISITS[S.visit]}, ${nice(S.date)}, ${clock(S.slot || '16:30')}` : '';
  drawDays(); drawSlots();
}
// After a step changes, keep its first question in sight.
const settle = () => { const w = document.querySelector('.wizard'); if (w.getBoundingClientRect().top < 80) w.scrollIntoView(); };
$('change').onclick = () => { S.step = 1; draw(); settle(); };
const flag = (id, text) => { $(id + '-e').textContent = text; text ? $(id).setAttribute('aria-invalid', 'true') : $(id).removeAttribute('aria-invalid'); };
const reopen = () => { form.hidden = false; $('done').hidden = true; document.querySelector('.prog').hidden = false; draw(); };
form.addEventListener('input', e => {
  const { name, value } = e.target; if (!(name in S)) return;
  S[name] = value; $('err').textContent = ''; const f = { name: 'fname', phone: 'phone' }[name]; if (f && $(f).hasAttribute('aria-invalid')) flag(f, checks[f]()); if (name === 'date') drawSlots();
});
// Each field says exactly what is wrong. Checks run when a field is left, then live until it is right.
const checks = {
  fname: () => S.name.trim().length < 2 ? 'Please add your name.' : '',
  phone: () => { const d = S.phone.replace(/[\s()-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, '');
    return !d ? 'Please add your mobile number.' : /\D/.test(d) ? 'Use digits only, for example 98765 43210.' : d.length < 10 ? `That number is ${10 - d.length} digit${d.length === 9 ? '' : 's'} short.` : d.length > 10 ? 'That number is too long. Use 10 digits.' : !/^[6-9]/.test(d) ? 'Indian mobile numbers start with 6, 7, 8 or 9.' : ''; },
};
for (const id of Object.keys(checks)) $(id).addEventListener('blur', () => { if ($(id).value.trim()) flag(id, checks[id]()); });
const problem = () => {
  if (S.step === 1) return !S.date ? 'Please choose a day.' : !S.slot ? 'Please choose a time.' : '';
  if (S.step < 2) return '';
  const wrong = Object.keys(checks).filter(id => { const m = checks[id](); flag(id, m); return m; });
  if (wrong[0]) $(wrong[0]).focus();
  return wrong[0] || '';
};
$('prev').onclick = () => { S.step--; draw(); settle(); };
form.addEventListener('submit', async e => {
  e.preventDefault(); const bad = problem(); if (bad) { if (S.step < 2) $('err').textContent = bad; return; }
  if (S.step < 2) { S.step++; draw(); settle(); return; }
  if (form.website.value) { $('err').textContent = 'This request could not be accepted.'; return; } // hidden field that only bots fill
  $('next').disabled = true; $('next').textContent = 'Sending…';
  let emailed = false;
  try { if (!PREVIEW) { await emailClinic(); emailed = true; } } catch (x) { console.warn('The email was not sent.', x.message); }
  $('next').disabled = false;
  const sent = emailed;
  $('done-h').textContent = sent ? 'Request received' : PREVIEW ? 'Preview only, nothing was sent' : 'Your request was not sent';
  $('done-p').textContent = emailed ? 'The clinic will contact you to confirm your time.'
    : PREVIEW ? 'This private preview cannot send messages. Requests are emailed to the clinic once the website is on its own address.' : 'We could not reach the clinic. Your details are still here, so you can try again, or call the clinic on 89553 33239.';
  const rows = [['Visit', VISITS[S.visit]], ['Concern', S.concern], ['Day', nice(S.date)], ['Time', clock(S.slot)], ['Name', S.name.trim()], ['Mobile', S.phone.trim()], ...(S.note.trim() ? [['Note', S.note.trim()]] : [])];
  last = { sent, rows, day: S.date, made: 'Made on ' + new Date().toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }) };
  $('sum').textContent = [VISITS[S.visit], S.concern, nice(S.date) + ', ' + clock(S.slot), S.name.trim() + ', ' + S.phone.trim(), S.note.trim()].filter(Boolean).join('\n');
  form.hidden = true; document.querySelector('.prog').hidden = true; $('done').hidden = false; $('done').focus({ preventScroll: true }); $('done').scrollIntoView({ block: 'center' });
  $('copy').textContent = 'Copy details'; $('pdf').textContent = 'Download PDF'; $('again').textContent = sent ? 'Book another' : 'Go back';
  if (sent) S = fresh(); // otherwise keep what the patient typed
});
$('again').onclick = reopen;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('sum').textContent); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('sum')); $('copy').textContent = 'Selected, now copy it'; } };
$('pdf').onclick = async () => {
  const button = $('pdf'), filename = `Nizami-appointment-${last.day}.pdf`; button.disabled = true; button.textContent = 'Preparing…';
  try {
    const data = await (await import('./pdf.js')).appointmentPdf(last);
    if (PREVIEW) {
      const downloads = await window.claude.use('downloads'); if (!downloads) throw new Error('Downloads are not available in this view.');
      await downloads.save({ filename, data });
    } else {
      const a = make('a', { href: URL.createObjectURL(data), download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    button.textContent = 'Download PDF';
  } catch (x) { console.warn('The PDF was not saved.', x); button.textContent = 'Not saved, try again'; }
  button.disabled = false;
};
all('[data-visit]').forEach(a => a.addEventListener('click', () => { S.visit = a.dataset.visit; S.step = 0; reopen(); }));

const names = [...CONCERNS.map(c => c[0]), 'Something else'];
$('concern').append(...names.map(c => make('option', { textContent: c })));

/* ---------- The appointment page: #book opens it, any other link returns to the website ---------- */
let homeY = 0;
const title = document.title, jump = y => scrollTo({ top: y, behavior: 'instant' });
function show(booking, target) {
  const was = document.body.classList.contains('booking');
  if (booking && !was) homeY = scrollY;
  document.body.classList.toggle('booking', booking); document.title = booking ? 'Request an appointment, Nizami Homoeopathy' : title;
  if (booking) { jump(0); if (!was) $('book-h').focus({ preventScroll: true }); }
  else if (target) target.scrollIntoView(was ? { behavior: 'instant' } : {}); else if (was) jump(homeY);
  onScroll();
}
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.classList.contains('skip')) return;
  const booking = a.hash === '#book'; if (!booking && !document.body.classList.contains('booking')) return;
  e.preventDefault(); try { history.pushState(null, '', a.hash); } catch { /* some previews lock the address */ }
  show(booking, booking ? null : $(a.hash.slice(1)));
});
addEventListener('popstate', () => show(location.hash === '#book'));
if (location.hash === '#book') show(true);
drawConcerns(); drawHours(); setInterval(drawHours, 60000);
const boot = d => { if (d?.S) S = { ...fresh(), ...d.S }; draw(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S })); hot?.ready ? hot.ready(boot) : boot(hot?.data);

/* ---------- Three.js motion, skipped for people who ask for less movement ---------- */
if (!calm) import('./motion.js').then(m => { m.start(); tellStep(); }).catch(e => console.warn('Motion is not available here; showing still pictures.', e));
