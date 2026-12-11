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
const form = document.getElementById('order-form');
const status = document.getElementById('status');
const submit = document.getElementById('submit');
function say(text, kind) { status.textContent = text; status.className = 'status ' + kind; }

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
  data._subject = `Νέα παραγγελία BURN Tee — ${data['Ονοματεπώνυμο']} (${data['Χρώμα']} ${data['Μέγεθος']} ×${data['Ποσότητα']})`;
  delete data._next;
  submit.disabled = true; submit.textContent = T().sending;
  try {
    const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || out.success === 'false' || out.success === false) throw new Error(out.message || 'error');
    form.reset();
    say(T().ok, 'ok');
  } catch (err) {
    say(T().err, 'err');
  } finally {
    submit.disabled = false;
    submit.innerHTML = lang === 'en' ? EN['f.submit'] : GR['f.submit'];
  }
});

// ---------- έναρξη ----------
setTheme(document.documentElement.dataset.theme || 'light');
setLang(lang);
