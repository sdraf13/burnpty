/* BURN — script.js
   1. Γεμίζει τα στοιχεία του event από το SITE (index.html, SITE-DATA).
   2. Εναλλαγή χρώματος / όψης στη γκαλερί.
   3. Η φόρμα στέλνει την παραγγελία με email (FormSubmit) χωρίς να φύγεις από τη σελίδα. */

// 1. Event & νέα
document.querySelectorAll('[data-bind]').forEach(el => {
  const v = SITE.event[el.dataset.bind];
  if (v) el.textContent = v;
});
const latest = [...SITE.updates].sort((a, b) => b.date.localeCompare(a.date))[0];
if (latest) {
  const p = document.getElementById('ig-latest');
  p.textContent = `Τελευταίο post: «${latest.caption}»`;
}

// 2. Γκαλερί
const COLORS = {
  black: { name: 'Μαύρη', back: 'img/back.jpg', front: 'img/front.jpg' },
  white: { name: 'Λευκή', back: 'img/back-white.jpg', front: 'img/front-white.jpg' }
};
const ALT = { back: 'πίσω όψη: BURN με τον ορισμό και barcode', front: 'μπροστινή όψη: λογότυπο BURN στο στήθος' };
let color = 'black', view = 'back';
const mainImg = document.getElementById('main-img');
function show() {
  const c = COLORS[color];
  mainImg.src = c[view];
  mainImg.alt = `BURN Tee ${c.name.toLowerCase()}, ${ALT[view]}`;
  document.getElementById('th-back').src = c.back;
  document.getElementById('th-front').src = c.front;
  document.getElementById('spec-color').textContent = `${c.name}, κόκκινο τύπωμα`;
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  document.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', b.dataset.color === color));
}
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; show(); }));
document.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => { color = b.dataset.color; show(); }));
['img/back-white.jpg', 'img/front-white.jpg', 'img/front.jpg'].forEach(src => { const i = new Image(); i.src = src; });

// Τα κουμπιά «Θέλω τη μαύρη / λευκή» προεπιλέγουν χρώμα στη φόρμα
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => {
  const r = document.querySelector(`input[name="Χρώμα"][value="${a.dataset.pick}"]`);
  if (r) r.checked = true;
}));

// 3. Φόρμα παραγγελίας
const form = document.getElementById('order-form');
const status = document.getElementById('status');
const submit = document.getElementById('submit');
function say(text, kind) { status.textContent = text; status.className = 'status ' + kind; }

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (form._honey.value) return; // spam bot
  const size = form.querySelector('input[name="Μέγεθος"]:checked');
  if (!form.checkValidity() || !size) {
    say(!size ? 'Διάλεξε μέγεθος.' : 'Συμπλήρωσε τα πεδία με το *.', 'err');
    (form.querySelector(':invalid') || form.querySelector('input[name="Μέγεθος"]')).focus();
    return;
  }
  const data = Object.fromEntries(new FormData(form).entries());
  data._subject = `Νέα παραγγελία BURN Tee — ${data['Ονοματεπώνυμο']} (${data['Χρώμα']} ${data['Μέγεθος']} ×${data['Ποσότητα']})`;
  delete data._next;
  submit.disabled = true; submit.textContent = 'Αποστολή…';
  try {
    const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || out.success === 'false' || out.success === false) throw new Error(out.message || 'error');
    form.reset();
    say('Η παραγγελία στάλθηκε! Θα σου απαντήσουμε σύντομα στο email σου.', 'ok');
  } catch (err) {
    say('Κάτι πήγε στραβά με την αποστολή. Δοκίμασε ξανά ή στείλε μας στο Instagram @burnpty.', 'err');
  } finally {
    submit.disabled = false; submit.textContent = 'Στείλε την παραγγελία';
  }
});
