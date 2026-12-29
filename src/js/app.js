function render() {
  const app = $('#app');
  document.title = db.settings.name;
  if (session && !me()) session = null;
  if (!session) { app.innerHTML = loginView(ui.loginTab); bindLogin(); return; }
  let [route, arg] = location.hash.replace(/^#\//, '').split('/');
  const allowed = route === 'transcript' || NAV.some(n => n[0] === route && n[3].split(' ').includes(session.role));
  if (!allowed) { route = session.role === 'student' ? 'me' : 'dashboard'; arg = undefined; history.replaceState(null, '', '#/' + route); }
  const same = ui.route === route + '/' + (arg ?? ''), y = scrollY;
  ui.route = route + '/' + (arg ?? '');
  app.innerHTML = shell(route);
  views[route]($('#view'), arg);
  $$('.pick [aria-pressed=true], .pick [aria-current], #matrix [aria-pressed=true], [data-act=att-date][aria-pressed=true]').forEach(b => {
    const box = b.closest('.overflow-x-auto, .pick'), r = b.getBoundingClientRect(), o = box.getBoundingClientRect();
    box.scrollLeft += r.left + r.width / 2 - o.left - o.width / 2;
  });
  scrollTo(0, same ? y : 0);
}

function login(role, id) {
  session = { role, id };
  store.set(SESSION, JSON.stringify(session));
  Object.assign(ui, { lists: {}, att: null, rep: null, exam: null, sheetCircle: '', route: '' });
  history.replaceState(null, '', role === 'student' ? '#/me' : '#/dashboard');
  render();
}
function bindLogin() {
  $('#login').onsubmit = e => {
    e.preventDefault();
    const id = $('#lg-id').value.trim().toLowerCase(), pw = $('#lg-pw').value, err = $('#lg-err');
    const student = e.target.dataset.tab === 'student';
    const u = student ? db.students.find(s => s.mat === id) : db.users.find(x => x.email.toLowerCase() === id);
    const msg = !id || !pw ? 'أدخل بيانات الدخول كاملة' : !u || u.password !== pw ? 'بيانات الدخول غير صحيحة' : !student && !u.active ? 'هذا الحساب موقوف. تواصل مع الإدارة.' : '';
    err.textContent = msg; err.classList.toggle('hidden', !msg);
    if (!msg) login(student ? 'student' : u.role, u.id);
  };
}

const done = msg => { saveDb(); render(); toast(msg); };
const uniqueEmail = id => v => db.users.some(u => u.id !== id && u.email.toLowerCase() === v.toLowerCase()) && 'هذا البريد مستعمل في حساب آخر';
const emailField = id => ({ name: 'email', label: 'البريد الإلكتروني', type: 'email', required: true, ltr: true, invalid: 'أدخل بريداً إلكترونياً صحيحاً', check: uniqueEmail(id) });
const lastAdmin = u => u.role === 'admin' && u.active && db.users.filter(x => x.role === 'admin' && x.active).length === 1;
function newMatricule() {
  const y = String(new Date().getFullYear()); let m;
  do m = y + String(Math.floor(1000 + Math.random() * 9000)); while (db.students.some(s => s.mat === m));
  return m;
}
function resetPassword(person, name, loginId) {
  person.password = tempPassword(); saveDb(); showCredentials(name, loginId, person.password);
}

const actions = {
  'login-tab': id => { ui.loginTab = id; render(); },
  'demo-login': r => {
    const u = r === 'student' ? db.students[0] : db.users.find(x => x.role === r && x.active);
    if (!u) return toast('لا يوجد حساب متاح لهذا الدور', true);
    login(r, u.id);
  },
  'toggle-pw': () => { const i = $('#lg-pw'); i.type = i.type === 'password' ? 'text' : 'password'; },
  logout() { closeDialog(); session = null; store.del(SESSION); history.replaceState(null, '', '#/'); render(); },
  account() {
    const name = session.role === 'student' ? fullName(me()) : me().name, rest = navFor().filter(n => !n[4]);
    openDialog(`${dlgHead(name)}<p class="px-6 sm:px-8 text-mute mb-4">${ROLE[session.role]}</p>${navLinks(rest)}<div class="px-6 sm:px-8 pb-8 flex flex-col items-start">${quiet(icon('i-arrow-counter-clockwise') + 'إعادة ضبط بيانات التجربة', 'data-act="reset-demo"')}${quiet(icon('i-sign-out') + 'تسجيل الخروج', 'data-act="logout"', 'bad')}</div>`);
  },
  more: () => openDialog(dlgHead('المزيد') + navLinks(navFor().slice(4))),
  bell() {
    const acts = myActivities();
    openDialog(`${dlgHead('الإشعارات')}<ol class="px-6 sm:px-8 pb-10">${acts.slice(0, 12).map(a => `<li class="flex gap-4 py-3"><span class="text-2xl text-zel mt-0.5">${icon(a.icon)}</span><span class="flex-1"><b>${esc(a.text)}</b><span class="block text-sm text-mute">${dayName(a.date)} <bdi>${fmtDate(a.date)}</bdi></span></span>${a.unread ? '<span class="stardot mt-2" title="جديد"></span>' : ''}</li>`).join('') || nothing('لا إشعارات')}</ol>`);
    if (acts.some(a => a.unread)) { acts.forEach(a => { a.unread = false; }); saveDb(); $('[data-act=bell] .stardot')?.remove(); }
  },
  'reset-demo': () => confirmDelete('إعادة ضبط التجربة', 'ستُحذف كل تعديلاتك وتعود البيانات الأصلية.', () => { db = seed(); Object.assign(ui, { lists: {}, att: null, rep: null, exam: null, sheetCircle: '' }); done('عادت البيانات الأصلية'); }, 'أعد الضبط'),
  'student-open': id => { const s = byId(db.students, id); if (s) studentDrawer(s); },
  'att-circle': id => { ui.att.circle = id; render(); }, 'att-date': d => { ui.att.date = d; render(); }, 'att-jump': id => ui.attApi.jump(id), 'all-present': () => ui.attApi.all(),
  'exam-pick': id => { ui.exam = id; delete ui.lists.exams; render(); }, 'sheet-circle': id => { ui.sheetCircle = id; render(); },
  'rep-pick': v => { const [date, circle] = v.split('|'); ui.rep = { date, circle }; render(); },
  'open-report': id => { const d = sessionDates(); ui.rep = { date: d[d.length - 1], circle: id }; location.hash = '#/reports'; },
  'print-report': k => printHTML(reportHTML(ui.rep.date, k === 'all' ? myCircles().map(c => c.id) : [ui.rep.circle])),
  'close-dialog': closeDialog,

  'student-form'(id) {
    const s = byId(db.students, id);
    openForm({
      title: s ? 'تعديل بيانات الطالب' : 'إضافة طالب جديد', submit: s ? 'تحديث' : 'إضافة', values: s ?? { mat: newMatricule(), hizb: 0 },
      fields: [
        { name: 'mat', label: 'رقم التسجيل (8 أرقام)', required: true, pattern: '[0-9]{8}', maxlength: 8, invalid: 'رقم التسجيل يتكون من 8 أرقام', check: v => db.students.some(x => x.id !== id && x.mat === v) && 'رقم التسجيل مستعمل' },
        { name: 'lastName', label: 'اللقب', required: true, half: true }, { name: 'firstName', label: 'الاسم', required: true, half: true },
        { name: 'gender', label: 'الجنس', type: 'select', required: true, half: true, options: [['m', 'ذكر'], ['f', 'أنثى']] },
        { name: 'birth', label: 'تاريخ الميلاد', type: 'date', required: true, half: true, max: today(), invalid: 'تاريخ الميلاد غير صحيح' },
        { name: 'circleId', label: 'الحلقة', type: 'select', required: true, half: true, options: db.circles.map(c => [c.id, c.name]) },
        { name: 'levelId', label: 'المستوى', type: 'select', required: true, half: true, options: db.settings.levels.map(l => [l.id, l.name]) },
        { name: 'hizb', label: 'الأحزاب المحفوظة', type: 'number', required: true, min: 0, max: 60, step: 1, invalid: 'أدخل عدداً بين 0 و60', half: true },
        { name: 'phone', label: 'هاتف الولي', type: 'tel', ltr: true, half: true }
      ],
      onSave(v) {
        if (s) { Object.assign(s, v); if (ui.att) ui.att.drafts = {}; return done('تم تحديث بيانات الطالب'); }
        const n = { id: uid(), ...v, password: tempPassword() };
        db.students.unshift(n);
        log('i-user-plus', 'إضافة طالب جديد: ' + fullName(n), n.circleId);
        done('تمت إضافة الطالب'); showCredentials(fullName(n), n.mat, n.password);
      }
    });
  },
  'student-pw': id => { const s = byId(db.students, id); resetPassword(s, fullName(s), s.mat); },
  'student-del'(id) {
    const s = byId(db.students, id);
    confirmDelete('حذف طالب', `سيُحذف ${fullName(s)} مع سجل حضوره ونتائجه نهائياً.`, () => {
      db.students = db.students.filter(x => x !== s); db.attendance = db.attendance.filter(a => a.studentId !== id); db.results = db.results.filter(r => r.studentId !== id);
      done('تم حذف الطالب');
    });
  },

  'teacher-form'(id) {
    const t = byId(db.users, id);
    openForm({
      title: t ? 'تعديل بيانات المعلم' : 'إضافة معلم جديد', values: t,
      fields: [{ name: 'name', label: 'الاسم الكامل', required: true }, emailField(id), { name: 'phone', label: 'الهاتف', type: 'tel', half: true, ltr: true }, { name: 'spec', label: 'التخصص', half: true }],
      onSave(v) {
        if (t) { Object.assign(t, v); return done('تم تحديث بيانات المعلم'); }
        const n = { id: uid(), ...v, role: 'teacher', active: true, password: tempPassword() };
        db.users.push(n); log('i-user', 'إضافة معلم جديد: ' + n.name);
        done('تمت إضافة المعلم'); showCredentials(n.name, n.email, n.password);
      }
    });
  },
  'user-form'(id) {
    const u = byId(db.users, id);
    openForm({
      title: u ? 'تعديل المستخدم' : 'إضافة مستخدم', values: u ? { ...u, active: u.active ? '1' : '0' } : { active: '1' },
      fields: [{ name: 'name', label: 'الاسم الكامل', required: true }, emailField(id),
        { name: 'role', label: 'الدور', type: 'select', required: true, half: true, options: [['admin', ROLE.admin], ['teacher', ROLE.teacher]], check: v => u && lastAdmin(u) && v !== 'admin' && 'يجب أن يبقى مدير واحد على الأقل' },
        { name: 'active', label: 'الحالة', type: 'select', required: true, half: true, options: [['1', 'نشط'], ['0', 'موقوف']], check: v => u && v === '0' && (u.id === session.id || lastAdmin(u)) && 'لا يمكن إيقاف هذا الحساب' }],
      onSave(v) {
        v.active = v.active === '1';
        if (u) {
          Object.assign(u, v);
          if (u.role !== 'teacher') db.circles.forEach(c => { if (c.teacherId === u.id) c.teacherId = ''; });
          if (u.id === session.id && u.role !== session.role) return login(u.role, u.id), saveDb();
          return done('تم تحديث المستخدم');
        }
        const n = { id: uid(), phone: '', spec: '', ...v, password: tempPassword() };
        db.users.push(n); done('تمت إضافة المستخدم'); showCredentials(n.name, n.email, n.password);
      }
    });
  },
  'user-pw': id => { const u = byId(db.users, id); resetPassword(u, u.name, u.email); },
  'user-del'(id) {
    const u = byId(db.users, id), n = db.circles.filter(c => c.teacherId === id).length;
    if (lastAdmin(u)) return toast('يجب أن يبقى مدير واحد على الأقل', true);
    confirmDelete('حذف حساب', `سيُحذف حساب ${u.name}.${n ? ' ستبقى حلقاته دون معلم إلى أن تسندها إلى معلم آخر.' : ''}`, () => {
      db.users = db.users.filter(x => x !== u); db.circles.forEach(c => { if (c.teacherId === id) c.teacherId = ''; }); done('تم حذف الحساب');
    });
  },

  'circle-form'(id) {
    const c = byId(db.circles, id);
    openForm({
      title: c ? 'تعديل الحلقة' : 'إضافة حلقة جديدة', values: c,
      fields: [{ name: 'name', label: 'اسم الحلقة', required: true }, { name: 'teacherId', label: 'المعلم', type: 'select', required: true, options: teachers().map(t => [t.id, t.name]) }],
      onSave(v) {
        if (c) { Object.assign(c, v); return done('تم تحديث الحلقة'); }
        const n = { id: uid(), created: today(), ...v };
        db.circles.push(n); log('i-circle-dashed', 'إضافة حلقة جديدة: ' + n.name, n.id); done('تمت إضافة الحلقة');
      }
    });
  },
  'circle-att': id => { ui.att = { drafts: ui.att?.drafts ?? {}, date: today(), circle: id }; location.hash = '#/attendance'; },
  'circle-del'(id) {
    const c = byId(db.circles, id), n = db.students.filter(s => s.circleId === id).length;
    if (n) return toast(`انقل طلاب هذه الحلقة (${n}) إلى حلقة أخرى قبل حذفها`, true);
    confirmDelete('حذف حلقة', `ستُحذف ${c.name} نهائياً.`, () => { db.circles = db.circles.filter(x => x !== c); done('تم حذف الحلقة'); });
  },

  'result-form'(id) {
    const r = byId(db.results, id);
    openForm({
      title: r ? 'تعديل النتيجة' : 'إضافة نتيجة جديدة', values: r ?? { date: today(), contestId: ui.exam }, extra: r ? quiet('حذف النتيجة', `data-act="result-del" data-id="${r.id}"`, 'bad') : '',
      fields: [
        { name: 'studentId', label: 'الطالب', type: 'select', required: true, options: myStudents().slice().sort((a, b) => cmp(fullName(a), fullName(b))).map(s => [s.id, `${fullName(s)} (${circleName(s.circleId)})`]) },
        { name: 'contestId', label: 'المسابقة / الاختبار', type: 'select', required: true, options: db.settings.contests.map(c => [c.id, c.name]), check: (v, f) => db.results.some(x => x.id !== id && x.contestId === v && x.studentId === f.elements.studentId.value) && 'لهذا الطالب نتيجة مسجلة في هذا الاختبار' },
        { name: 'note', label: 'الدرجة من 20', type: 'number', required: true, half: true, min: 0, max: 20, step: .25, invalid: 'أدخل درجة بين 0 و20 (بخطوة 0.25)' },
        { name: 'date', label: 'التاريخ', type: 'date', required: true, half: true, max: today(), invalid: 'التاريخ غير صحيح' },
        { name: 'remark', label: 'ملاحظات', hint: 'إذا تُركت فارغة يُكتب التقدير تلقائياً حسب الدرجة.' }
      ],
      onSave(v) {
        v.remark ||= grade(v.note);
        if (r) { Object.assign(r, v); return done('تم تحديث النتيجة'); }
        db.results.push({ id: uid(), ...v }); ui.exam = v.contestId;
        const s = byId(db.students, v.studentId);
        log('i-exam', `تسجيل نتيجة ${fullName(s)} في ${contestName(v.contestId)}`, s.circleId); done('تمت إضافة النتيجة');
      }
    });
  },
  'result-del': id => confirmDelete('حذف نتيجة', 'ستُحذف هذه النتيجة من السجل ومن كشف النقاط.', () => { db.results = db.results.filter(r => r.id !== id); done('تم حذف النتيجة'); }),

  'item-form'(id, { key }) {
    const list = db.settings[key], it = byId(list, id);
    openForm({ title: it ? 'تعديل الاسم' : 'إضافة عنصر', values: it, fields: [{ name: 'name', label: 'الاسم', required: true, check: v => list.some(x => x.id !== id && x.name === v) && 'هذا الاسم موجود' }], onSave(v) { it ? it.name = v.name : list.push({ id: uid(), name: v.name }); done('تم الحفظ'); } });
  },
  'item-del'(id, { key }) {
    const used = key === 'levels' ? db.students.some(s => s.levelId === id) : db.results.some(r => r.contestId === id);
    if (used) return toast(key === 'levels' ? 'هذا المستوى مستعمل لدى بعض الطلاب' : 'توجد نتائج مسجلة في هذا الاختبار', true);
    confirmDelete('حذف', `سيُحذف ${byId(db.settings[key], id).name}.`, () => { db.settings[key] = db.settings[key].filter(x => x.id !== id); done('تم الحذف'); });
  },

  'login-help'() {
    const role = ui.loginTab === 'student' ? 'student' : 'teacher', p = helpFor(role).find(t => t.id === 'start').parts[0];
    openDialog(`${dlgHead('كيف أدخل؟')}<div class="px-6 sm:px-8 pb-10 pt-3"><ol class="space-y-4">${p.steps.map((s, i) => `<li class="flex gap-3 text-lg">${stepNo(i + 1, 'mt-0.5')}<span>${s[1]}</span></li>`).join('')}</ol><p class="mt-6 text-mute">${p.note}</p></div>`);
  },
  'print-help': () => {
    printHTML(helpFor().map(t => `<article class="help-print"><h1 class="text-3xl text-zel">${t.title}</h1><p class="text-mute mb-5">${t.sub}</p>${helpBody(t, session.role, true)}</article>`).join(''));
  },
  'print-sheet': id => printHTML(sheetHTML(byId(db.students, id))),
  'print-sheets': () => printHTML(myStudents().filter(s => s.circleId === ui.sheetCircle).map(sheetHTML).join(''))
};

document.addEventListener('click', e => {
  if (e.target === dlg()) return closeDialog();
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) actions[b.dataset.act]?.(b.dataset.id, b.dataset);
});
window.addEventListener('hashchange', () => { closeDialog(); render(); });

phoneQuery.addEventListener('change', () => { if (session && ui.route?.startsWith('help/')) render(); });
loadDb();
try { session = JSON.parse(store.get(SESSION)); } catch { session = null; }
render();
