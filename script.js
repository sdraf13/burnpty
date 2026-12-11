/* BURN — script.js
   1. Ρυθμίσεις: γλώσσα (ελληνικά / αγγλικά) και θέμα (φωτεινό / σκοτεινό). Θυμάται την επιλογή.
   2. Γεμίζει τα στοιχεία του event από το SITE (index.html, SITE-DATA).
   3. Εναλλαγή χρώματος / όψης στη γκαλερί.
   4. Η φόρμα στέλνει την παραγγελία με email (FormSubmit) χωρίς να φύγεις από τη σελίδα. */

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
let lang = store.get('burn-lang') || 'el';  // προεπιλογή: ελληνικά
const T = () => TXT[lang];

// ---------- 1. Ρυθμίσεις ----------
const btn = document.getElementById('settings-btn');
const panel = document.getElementById('settings-panel');
function openPanel(open) {
  panel.hidden = !open;
  btn.setAttribute('aria-expanded', open);
}
btn.addEventListener('click', e => { e.stopPropagation(); openPanel(panel.hidden); });
document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target)) openPanel(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); btn.focus(); } });

// Τα ελληνικά κείμενα κρατιούνται από τη σελίδα, για να γυρίζει πίσω
const GR = {}, GR_ATTR = {};
document.querySelectorAll('[data-i18n]').forEach(el => { GR[el.dataset.i18n] = el.innerHTML; });
document.querySelectorAll('[data-i18n-alt]').forEach(el => { GR_ATTR['alt:' + el.dataset.i18nAlt] = el.alt; });
document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { GR_ATTR['ph:' + el.dataset.i18nPlaceholder] = el.placeholder; });

function eventDateLong() {
  if (lang === 'el') return SITE.event.dateLong;
  const [d, m, y] = SITE.event.dateShort.split('.').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return `${T().days[day]} ${SITE.event.dateShort}`;
}
function setLang(l) {
  lang = l; store.set('burn-lang', l);
  document.documentElement.lang = l;
  document.title = T().title;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    el.innerHTML = l === 'en' && EN[k] !== undefined ? EN[k] : GR[k];
  });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => {
    const k = el.dataset.i18nAlt; el.alt = l === 'en' && EN[k] ? EN[k] : GR_ATTR['alt:' + k];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const k = el.dataset.i18nPlaceholder; el.placeholder = l === 'en' && EN[k] ? EN[k] : GR_ATTR['ph:' + k];
  });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  form.querySelector('[name="_autoresponse"]').value = T().auto;
  form.querySelector('[name="Γλώσσα"]').value = l === 'en' ? 'English' : 'Ελληνικά';
  fillEvent();
  show();
}
function setTheme(t) {
  document.documentElement.dataset.theme = t; store.set('burn-theme', t);
  document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeSet === t));
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
document.querySelectorAll('[data-theme-set]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.themeSet)));

// ---------- 2. Event & νέα ----------
function fillEvent() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    const k = el.dataset.bind;
    const v = k === 'dateLong' ? eventDateLong() : SITE.event[k];
    if (v) el.textContent = v;
  });
  // Next session: στατική γραμμή + κινούμενες σειρές
  const ev = SITE.event, day = eventDateLong();
  const time = ev.time ? `${T().from} ${ev.time}` : '';
  document.querySelector('[data-next="static"]').textContent = [ev.venue, ev.address, day, time].filter(Boolean).join(' · ');
  const caps = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const clean = t => caps(t).replace(/[&<>]/g, '');
  const rows = {
    place: `<span>${clean(ev.venue)}</span><i>✦</i><span>${clean(ev.address)}</span><i>✦</i>`,
    // ημερομηνία και ώρα στην ίδια γραμμή
    when: `<span>${clean(day)}</span>` + (time ? `<span class="t">${clean(time)}</span>` : '') + '<i>✦</i>'
  };
  document.querySelectorAll('[data-mq]').forEach(track => {
    const one = rows[track.dataset.mq];
    const half = Array(6).fill(one).join('');
    track.innerHTML = half + half; // δύο ίδια μισά: η κίνηση γυρίζει χωρίς «κόψιμο»
  });
  const latest = [...SITE.updates].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (latest) document.getElementById('ig-latest').textContent = T().latest(latest.caption);
}

// ---------- 3. Γκαλερί ----------
const IMGS = {
  black: { back: 'img/back.jpg', front: 'img/front.jpg' },
  white: { back: 'img/back-white.jpg', front: 'img/front-white.jpg' }
};
let color = 'black', view = 'back';
const mainImg = document.getElementById('main-img');
function show() {
  const c = IMGS[color], name = T().colour[color];
  mainImg.src = c[view];
  mainImg.alt = `BURN Tee ${name.toLowerCase()}, ${T().alt[view]}`;
  document.getElementById('th-back').src = c.back;
  document.getElementById('th-front').src = c.front;
  document.getElementById('spec-color').textContent = T().spec(name);
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  document.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', b.dataset.color === color));
}
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; show(); }));
document.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => {
  color = b.dataset.color; show();
  // το χρώμα της γκαλερί επιλέγεται και στη φόρμα
  const r = document.querySelector(`input[name="Χρώμα"][value="${color === 'black' ? 'Μαύρη' : 'Λευκή'}"]`);
  if (r) r.checked = true;
}));
['img/back-white.jpg', 'img/front-white.jpg', 'img/front.jpg'].forEach(src => { const i = new Image(); i.src = src; });

// ---------- 4. Φόρμα παραγγελίας ----------
/* Πού πάει η παραγγελία. Αν αλλάξουμε υπηρεσία email, αλλάζει μόνο αυτή η γραμμή. */
const ORDER_ENDPOINT = 'https://formsubmit.co/ajax/b8f663f0fc0e0dab29b6f9c9f94a46c2';  // κρυφός κωδικός του sdraf13@gmail.com
const ORDER_EMAIL = 'sdraf13@gmail.com';

const form = document.getElementById('order-form');
const status = document.getElementById('status');
const submit = document.getElementById('submit');
const FIELDS = ['Χρώμα', 'Μέγεθος', 'Ποσότητα', 'Ονοματεπώνυμο', 'email', 'Τηλέφωνο', 'Instagram', 'Σχόλια', 'Γλώσσα'];
function say(text, kind) { status.textContent = text; status.className = 'status ' + kind; }
function orderText(d) { return FIELDS.map(k => `${k === 'email' ? 'Email' : k}: ${d[k] || ''}`).join('\n'); }
function mailtoLink(d, subject) {
  return `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(orderText(d))}`;
}
function showDone() {
  const box = document.createElement('div');
  box.className = 'done'; box.setAttribute('role', 'status'); box.tabIndex = -1;
  box.innerHTML = `<h3>${T().okTitle}</h3><p>${T().ok}</p><button type="button" class="btn btn-line">${T().again}</button>`;
  box.querySelector('button').addEventListener('click', () => { box.remove(); form.hidden = false; });
  form.hidden = true; form.after(box); box.focus();
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (form._honey.value) return; // spam bot
  const size = form.querySelector('input[name="Μέγεθος"]:checked');
  if (!form.checkValidity() || !size) {
    say(!size ? T().needSize : T().needFields, 'err');
    (size ? form.querySelector(':invalid') : form.querySelector('input[name="Μέγεθος"]')).focus();
    return;
  }
  const data = Object.fromEntries(new FormData(form).entries());
  const subject = `Νέα παραγγελία BURN Tee — ${data['Ονοματεπώνυμο']} (${data['Χρώμα']} ${data['Μέγεθος']} ×${data['Ποσότητα']})`;
  data._subject = subject;
  delete data._next;
  submit.disabled = true; submit.textContent = T().sending;
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(ORDER_ENDPOINT, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || out.success === 'false' || out.success === false) throw new Error(out.message || res.status);
    form.reset(); status.className = 'status';
    showDone();
  } catch (err) {
    // Η υπηρεσία δεν απάντησε: ανοίγει email με την παραγγελία έτοιμη, για να μη χαθεί
    say(T().err, 'err');
    const a = document.createElement('a');
    a.className = 'btn btn-red'; a.href = mailtoLink(data, subject); a.textContent = T().mailBtn;
    status.append(document.createElement('br'), a);
    status.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } finally {
    clearTimeout(timer);
    submit.disabled = false;
    submit.innerHTML = lang === 'en' ? EN['f.submit'] : GR['f.submit'];
  }
});

// ---------- έναρξη ----------
setTheme(document.documentElement.dataset.theme || 'light');
setLang(lang);
