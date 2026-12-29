const ui = { lists: {}, att: null, rep: null, exam: null, sheetCircle: '' };

// Club mark: rub el hizb around an open book
const logo = (cls, dark) => `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true"><g fill="${dark ? '#f4ad1f' : '#0d6e54'}"><rect x="17" y="17" width="66" height="66" rx="5"/><rect x="17" y="17" width="66" height="66" rx="5" transform="rotate(45 50 50)"/></g>
  <circle cx="50" cy="50" r="30" fill="${dark ? '#0a3a2f' : '#fff'}"/><path d="M50 66c-6-5-13-6-20-5V38c7-1 14 0 20 5 6-5 13-6 20-5v23c-7-1-14 0-20 5z" fill="${dark ? '#fff' : '#f4ad1f'}"/><path d="M50 43v23" stroke="${dark ? '#0a3a2f' : '#fff'}" stroke-width="3"/></svg>`;

const arch = name => `<span class="arch" aria-hidden="true">${esc(shortTeacher(name).trim()[0] ?? '')}</span>`;
const strip = n => `<span class="strip" role="img" aria-label="${n} من 60 حزباً">${Array.from({ length: 60 }, (_, i) => `<b class="${i < n ? 'on' : ''}"></b>`).join('')}</span>`;
const stars = (n, tone, next) => `<div class="stars ${tone}" role="img" aria-label="${n} من 60 حزباً">${Array.from({ length: 60 }, (_, i) => `<b class="${i < n ? 'on' : next && i === n ? 'next' : ''}">${i + 1}</b>`).join('')}</div>`;
const past = list => `<span class="past" role="img" aria-label="${list.map(a => STATUS[a.status][0]).join('، ')}">${list.map(a => `<i class="${a.status}"></i>`).join('')}</span>`;

// The halaqa: one seat per student, the teacher's place at the top.
function ring(students, statusOf, { dark, act, center = '' } = {}) {
  const n = students.length, two = n > 34, C = 100;
  const c = dark ? { p: '#a5e3c4', l: '#f4ad1f', a: '#ff8fa3', none: '#2b6153', t: '#fff' } : { p: '#0d6e54', l: '#f4ad1f', a: '#b8284a', none: '#cbd8c9', t: '#10261e' };
  const seats = students.map((s, i) => {
    const inner = two && i % 2, count = two ? Math.ceil(n / 2) : n, k = two ? Math.floor(i / 2) : i;
    const R = inner ? 66 : 86, size = Math.min(8, Math.PI * R / (count + 3) * .74);
    const a = (18 + (k + .5) / count * 324) * Math.PI / 180, x = C + R * Math.sin(a), y = C - R * Math.cos(a), st = statusOf(s);
    const fill = st === 'a' ? 'none' : c[st ?? 'none'];
    return `<circle class="seat" style="--i:${i}" ${act ? `data-act="${act}" data-id="${esc(s.id)}"` : ''} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(st === 'a' ? size - 1.2 : size).toFixed(1)}" fill="${fill}" ${st === 'a' ? `stroke="${c.a}" stroke-width="2.4" pointer-events="all"` : ''}><title>${esc(fullName(s))}${st ? '، ' + STATUS[st][0] : ''}</title></circle>`;
  }).join('');
  return `<div class="relative aspect-square w-full"><svg viewBox="0 0 200 200" class="w-full h-full overflow-visible" role="img" aria-label="حلقة من ${nStudents(n)}"><path d="M91 23v-9a9 9 0 0 1 18 0v9z" fill="${c.t}"/>${seats}</svg><div class="absolute inset-[24%] grid place-content-center text-center pointer-events-none">${center}</div></div>`;
}

function toast(msg, bad) {
  const t = document.createElement('div');
  t.className = `pointer-events-auto rounded-full ps-2 pe-6 py-2 font-semibold text-white flex items-center gap-3 ${bad ? 'bg-pom' : 'bg-ink'}`;
  t.innerHTML = `<span class="grid place-items-center w-9 h-9 rounded-full ${bad ? 'bg-white text-pom' : 'bg-saf text-ink'}">${icon(bad ? 'i-warning' : 'i-check')}</span>${esc(msg)}`;
  $('#toasts').append(t);
  setTimeout(() => t.remove(), 4000);
}

const dlg = () => $('#dlg');
function openDialog(html) { const d = dlg(); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; return d; }
const closeDialog = () => { if (dlg().open) dlg().close(); };
const dlgHead = title => `<div class="flex items-start justify-between gap-4 px-6 sm:px-8 pt-7 pb-2"><h2 class="text-3xl font-bold">${esc(title)}</h2><button type="button" class="round bg-paper" data-act="close-dialog" aria-label="إغلاق">${icon('i-x')}</button></div>`;
const act = (label, ic, attrs = '', cls = '') => `<button class="act ${cls}" ${attrs}>${label}<i>${icon(ic)}</i></button>`;
const quiet = (label, attrs, cls = '') => `<button type="button" class="quiet ${cls}" ${attrs}>${label}</button>`;
const optionList = (opts, val) => opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('');
const selectWell = (label, attrs, opts, val) => `<label class="well"><span>${label}</span><select ${attrs}>${optionList(opts, val)}</select>${icon('i-caret-down')}</label>`;
const pick = (opts, val, name) => `<div class="pick" role="group">${opts.map(([v, l]) => `<button type="button" aria-pressed="${String(v) === String(val)}" data-act="${name}" data-id="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;

// fields: { name, label, type, options, required, min, max, step, pattern, hint, half, check(value) -> error }
function openForm({ title, fields, values = {}, submit = 'حفظ', onSave, extra = '' }) {
  const input = f => {
    const base = `id="f-${f.name}" name="${f.name}" ${f.required ? 'required' : ''}`, v = values[f.name] ?? '';
    if (f.type === 'select') return `<select ${base}><option value="">اختر</option>${optionList(f.options, v)}</select>${icon('i-caret-down')}`;
    const more = ['min', 'max', 'step', 'pattern', 'maxlength'].filter(k => f[k] != null).map(k => `${k}="${esc(f[k])}"`).join(' ');
    return `<input ${base} type="${f.type || 'text'}" ${more} value="${esc(v)}" ${f.ltr ? 'dir="ltr" style="text-align:right"' : ''}>`;
  };
  const d = openDialog(`${dlgHead(title)}<form class="px-6 sm:px-8 py-5 grid grid-cols-2 gap-3" novalidate>
    ${fields.map(f => `<div class="${f.half ? '' : 'col-span-2'}"><label class="well"><span>${esc(f.label)}${f.required ? '' : ' (اختياري)'}</span>${input(f)}</label>
      ${f.hint ? `<p class="text-sm text-mute mt-1 px-4">${esc(f.hint)}</p>` : ''}<p class="text-sm font-semibold text-pom mt-1 px-4 hidden" data-err="${f.name}"></p></div>`).join('')}
    <div class="col-span-2 flex flex-wrap items-center gap-5 pt-4">${act(esc(submit), 'i-check')}${quiet('إلغاء', 'data-act="close-dialog"')}<span class="ms-auto">${extra}</span></div></form>`);
  const form = $('form', d);
  form.onsubmit = e => {
    e.preventDefault();
    const out = {}; let first = null;
    fields.forEach(f => {
      const el = form.elements[f.name], raw = el.value.trim();
      out[f.name] = f.type === 'number' && raw !== '' ? Number(raw) : raw;
      let err = '';
      if (f.required && raw === '' && !el.validity.badInput) err = 'هذا الحقل مطلوب';
      else if (!el.validity.valid && !el.validity.valueMissing) err = f.invalid || 'القيمة غير صحيحة';
      else if (f.check && raw !== '') err = f.check(out[f.name], form) || '';
      const p = $(`[data-err="${f.name}"]`, form);
      p.textContent = err; p.classList.toggle('hidden', !err);
      el.closest('.well').classList.toggle('err', !!err); el.setAttribute('aria-invalid', !!err);
      if (err && !first) first = el;
    });
    if (first) return first.focus();
    closeDialog(); onSave(out);
  };
  if (matchMedia('(min-width:640px)').matches) $('input,select', form)?.focus();
}
function confirmDelete(title, text, onYes, yes = 'نعم، احذف') {
  const d = openDialog(`${dlgHead(title)}<div class="px-6 sm:px-8 pb-10"><p class="text-lg">${esc(text)}</p><div class="flex items-center gap-6 mt-7">${act(yes, 'i-trash', 'data-yes', 'bad')}${quiet('تراجع', 'data-act="close-dialog"')}</div></div>`);
  $('[data-yes]', d).onclick = () => { closeDialog(); onYes(); };
}
function showCredentials(name, login, password) {
  openDialog(`${dlgHead('بيانات الدخول')}<div class="px-6 sm:px-8 pb-10"><p class="text-lg">سلّم هذه البيانات إلى <b>${esc(name)}</b>.</p>
    <dl class="mt-6 rounded-3xl bg-deep text-white p-6 space-y-4"><div><dt class="text-mint text-sm">اسم الدخول</dt><dd class="text-xl font-semibold break-all"><bdi>${esc(login)}</bdi></dd></div><div><dt class="text-mint text-sm">كلمة المرور</dt><dd class="text-3xl font-semibold tracking-wider"><bdi>${esc(password)}</bdi></dd></div></dl>
    <div class="mt-7">${act('تم', 'i-check', 'data-act="close-dialog"')}</div></div>`);
}

const pageHead = (title, sub, action = '') => `<div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 mb-8"><div class="max-w-2xl"><h1 class="text-4xl sm:text-5xl font-bold !leading-tight">${esc(title)}</h1>${sub ? `<p class="text-mute text-lg mt-1">${sub}</p>` : ''}</div><div class="flex flex-wrap items-center gap-5 no-print">${action}</div></div>`;
const nothing = t => `<p class="py-14 text-center text-mute text-lg">${t}</p>`;

// A searchable list that grows on demand. filter: { label, options, test }, sorts: [label, compare][]
function mountList(el, { id, rows, search, row, filter, sorts, unit, step = 15, empty = 'لا يوجد شيء هنا بعد' }) {
  const st = ui.lists[id] ??= { q: '', f: '', s: 0, n: step };
  el.innerHTML = `<div class="on-paper grid grid-cols-2 sm:grid-cols-[2fr_1fr_1fr] gap-3 mb-4 no-print"><label class="well col-span-2 sm:col-span-1"><span>بحث</span><input type="search" value="${esc(st.q)}" placeholder="اكتب اسماً أو رقماً"></label>
    ${filter ? selectWell(filter.label, 'data-f', [['', 'الكل'], ...filter.options], st.f) : ''}${sorts ? selectWell('الترتيب', 'data-s', sorts.map((s, i) => [i, s[0]]), st.s) : ''}</div>
    <div class="bg-white rounded-[2rem] p-2 sm:p-3" data-rows></div><div class="flex items-center justify-center gap-6 pt-5" data-foot></div>`;
  const draw = () => {
    const q = st.q.trim().toLowerCase();
    let list = rows.filter(r => (!q || search(r).toLowerCase().includes(q)) && (!st.f || !filter || filter.test(r, st.f)));
    if (sorts) list = list.slice().sort(sorts[st.s][1]);
    $('[data-rows]', el).innerHTML = list.slice(0, st.n).map(row).join('') || nothing(q || st.f ? 'لا نتائج مطابقة. جرّب كلمة أخرى.' : empty);
    $('[data-foot]', el).innerHTML = list.length ? `<span class="text-mute" data-count>${Math.min(st.n, list.length)} من ${list.length} ${unit}</span>${list.length > st.n ? quiet(`عرض المزيد`, 'data-more') : ''}` : '';
  };
  $('input', el).oninput = e => { st.q = e.target.value; st.n = step; draw(); };
  if (filter) $('[data-f]', el).onchange = e => { st.f = e.target.value; st.n = step; draw(); };
  if (sorts) $('[data-s]', el).onchange = e => { st.s = +e.target.value; draw(); };
  $('[data-foot]', el).onclick = e => { if (e.target.closest('[data-more]')) { st.n += step * 2; draw(); } };
  draw();
}

function printHTML(html) {
  $('#print-area').innerHTML = html;
  document.body.classList.add('printing');
  Promise.all($$('#print-area img').map(i => i.decode().catch(() => {}))).then(() => window.print());
}
window.addEventListener('afterprint', () => { document.body.classList.remove('printing'); $('#print-area').innerHTML = ''; });
