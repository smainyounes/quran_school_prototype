// [route, label, icon, roles, in main bar]
const NAV = [
  ['dashboard', 'اليوم', 'i-house', 'admin teacher', 1], ['me', 'حفظي', 'i-house', 'student', 1],
  ['attendance', 'الحضور', 'i-calendar-check', 'admin teacher', 1], ['students', 'الطلاب', 'i-student', 'admin teacher', 1],
  ['circles', 'الحلقات', 'i-circle-dashed', 'admin', 1], ['teachers', 'المعلمون', 'i-chalkboard-teacher', 'admin', 1],
  ['exams', 'الاختبارات', 'i-exam', 'admin teacher', 1], ['reports', 'التقارير', 'i-chart-bar', 'admin teacher', 1],
  ['mysheet', 'كشف النقاط', 'i-scroll', 'student', 1], ['settings', 'إعدادات النادي', 'i-gear', 'admin', 0], ['users', 'الحسابات', 'i-user-gear', 'admin', 0], ['help', 'دليل الاستعمال', 'i-question', 'admin teacher student', 0]
];
const ROLE = { admin: 'مدير النظام', teacher: 'معلم', student: 'طالب' };
const navFor = () => NAV.filter(n => n[3].split(' ').includes(session.role));

function loginView(tab = 'staff') {
  const staff = tab === 'staff', dots = [170, 215, 260, 305, 350, 395].map((r, k) => { const n = 28 + k * 8; return Array.from({ length: n }, (_, i) => { const a = (i + k % 2 / 2) / n * 2 * Math.PI; return `<circle cx="${(400 + r * Math.cos(a)).toFixed(1)}" cy="${(400 + r * Math.sin(a)).toFixed(1)}" r="${7 - k * .6}" fill="${(i * 7 + k * 5) % 13 === 0 ? '#f4ad1f' : '#1b5a4a'}"/>`; }).join(''); }).join('');
  return `<main class="relative min-h-dvh bg-deep overflow-hidden grid place-items-center px-4 py-10">
    <svg viewBox="0 0 800 800" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(100vw,125vh)] max-w-none" aria-hidden="true">${dots}</svg>
    <section class="relative bg-white w-full max-w-[27rem] px-7 sm:px-10 pt-14 pb-8 text-center" style="border-radius:14rem 14rem 2.2rem 2.2rem">
      ${logo('w-20 h-20 mx-auto')}<h1 class="!font-sans text-xl !font-bold mt-4 px-4 !leading-relaxed">${esc(db.settings.name)}</h1><p class="text-mute text-sm mt-1">${esc(db.settings.parent)}</p>
      <div class="flex justify-center mt-5">${pick([['staff', 'الإدارة والمعلمون'], ['student', 'الطلاب']], tab, 'login-tab')}</div>
      <form id="login" data-tab="${tab}" class="mt-3 space-y-3 text-start" novalidate>
        <label class="well"><span>${staff ? 'البريد الإلكتروني' : 'رقم التسجيل'}</span><input id="lg-id" dir="ltr" autocomplete="username" ${staff ? 'type="email"' : 'inputmode="numeric"'}></label>
        <div class="well !pe-14"><span><label for="lg-pw">كلمة المرور</label></span><input id="lg-pw" type="password" dir="ltr" autocomplete="current-password"><button type="button" class="round absolute end-1.5 top-2" data-act="toggle-pw" aria-label="إظهار كلمة المرور">${icon('i-eye')}</button></div>
        <p id="lg-err" class="text-pom font-semibold hidden" role="alert"></p><button class="act w-full justify-between">دخول<i>${icon('i-arrow-left')}</i></button></form>
      <div class="mt-7"><p class="text-sm text-mute">نسخة تجريبية، كلمة المرور <bdi class="font-semibold text-ink">demo</bdi>. أو ادخل مباشرة:</p><div class="flex justify-center gap-6">${[['admin', 'المدير'], ['teacher', 'معلم'], ['student', 'طالب']].map(([r, l]) => quiet(l, `data-act="demo-login" data-id="${r}"`)).join('')}</div>${quiet(icon('i-question') + 'كيف أدخل؟', 'data-act="login-help"')}</div>
    </section></main>`;
}

function shell(route) {
  const u = me(), student = session.role === 'student', name = student ? fullName(u) : u.name, active = { transcript: student ? 'mysheet' : 'reports' }[route] ?? route;
  const acts = student ? [] : myActivities(), unread = acts.filter(a => a.unread).length, main = navFor().filter(n => n[4]), rest = navFor().filter(n => !n[4]);
  const phone = main.slice(0, 4);
  return `<header class="no-print max-w-[84rem] mx-auto px-4 sm:px-8 pt-5 flex items-center gap-4">
    <a href="#/" class="flex items-center gap-3 min-w-0 flex-1 lg:flex-none lg:w-60">${logo('w-12 h-12 flex-none')}<span class="font-bold leading-snug text-[.8rem] sm:text-[.95rem]">${esc(db.settings.name)}</span></a>
    <nav class="hidden lg:flex flex-1 justify-center gap-5 xl:gap-7" aria-label="الرئيسية">${main.map(([r, l]) => `<a href="#/${r}" ${active === r ? 'aria-current="page"' : ''} class="h-11 flex items-center gap-2 text-[1.05rem] font-semibold ${active === r ? 'text-ink' : 'text-mute hover:text-ink'}">${active === r ? '<span class="stardot"></span>' : ''}${l}</a>`).join('')}</nav>
    <div class="flex items-center lg:w-60 justify-end flex-none">
    ${student ? '' : `<button class="round relative" data-act="bell" aria-label="الإشعارات، ${unread} جديدة">${icon('i-bell')}${unread ? '<span class="stardot absolute top-1.5 start-1.5 text-base"></span>' : ''}</button>`}
    <a class="round" data-help href="${helpLink(route)}" aria-label="شرح هذه الصفحة" title="شرح هذه الصفحة">${icon('i-question')}</a>
    <button class="flex items-center gap-2 ps-2" data-act="account" aria-label="حسابي">${arch(name)}<span class="hidden xl:block font-semibold max-w-[8rem] truncate">${esc(shortTeacher(name))}</span></button></div></header>
  <main id="view" class="max-w-[84rem] mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-32 lg:pb-16"></main>
  <nav class="no-print lg:hidden fixed bottom-3 inset-x-3 z-20 bg-ink text-white rounded-[1.8rem] p-1.5 flex" aria-label="التنقل">${phone.map(([r, l, ic]) => `<a href="#/${r}" ${active === r ? 'aria-current="page"' : ''} class="flex-1 rounded-[1.4rem] py-1.5 flex flex-col items-center text-xs font-semibold ${active === r ? 'bg-saf text-ink' : 'text-white'}"><span class="text-xl">${icon(ic)}</span>${l}</a>`).join('')}
    ${student ? '' : `<button data-act="more" class="flex-1 rounded-[1.4rem] py-1.5 flex flex-col items-center text-xs font-semibold ${phone.some(n => n[0] === active) ? '' : 'bg-saf text-ink'}"><span class="text-xl">${icon('i-dots-three')}</span>المزيد</button>`}</nav>`;
}
const navLinks = list => `<div class="px-3 sm:px-5 pb-4">${list.map(([r, l, ic]) => `<a href="#/${r}" class="row !flex text-lg font-semibold"><span class="text-2xl text-zel">${icon(ic)}</span>${l}</a>`).join('')}</div>`;

const circleRow = c => db.students.filter(s => s.circleId === c.id);
const statusOn = date => { const m = new Map(db.attendance.filter(a => a.date === date).map(a => [a.studentId, a.status])); return s => m.get(s.id); };
const sessionDates = () => [...new Set(db.attendance.filter(a => inScope(a.circleId)).map(a => a.date))].sort();
const lastOf = (id, n) => db.attendance.filter(a => a.studentId === id).sort((a, b) => cmp(a.date, b.date)).slice(-n);

const views = {
  dashboard(el) {
    const dates = sessionDates(), last = dates[dates.length - 1], on = last ? statusOn(last) : () => undefined, sts = myStudents(), circles = myCircles();
    const seen = sts.filter(s => on(s)), n = k => seen.filter(s => on(s) === k).length, here = n('p') + n('l');
    const doneToday = new Set(db.attendance.filter(a => a.date === today()).map(a => a.circleId)), waiting = circles.filter(c => !doneToday.has(c.id) && circleRow(c).length);
    const buckets = Array.from({ length: 6 }, (_, i) => sts.filter(s => s.hizb > i * 10 && s.hizb <= i * 10 + 10).length), top = Math.max(1, ...buckets);
    const care = sts.map(s => ({ s, days: lastOf(s.id, 10) })).map(x => ({ ...x, a: x.days.filter(d => d.status === 'a').length })).filter(x => x.a >= 2).sort((a, b) => b.a - a.a).slice(0, 6);
    el.innerHTML = `<section class="flex flex-wrap items-end justify-between gap-6 mb-8"><div>
      ${last ? `<p class="text-mute text-lg">${last === today() ? 'حصة اليوم' : 'آخر حصة'}، ${dayName(last)} <bdi>${fmtDate(last)}</bdi></p><h1 class="font-bold text-4xl sm:text-6xl !leading-[1.25]">حضر <span class="text-zel">${here}</span> من ${seen.length}</h1>
      <p class="flex flex-wrap gap-x-6 gap-y-1 mt-3">${['p', 'l', 'a'].map(k => `<span class="flex items-center gap-2">${past([{ status: k }])}<b>${n(k)}</b> ${{ p: 'في الوقت', l: 'متأخرون', a: 'غائبون' }[k]}</span>`).join('')}</p>` : '<h1 class="font-bold text-4xl">لم تُسجَّل أي حصة بعد</h1>'}</div>
      <div class="max-w-sm">${waiting.length ? `<p class="mb-3 text-lg">${waiting.length === circles.length ? 'لم يُسجَّل حضور اليوم بعد.' : `بقي اليوم: ${waiting.map(c => esc(c.name)).join('، ')}.`}</p><button class="act" data-act="circle-att" data-id="${waiting[0].id}">تسجيل حضور اليوم<i>${icon('i-arrow-left')}</i></button>` : '<p class="text-lg font-semibold text-zel">اكتمل تسجيل حضور اليوم.</p>'}</div></section>
    <section class="arrive bg-deep text-white rounded-[2.5rem] p-6 sm:p-10 mb-6 flex lg:justify-around gap-8 overflow-x-auto snap-x" aria-label="الحلقات">
      ${circles.map(c => { const list = circleRow(c), got = list.filter(s => on(s)), ok = got.filter(s => on(s) !== 'a').length; return `<button data-act="open-report" data-id="${c.id}" class="snap-center flex-none w-44 lg:w-auto lg:flex-1 lg:max-w-[14rem] text-center group">${ring(list, on, { dark: true, center: got.length ? `<b class="kufi text-3xl xl:text-4xl font-bold leading-none">${ok}</b><span class="text-mint text-sm">من ${got.length}</span>` : '<span class="text-mint text-sm">لا تقرير</span>' })}
        <span class="block font-bold text-lg mt-4 group-hover:text-saf">${esc(c.name)}</span><span class="text-mint text-sm">${esc(shortTeacher(teacherOf(c.id)))}</span></button>`; }).join('') || nothing('لا توجد حلقات بعد')}</section>
    <section class="grid lg:grid-cols-[7fr_5fr] gap-6 items-start"><div class="sheetbox"><h2 class="text-2xl font-bold">يحتاجون إلى متابعة</h2><p class="text-mute mb-3">غيابان أو أكثر في آخر عشر حصص</p>
        ${care.map(({ s, days, a }) => `<button class="row grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1fr_auto_5rem]" data-act="student-open" data-id="${s.id}">${arch(s.firstName)}<span><b class="block">${esc(fullName(s))}</b><span class="text-sm text-mute">${esc(circleName(s.circleId))}</span></span><span class="hidden sm:block">${past(days)}</span><span class="text-pom font-semibold text-sm text-end">${plural(a, ['غياب', 'غيابان', 'غيابات', 'غياباً'])}</span></button>`).join('') || nothing('لا أحد. المواظبة ممتازة.')}</div>
      <div class="sheetbox"><h2 class="text-2xl font-bold">أين وصل الحفظ؟</h2><p class="text-mute">عدد الطلاب حسب الأحزاب المحفوظة</p>
        <div class="grid grid-cols-6 gap-2 sm:gap-3 items-end h-52 mt-5">${buckets.map((b, i) => `<div class="h-full flex flex-col justify-end items-center"><b class="kufi text-lg">${b}</b><span class="w-full bg-zel" style="height:${b / top * 72}%;min-height:4px;border-radius:99px 99px 6px 6px;opacity:${.45 + i * .11}"></span></div>`).join('')}</div>
        <div class="grid grid-cols-6 gap-2 sm:gap-3 text-center text-xs text-mute mt-2" dir="rtl">${buckets.map((_, i) => `<span><bdi dir="rtl">${i * 10 + 1} إلى ${i * 10 + 10}</bdi></span>`).join('')}</div></div></section>`;
  },

  students(el) {
    const sts = myStudents(), avg = sts.length ? Math.round(sts.reduce((t, s) => t + s.hizb, 0) / sts.length) : 0;
    el.innerHTML = pageHead(isAdmin() ? 'الطلاب' : 'طلابي', `${nStudents(sts.length)}، بمتوسط ${hizbs(avg)} لكل طالب`, isAdmin() ? act('طالب جديد', 'i-plus', 'data-act="student-form"') : '') + '<div id="list"></div>';
    mountList($('#list'), {
      id: 'students', rows: sts, unit: 'طالب', search: s => `${s.mat} ${fullName(s)} ${s.lastName} ${s.firstName}`,
      filter: { label: 'الحلقة', options: myCircles().map(c => [c.id, c.name]), test: (s, v) => s.circleId === v },
      sorts: [['الأحدث تسجيلاً', (a, b) => cmp(b.mat, a.mat)], ['الاسم', (a, b) => cmp(fullName(a), fullName(b))], ['الأكثر حفظاً', (a, b) => b.hizb - a.hizb], ['الأقل حفظاً', (a, b) => a.hizb - b.hizb]],
      row: s => `<button class="row grid-cols-[auto_1fr_auto] md:grid-cols-[auto_15rem_1fr_6rem]" data-act="student-open" data-id="${esc(s.id)}">${arch(s.firstName)}<span class="min-w-0"><b class="block text-lg leading-snug">${esc(fullName(s))}</b><span class="text-sm text-mute">${esc(circleName(s.circleId))}، ${esc(levelName(s.levelId))}</span></span><span class="col-span-3 md:col-span-1 order-last md:order-none">${strip(s.hizb)}</span><b class="kufi text-zel text-end">${hizbs(s.hizb)}</b></button>`
    });
  },

  circles(el) {
    const dates = sessionDates(), on = statusOn(dates[dates.length - 1]);
    el.innerHTML = pageHead('الحلقات', 'كل مقعد طالب، ولونه حضوره في آخر حصة', act('حلقة جديدة', 'i-plus', 'data-act="circle-form"')) + `<div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">${db.circles.map(c => {
      const list = circleRow(c), avg = list.length ? Math.round(list.reduce((t, s) => t + s.hizb, 0) / list.length) : 0;
      return `<article class="sheetbox"><div class="max-w-[17rem] mx-auto">${ring(list, on, { act: 'student-open', center: `<b class="kufi text-5xl font-bold leading-none">${list.length}</b><span class="text-mute">طالباً</span>` })}</div>
        <h2 class="text-2xl font-bold mt-5">${esc(c.name)}</h2><p class="text-mute">${esc(teacherOf(c.id))}، متوسط الحفظ ${hizbs(avg)}</p>
        <div class="flex gap-6 mt-2">${quiet('تسجيل الحضور', `data-act="circle-att" data-id="${c.id}"`)}${quiet('تعديل', `data-act="circle-form" data-id="${c.id}"`)}${quiet('حذف', `data-act="circle-del" data-id="${c.id}"`, 'bad')}</div></article>`; }).join('')}</div>${db.circles.length ? '' : nothing('أضف أول حلقة لتبدأ')}`;
  },

  teachers(el) {
    const dates = sessionDates(), on = statusOn(dates[dates.length - 1]);
    el.innerHTML = pageHead('المعلمون', 'كل معلم والحلقات التي يشرف عليها', act('معلم جديد', 'i-plus', 'data-act="teacher-form"')) + `<div class="bg-white rounded-[2rem] p-2 sm:p-3">${teachers().map(t => {
      const cs = db.circles.filter(c => c.teacherId === t.id);
      return `<article class="row md:grid-cols-[1fr_1fr_auto] !py-5"><div class="flex items-center gap-4">${arch(t.name)}<div><h2 class="text-xl font-bold">${esc(t.name)}</h2><p class="text-mute text-sm">${esc(t.spec || 'دون تخصص محدد')}</p><p class="text-sm"><bdi>${esc(t.email)}</bdi>${t.phone ? `، <bdi dir="ltr">${esc(t.phone)}</bdi>` : ''}</p></div></div>
        <div class="flex flex-wrap gap-5">${cs.map(c => `<div class="flex items-center gap-3"><span class="w-20">${ring(circleRow(c), on)}</span><span><b class="block">${esc(c.name)}</b><span class="text-sm text-mute">${nStudents(circleRow(c).length)}</span></span></div>`).join('') || '<span class="text-mute">لم تُسند إليه حلقة بعد</span>'}</div>
        <div class="flex gap-5">${quiet('تعديل', `data-act="teacher-form" data-id="${t.id}"`)}${quiet('كلمة مرور جديدة', `data-act="user-pw" data-id="${t.id}"`)}${quiet('حذف', `data-act="user-del" data-id="${t.id}"`, 'bad')}</div></article>`; }).join('') || nothing('أضف أول معلم')}</div>`;
  },

  attendance(el) {
    const circles = myCircles().filter(c => circleRow(c).length);
    if (!circles.length) { el.innerHTML = pageHead('الحضور') + nothing('لا توجد حلقات فيها طلاب'); return; }
    const st = ui.att ??= { date: today(), circle: circles[0].id, drafts: {} };
    if (!circles.some(c => c.id === st.circle)) st.circle = circles[0].id;
    const sts = circleRow({ id: st.circle }), saved = new Map(db.attendance.filter(a => a.date === st.date).map(a => [a.studentId, a])), key = st.date + st.circle;
    const draft = st.drafts[key] ??= {};
    sts.forEach(s => { const a = saved.get(s.id); draft[s.id] ??= { status: a?.status, hizb: a?.hizb ?? s.hizb, surah: a?.surah ?? '', remark: a?.remark ?? '', open: false }; });
    const isSaved = sts.every(s => saved.has(s.id));
    const days = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i)), saveDays = new Set(db.attendance.filter(a => a.circleId === st.circle).map(a => a.date));
    const notes = ['أداء ممتاز', 'مراجعة جيدة', 'يحتاج إلى تثبيت'];
    const row = s => { const d = draft[s.id], n = esc(fullName(s)); return `<div class="rounded-3xl ${d.open ? 'bg-paper' : ''}" data-row="${s.id}"><div class="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2.5"><b class="flex-1 min-w-[9rem] text-lg">${n}</b>
        <div class="say" role="group" aria-label="حضور ${n}">${['p', 'l', 'a'].map(k => `<button type="button" class="${k}" data-k="${k}" aria-pressed="${d.status === k}">${d.status === k ? icon(STATUS[k][1]) : ''}${STATUS[k][0]}</button>`).join('')}</div>
        <button type="button" class="round" data-k="open" aria-expanded="${d.open}" aria-label="الحفظ والملاحظة، ${n}">${icon(d.surah || d.remark ? 'i-pencil-simple' : 'i-caret-down')}</button></div>
        ${d.open ? `<div class="on-paper grid sm:grid-cols-[auto_1fr_1fr] gap-3 px-3 pb-4"><div class="flex items-center gap-1 bg-white rounded-2xl px-2"><button type="button" class="round" data-k="dec" aria-label="إنقاص الحزب">${icon('i-minus')}</button><span class="text-center w-16"><span class="block text-xs text-mute font-semibold">الحزب</span><b class="kufi text-xl leading-none">${d.hizb}</b></span><button type="button" class="round" data-k="inc" aria-label="زيادة الحزب">${icon('i-plus')}</button></div>
          <label class="well"><span>السورة المقروءة</span><input data-t="surah" list="surahs" value="${esc(d.surah)}" placeholder="البقرة 1-20"></label><label class="well"><span>ملاحظة</span><input data-t="remark" value="${esc(d.remark)}"></label>
          <div class="sm:col-span-3 flex flex-wrap gap-x-5">${notes.map(t => quiet(t, `data-k="note" data-note="${t}"`)).join('')}</div></div>` : ''}</div>`; };
    el.innerHTML = pageHead('الحضور', isSaved ? `<span class="text-zel font-semibold">هذا التقرير محفوظ، ويمكنك تعديله.</span>` : 'حدّد الجميع حاضرين، ثم عدّل من غاب أو تأخر') + `
      <datalist id="surahs">${SURAHS.map(s => `<option value="${s}">`).join('')}</datalist>
      <div class="flex flex-wrap items-center gap-x-8 gap-y-3 mb-6">${circles.length > 1 ? pick(circles.map(c => [c.id, c.name]), st.circle, 'att-circle') : ''}
        <div class="flex items-center gap-1 max-w-full overflow-x-auto py-1">${days.map(d => `<button data-act="att-date" data-id="${d}" aria-pressed="${d === st.date}" class="flex-none w-14 rounded-t-full rounded-b-2xl pt-3 pb-2 text-center ${d === st.date ? 'bg-ink text-white' : 'hover:bg-leaf'}"><span class="block text-[.68rem] font-semibold">${d === today() ? 'اليوم' : dayName(d)}</span><b class="kufi text-xl leading-tight">${+d.slice(8)}</b><span class="block h-2 leading-[0]">${saveDays.has(d) ? '<span class="stardot text-xs" title="محفوظ"></span>' : ''}</span></button>`).join('')}
        <label class="on-paper ms-2"><span class="well !py-1"><span>تاريخ آخر</span><input id="a-date" type="date" max="${today()}" value="${st.date}"></span></label></div></div>
      <div class="grid lg:grid-cols-[22rem_1fr] gap-6 items-start"><aside class="bg-deep text-white rounded-[2.5rem] p-6 lg:sticky lg:top-6"><div id="a-ring" class="max-w-[13rem] lg:max-w-none mx-auto"></div><div class="flex justify-center mt-4">${`<button class="act !bg-white !text-ink" data-act="all-present">الكل حاضر<i>${icon('i-checks')}</i></button>`}</div></aside>
        <div><div id="a-rows" class="bg-white rounded-[2rem] p-2 sm:p-3">${sts.map(row).join('')}</div>
        <div class="sticky bottom-24 lg:bottom-6 mt-4 flex justify-center pointer-events-none"><button id="a-save" class="act pointer-events-auto !h-14 !pe-2.5" style="box-shadow:0 0 0 6px #e9efe6"><span id="a-count"></span><i>${icon('i-paper-plane-tilt')}</i></button></div></div></div>`;
    const box = $('#a-rows'), find = id => $$('[data-row]', box).find(r => r.dataset.row === id);
    const sum = () => {
      const c = k => sts.filter(s => draft[s.id].status === k).length, left = sts.length - c('p') - c('l') - c('a');
      $('#a-ring').innerHTML = ring(sts, s => draft[s.id].status, { dark: true, act: 'att-jump', center: `<b class="kufi text-5xl font-bold leading-none">${c('p') + c('l')}</b><span class="text-mint">من ${sts.length}</span>` });
      $('#a-count').textContent = left ? `بقي ${left} لإكمال التقرير` : isAdmin() ? 'حفظ التقرير' : 'إرسال التقرير إلى الإدارة';
    };
    const redraw = (id, focus) => { find(id).outerHTML = row(byId(sts, id)); if (focus) $(focus, find(id))?.focus(); sum(); };
    sum();
    ui.attApi = { all() { sts.forEach(s => { draft[s.id].status = 'p'; }); box.innerHTML = sts.map(row).join(''); sum(); }, jump(id) { const r = find(id); r.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('.say button', r).focus({ preventScroll: true }); } };
    box.onclick = e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      const id = b.closest('[data-row]').dataset.row, d = draft[id], k = b.dataset.k;
      if (k === 'open') d.open = !d.open;
      else if (k === 'inc') d.hizb = Math.min(60, d.hizb + 1);
      else if (k === 'dec') d.hizb = Math.max(0, d.hizb - 1);
      else if (k === 'note') d.remark = b.dataset.note;
      else d.status = k;
      redraw(id, k === 'note' ? '[data-t=remark]' : `[data-k=${k}]`);
    };
    box.oninput = e => { const t = e.target.dataset.t; if (t) draft[e.target.closest('[data-row]').dataset.row][t] = e.target.value; };
    $('#a-date').onchange = e => { if (e.target.value && e.target.value <= today()) st.date = e.target.value; render(); };
    $('#a-save').onclick = () => {
      const miss = sts.find(s => !draft[s.id].status);
      if (miss) { ui.attApi.jump(miss.id); return toast('حدّد حالة كل الطلاب قبل الحفظ', true); }
      const ids = new Set(sts.map(s => s.id));
      db.attendance = db.attendance.filter(a => a.date !== st.date || !ids.has(a.studentId));
      sts.forEach(s => {
        const d = draft[s.id];
        if (!db.attendance.some(a => a.studentId === s.id && a.date > st.date)) s.hizb = d.hizb;
        db.attendance.push({ date: st.date, studentId: s.id, circleId: st.circle, status: d.status, hizb: d.hizb, surah: d.surah.trim(), remark: d.remark.trim() });
      });
      log('i-calendar-check', `تسجيل حضور ${circleName(st.circle)}`, st.circle);
      delete st.drafts[key]; saveDb(); render(); toast(isAdmin() ? 'حُفظ التقرير' : 'وصل التقرير إلى الإدارة');
    };
  },

  exams(el) {
    const contests = db.settings.contests, all = db.results.map(r => ({ ...r, s: byId(db.students, r.studentId) })).filter(r => r.s && inScope(r.s.circleId));
    if (!byId(contests, ui.exam)) ui.exam = (contests.slice().reverse().find(c => all.some(r => r.contestId === c.id && r.date === all.reduce((m, x) => x.date > m ? x.date : m, ''))) ?? contests[0])?.id;
    const rows = all.filter(r => r.contestId === ui.exam).sort((a, b) => b.note - a.note), avg = rows.length ? rows.reduce((t, r) => t + r.note, 0) / rows.length : 0;
    rows.forEach(r => { r.rank = rows.findIndex(x => x.note === r.note) + 1; });
    const cols = Array.from({ length: 21 }, (_, i) => rows.filter(r => Math.floor(r.note) === i)), low = Math.min(8, ...rows.map(r => Math.floor(r.note)));
    el.innerHTML = pageHead('الاختبارات', rows.length ? `${esc(contestName(ui.exam))}، <bdi>${fmtDate(rows[0].date)}</bdi>` : 'لا نتائج مسجلة في هذا الاختبار', act('إضافة نتيجة', 'i-plus', 'data-act="result-form"')) + `<div class="mb-6">${pick(contests.map(c => [c.id, c.name]), ui.exam, 'exam-pick')}</div>
      ${rows.length ? `<section class="bg-deep text-white rounded-[2.5rem] p-6 sm:p-10 mb-6 grid lg:grid-cols-[14rem_1fr] gap-8 items-end"><div><p class="text-mint">متوسط النتائج</p><p class="kufi font-bold text-7xl leading-none mt-1">${mark(Math.round(avg * 10) / 10)}</p><p class="mt-4">أعلى نتيجة <b>${mark(rows[0].note)}</b>، ونجح <b>${rows.filter(r => r.note >= 10).length}</b> من ${rows.length}</p></div>
        <div class="flex justify-between items-end gap-1 overflow-x-auto" role="img" aria-label="توزيع النتائج">${cols.slice(low).map((c, i) => `<div class="flex-1 min-w-[1rem] flex flex-col items-center gap-[3px]">${c.map(r => `<span class="w-2.5 h-2.5 rounded-full ${r.note >= 18 ? 'bg-saf' : r.note >= 10 ? 'bg-mint' : 'bg-[#ff8fa3]'}" title="${esc(fullName(r.s))}، ${mark(r.note)}"></span>`).join('')}<b class="kufi text-mint text-sm mt-2 border-t border-[#2b6153] w-full text-center pt-1">${low + i}</b></div>`).join('')}</div></section>` : ''}<div id="list"></div>`;
    mountList($('#list'), {
      id: 'exams', rows, unit: 'نتيجة', empty: 'سجّل أول نتيجة في هذا الاختبار', search: r => `${fullName(r.s)} ${r.remark}`,
      filter: { label: 'الحلقة', options: myCircles().map(c => [c.id, c.name]), test: (r, v) => r.s.circleId === v }, sorts: [['الترتيب حسب الدرجة', (a, b) => b.note - a.note], ['الاسم', (a, b) => cmp(fullName(a.s), fullName(b.s))]],
      row: r => `<button class="row grid-cols-[2.5rem_1fr_auto] md:grid-cols-[2.5rem_15rem_1fr_9rem_5rem]" data-act="result-form" data-id="${r.id}"><b class="kufi text-2xl ${r.rank <= 3 ? 'text-[#8a5a00]' : 'text-mute'}">${r.rank}</b><span><b class="block text-lg leading-snug">${esc(fullName(r.s))}</b><span class="text-sm text-mute">${esc(circleName(r.s.circleId))}</span></span><span class="hidden md:block h-2.5 rounded-full bg-leaf"><span class="block h-full rounded-full ${r.note < 10 ? 'bg-pom' : r.rank <= 3 ? 'bg-saf' : 'bg-zel'}" style="width:${r.note * 5}%"></span></span><span class="hidden md:block text-mute">${esc(r.remark || '')}</span><b class="kufi text-2xl text-end">${mark(r.note)}</b></button>`
    });
  },

  reports(el, tab) {
    const link = (h, on, t) => `<a href="#/${h}" ${on ? 'aria-current="page"' : ''}>${t}</a>`, circles = myCircles();
    const tabs = `<nav class="pick mb-6" aria-label="أنواع التقارير">${link('reports', !tab, 'سجل الحصص')}${link('reports/transcripts', tab, 'كشوف النقاط')}</nav>`;
    if (tab) {
      const list = myStudents().filter(s => !ui.sheetCircle || s.circleId === ui.sheetCircle).map(s => ({ s, ...studentStats(s.id) }));
      el.innerHTML = pageHead('كشوف النقاط', `السنة الدراسية <bdi>${esc(db.settings.year)}</bdi>`, ui.sheetCircle ? act('طباعة كشوف الحلقة', 'i-printer', 'data-act="print-sheets"') : '') + tabs + `<div class="mb-4">${pick([['', 'كل الحلقات'], ...circles.map(c => [c.id, c.name])], ui.sheetCircle, 'sheet-circle')}</div><div id="list"></div>`;
      return mountList($('#list'), {
        id: 'sheets', rows: list, unit: 'كشف', search: r => `${r.s.mat} ${fullName(r.s)}`, sorts: [['الاسم', (a, b) => cmp(fullName(a.s), fullName(b.s))], ['أعلى معدل', (a, b) => (b.avg ?? -1) - (a.avg ?? -1)], ['أكثر غياباً', (a, b) => b.absent - a.absent]],
        row: r => `<a class="row grid-cols-[auto_1fr_auto] md:grid-cols-[auto_1fr_10rem_10rem_5rem]" href="#/transcript/${r.s.id}">${arch(r.s.firstName)}<span><b class="block text-lg leading-snug">${esc(fullName(r.s))}</b><span class="text-sm text-mute">${esc(circleName(r.s.circleId))}، ${esc(r.s.mat)}</span></span><span class="hidden md:block text-mute">الغياب: ${nDays(r.absent)}</span><span class="hidden md:block text-mute">التأخر: ${nTimes(r.late)}</span><b class="kufi text-2xl text-zel text-end">${r.avg == null ? '—' : mark(r.avg)}</b></a>`
      });
    }
    const dates = sessionDates().slice(-10), cell = new Map();
    db.attendance.forEach(a => { const k = a.date + a.circleId, c = cell.get(k) ?? [0, 0]; c[0] += a.status !== 'a'; c[1]++; cell.set(k, c); });
    const st = ui.rep ??= { date: dates[dates.length - 1], circle: circles[0]?.id };
    if (!circles.some(c => c.id === st.circle)) st.circle = circles[0]?.id;
    if (!dates.includes(st.date)) st.date = dates[dates.length - 1];
    if (!dates.length || !circles.length) { el.innerHTML = pageHead('سجل الحصص') + tabs + nothing('لم يصل أي تقرير بعد'); return; }
    const shade = r => r >= 97 ? '#0a5a45' : r >= 92 ? '#0d6e54' : r >= 86 ? '#4b9a80' : r >= 78 ? '#a9d3bf' : '#f0c3cc';
    const recs = db.attendance.filter(a => a.date === st.date && a.circleId === st.circle).map(a => ({ ...a, s: byId(db.students, a.studentId) })).sort((a, b) => 'alp'.indexOf(a.status) - 'alp'.indexOf(b.status)), n = k => recs.filter(r => r.status === k).length;
    const map = new Map(recs.map(r => [r.studentId, r.status]));
    el.innerHTML = pageHead('سجل الحصص', 'نسبة الحضور في آخر عشر حصص. اختر خانة لقراءة تقريرها.') + tabs + `
      <section class="sheetbox mb-6 overflow-x-auto" id="matrix"><div class="grid gap-1.5 min-w-[40rem] sm:min-w-[46rem] [--c1:6.5rem] sm:[--c1:11rem]" style="grid-template-columns:var(--c1) repeat(${dates.length},1fr)"><span class="bg-white sticky -start-5 sm:-start-7 -ms-5 sm:-ms-7 z-10"></span>${dates.map(d => `<span class="text-center text-xs text-mute font-semibold leading-tight">${dayName(d)}<b class="kufi block text-base text-ink">${+d.slice(8)}/${+d.slice(5, 7)}</b></span>`).join('')}
        ${circles.map(c => `<b class="self-stretch flex items-center leading-tight bg-white sticky -start-5 sm:-start-7 -ms-5 sm:-ms-7 ps-5 sm:ps-7 pe-2 text-sm sm:text-base z-10">${esc(c.name)}</b>${dates.map(d => { const v = cell.get(d + c.id), r = v && Math.round(v[0] / v[1] * 100), on = d === st.date && c.id === st.circle; return v ? `<button data-act="rep-pick" data-id="${d}|${c.id}" aria-pressed="${on}" aria-label="${esc(c.name)}، ${fmtDate(d)}، ${r}%" class="h-14 rounded-2xl kufi font-bold ${r >= 92 ? 'text-white' : 'text-ink'}" style="background:${shade(r)};${on ? 'box-shadow:0 0 0 3px #fff,0 0 0 6px #f4ad1f' : ''}">${r}%</button>` : '<span class="h-14 rounded-2xl grid place-items-center text-mute" style="box-shadow:inset 0 0 0 2px #dbe6d9">—</span>'; }).join('')}`).join('')}</div></section>
      <section class="grid lg:grid-cols-[22rem_1fr] gap-6 items-start"><aside class="bg-deep text-white rounded-[2.5rem] p-6 lg:sticky lg:top-6"><h2 class="text-2xl font-bold">${esc(circleName(st.circle))}</h2><p class="text-mint mb-4">${esc(teacherOf(st.circle))}، ${dayName(st.date)} <bdi>${fmtDate(st.date)}</bdi></p>
        <div class="max-w-[14rem] mx-auto">${ring(recs.filter(r => r.s).map(r => r.s), s => map.get(s.id), { dark: true, act: 'student-open', center: `<b class="kufi text-4xl font-bold leading-none">${n('p') + n('l')}</b><span class="text-mint text-sm">من ${recs.length}</span>` })}</div>
        <div class="flex flex-wrap gap-3 mt-6"><button class="act !bg-white !text-ink" data-act="print-report" data-id="one">طباعة التقرير<i>${icon('i-printer')}</i></button>${circles.length > 1 ? '<button class="quiet !text-mint" data-act="print-report" data-id="all">طباعة كل حلقات اليوم</button>' : ''}</div></aside>
      <div class="bg-white rounded-[2rem] p-2 sm:p-3">${recs.map(r => `<button class="row grid-cols-[1fr_auto] md:grid-cols-[13rem_5rem_5rem_1fr]" data-act="student-open" data-id="${r.studentId}"><b class="text-lg leading-snug">${esc(fullName(r.s))}</b>${statusMark(r.status)}<span class="kufi text-mute">حزب ${r.hizb}</span><span class="text-sm">${r.surah ? `<b>${esc(r.surah)}</b>` : ''}${r.remark ? `<span class="text-mute block">${esc(r.remark)}</span>` : ''}</span></button>`).join('') || nothing('لا تقرير لهذه الحلقة في هذا اليوم')}</div></section>`;
  },

  transcript(el, id) {
    const s = byId(db.students, id);
    if (!s || !(session.role === 'student' ? session.id === id : inScope(s.circleId))) { el.innerHTML = nothing('هذا الكشف غير متاح لحسابك.'); return; }
    el.innerHTML = `<div class="no-print flex flex-wrap items-center justify-center gap-6 mb-6">${act('طباعة أو حفظ PDF', 'i-printer', `data-act="print-sheet" data-id="${s.id}"`)}${session.role === 'student' ? '' : '<a class="quiet" href="#/reports/transcripts">كل الكشوف</a>'}</div>${sheetHTML(s)}`;
  },
  mysheet(el) { views.transcript(el, session.id); },

  me(el) {
    const s = me(), x = studentStats(s.id), recent = lastOf(s.id, 8).reverse();
    el.innerHTML = `<section class="bg-deep text-white rounded-[2.5rem] p-6 sm:p-10 mb-6 grid lg:grid-cols-[1fr_34rem] gap-8 items-center"><div><p class="text-mint text-lg">السلام عليكم، ${esc(s.firstName)}</p><h1 class="font-bold text-4xl sm:text-6xl !leading-tight mt-2">حفظت <span class="text-saf">${hizbs(s.hizb)}</span></h1>
        <p class="text-lg mt-3">${s.hizb < 60 ? `هدفك القادم: الحزب ${s.hizb + 1}. بقي ${hizbs(60 - s.hizb)} لختم القرآن الكريم.` : 'ختمت القرآن الكريم، بارك الله فيك.'}</p><p class="text-mint mt-6">${esc(circleName(s.circleId))}، ${esc(teacherOf(s.circleId))}، ${esc(levelName(s.levelId))}</p></div>${stars(s.hizb, 'dark', true)}</section>
      <section class="grid lg:grid-cols-[7fr_5fr] gap-6 items-start"><div class="sheetbox"><h2 class="text-2xl font-bold">آخر حصصي</h2><p class="text-mute mb-3">نسبة الحضور ${x.rate ?? 0}%، الغياب: ${nDays(x.absent)}، التأخر: ${nTimes(x.late)}</p>
        <ol>${recent.map(a => `<li class="row grid-cols-[4.5rem_1fr_auto] !px-0"><span class="text-sm text-mute leading-tight">${dayName(a.date)}<b class="kufi block text-base text-ink">${+a.date.slice(8)}/${+a.date.slice(5, 7)}</b></span><span><b>${esc(a.surah || (a.status === 'a' ? 'لم تُسمِّع' : 'دون سورة مسجلة'))}</b>${a.remark ? `<span class="block text-sm text-mute">${esc(a.remark)}</span>` : ''}</span>${statusMark(a.status)}</li>`).join('') || nothing('لا حصص مسجلة بعد')}</ol></div>
      <div class="sheetbox"><h2 class="text-2xl font-bold">نتائجي</h2><p class="text-mute mb-3">${x.avg == null ? 'لا نتائج بعد' : `المعدل ${mark(x.avg)} من 20، ${grade(x.avg)}`}</p>${x.res.map(r => `<div class="py-3"><div class="flex justify-between items-baseline"><b>${esc(contestName(r.contestId))}</b><b class="kufi text-2xl">${mark(r.note)}</b></div><div class="h-2.5 rounded-full bg-leaf mt-1"><div class="h-full rounded-full ${r.note >= 10 ? 'bg-zel' : 'bg-pom'}" style="width:${r.note * 5}%"></div></div><p class="text-sm text-mute mt-1">${esc(r.remark || '')}</p></div>`).join('')}<a href="#/mysheet" class="quiet">عرض كشف النقاط</a></div></section>`;
  },

  settings(el) {
    const s = db.settings, listEd = (key, title) => `<section class="sheetbox"><div class="flex justify-between items-center"><h2 class="text-2xl font-bold">${title}</h2>${quiet(`${icon('i-plus')}إضافة`, `data-act="item-form" data-key="${key}"`)}</div><ul class="mt-2">${s[key].map(i => `<li class="flex items-center gap-3 py-1"><span class="stardot"></span><span class="flex-1 font-semibold text-lg">${esc(i.name)}</span>${quiet('تعديل', `data-act="item-form" data-key="${key}" data-id="${i.id}"`)}${quiet('حذف', `data-act="item-del" data-key="${key}" data-id="${i.id}"`, 'bad')}</li>`).join('')}</ul></section>`;
    el.innerHTML = pageHead('إعدادات النادي', 'تظهر هذه البيانات في المنصة وفي كشوف النقاط المطبوعة') + `<form id="set" class="on-paper grid sm:grid-cols-2 gap-3 mb-8"><label class="well sm:col-span-2"><span>اسم النادي</span><input id="s-name" value="${esc(s.name)}"></label><label class="well"><span>الجهة التابع لها</span><input id="s-parent" value="${esc(s.parent)}"></label><label class="well"><span>السنة الدراسية</span><input id="s-year" value="${esc(s.year)}"></label><div class="pt-2">${act('حفظ', 'i-check')}</div></form><div class="grid lg:grid-cols-2 gap-6 items-start">${listEd('contests', 'الاختبارات والمسابقات')}${listEd('levels', 'المستويات')}</div>`;
    $('#set').onsubmit = e => { e.preventDefault(); s.name = $('#s-name').value.trim() || s.name; s.parent = $('#s-parent').value.trim(); s.year = $('#s-year').value.trim() || s.year; done('حُفظت الإعدادات'); };
  },

  users(el) {
    el.innerHTML = pageHead('الحسابات', 'الإدارة والمعلمون. أما الطلاب فيدخلون برقم التسجيل.', act('حساب جديد', 'i-plus', 'data-act="user-form"')) + `<div class="bg-white rounded-[2rem] p-2 sm:p-3">${db.users.map(u => `<div class="row md:grid-cols-[1fr_8rem_6rem_auto]"><div class="flex items-center gap-4">${arch(u.name)}<div><b class="block text-lg leading-snug">${esc(u.name)}</b><bdi class="text-sm text-mute">${esc(u.email)}</bdi></div></div><span class="font-semibold">${ROLE[u.role]}</span><span class="${u.active ? 'text-zel' : 'text-pom'} font-semibold">${u.active ? 'نشط' : 'موقوف'}</span>
      <div class="flex gap-5 md:w-72">${quiet('تعديل', `data-act="user-form" data-id="${u.id}"`)}${quiet('كلمة مرور جديدة', `data-act="user-pw" data-id="${u.id}"`)}${u.id === session.id ? '' : quiet('حذف', `data-act="user-del" data-id="${u.id}"`, 'bad')}</div></div>`).join('')}</div>`;
  }
};

function studentDrawer(s) {
  const x = studentStats(s.id), info = (l, v) => `<div><dt class="text-sm text-mute">${l}</dt><dd class="font-semibold">${v}</dd></div>`, id = `data-id="${esc(s.id)}"`;
  openDialog(`<div class="bg-deep text-white p-6 sm:p-8"><div class="flex justify-between items-start gap-4"><div><p class="text-mint"><bdi>${esc(s.mat)}</bdi></p><h2 class="text-3xl font-bold">${esc(fullName(s))}</h2><p class="text-mint">${esc(circleName(s.circleId))}، ${esc(teacherOf(s.circleId))}</p></div><button class="round bg-white text-ink" data-act="close-dialog" aria-label="إغلاق">${icon('i-x')}</button></div>
      <p class="mt-6 mb-3 text-lg"><b>${hizbs(s.hizb)}</b> من 60</p>${stars(s.hizb, 'dark')}</div>
    <div class="p-6 sm:p-8"><dl class="grid grid-cols-2 gap-x-6 gap-y-4">${info('المعدل', x.avg == null ? 'لا نتائج بعد' : `${mark(x.avg)} من 20`)}${info('نسبة الحضور', x.rate == null ? 'لا حصص بعد' : x.rate + '%')}${info('المستوى', esc(levelName(s.levelId)))}${info('تاريخ الميلاد', fmtDate(s.birth))}${info('هاتف الولي', s.phone ? `<bdi dir="ltr">${esc(s.phone)}</bdi>` : 'غير مسجل')}${info('آخر الحصص', past(lastOf(s.id, 10)) )}</dl>
      <div class="mt-7"><a class="act" href="#/transcript/${esc(s.id)}">كشف النقاط<i>${icon('i-scroll')}</i></a></div>${isAdmin() ? `<div class="flex flex-wrap gap-x-6 mt-3">${quiet('تعديل البيانات', `data-act="student-form" ${id}`)}${quiet('كلمة مرور جديدة', `data-act="student-pw" ${id}`)}${quiet('حذف', `data-act="student-del" ${id}`, 'bad')}</div>` : ''}</div>`);
}

function sheetHTML(s) {
  const x = studentStats(s.id), info = (l, v) => `<div><span class="text-mute text-sm block">${l}</span><b>${v}</b></div>`;
  return `<article class="sheet mb-6"><span class="corner" style="top:0;right:0"></span><span class="corner" style="top:0;left:0"></span><span class="corner" style="bottom:0;right:0"></span><span class="corner" style="bottom:0;left:0"></span>
    <header class="text-center">${logo('w-16 h-16 mx-auto')}<p class="kufi font-bold text-lg mt-2">${esc(db.settings.name)}</p><p class="text-sm text-mute">${esc(db.settings.parent)}</p><h1 class="text-4xl font-bold text-zel mt-4">كشف النقاط السنوي</h1><p>السنة الدراسية <bdi>${esc(db.settings.year)}</bdi></p></header>
    <section class="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-4 my-7">${info('الاسم واللقب', esc(fullName(s)))}${info('رقم التسجيل', esc(s.mat))}${info('تاريخ الميلاد', fmtDate(s.birth))}${info('الحلقة', esc(circleName(s.circleId)))}${info('المعلم', esc(teacherOf(s.circleId)))}${info('المستوى', esc(levelName(s.levelId)))}</section>
    <p class="mb-2"><b>المحفوظ:</b> ${hizbs(s.hizb)} من 60</p>${strip(s.hizb)}
    <section class="mt-7">${db.settings.contests.map(c => { const r = x.res.find(r => r.contestId === c.id); return `<div class="flex items-baseline gap-3 py-1.5"><b>${esc(c.name)}</b><span class="flex-1 border-b-2 border-dotted border-[#c3d1c1]"></span><span class="text-mute text-sm">${r ? esc(r.remark || grade(r.note)) : 'لا نتيجة بعد'}</span><b class="kufi text-xl w-14 text-end">${r ? mark(r.note) : '—'}</b></div>`; }).join('')}
      <div class="flex items-center justify-between gap-4 mt-4 bg-deep text-white rounded-3xl px-6 py-4"><span><b class="kufi text-xl">المعدل العام</b><span class="block text-mint">${x.avg == null ? 'لا نتائج بعد' : grade(x.avg)}</span></span><b class="kufi text-4xl">${x.avg == null ? '—' : outOf20(x.avg)}</b></div></section>
    <p class="mt-5 text-center">الغياب: <b>${nDays(x.absent)}</b>، التأخر: <b>${nTimes(x.late)}</b></p>
    <footer class="grid grid-cols-2 gap-6 text-center mt-8 pb-14"><b>توقيع المعلم</b><b>ختم الإدارة وتوقيعها</b></footer></article>`;
}
function reportHTML(date, ids) {
  return `<p class="kufi font-bold text-xl">${esc(db.settings.name)}</p><p>تقرير الحضور والمتابعة، ${dayName(date)} <bdi>${fmtDate(date)}</bdi></p>${ids.map(id => { const recs = db.attendance.filter(a => a.date === date && a.circleId === id); return recs.length ? `<h2 class="plist-h text-lg font-bold mt-5 mb-1">${esc(circleName(id))}، ${esc(teacherOf(id))}، حضر ${recs.filter(r => r.status !== 'a').length} من ${recs.length}</h2><table class="plist"><thead><tr><th>الطالب</th><th>الحضور</th><th>الحزب</th><th>السورة</th><th>ملاحظة</th></tr></thead><tbody>${recs.map(r => `<tr><td>${esc(fullName(byId(db.students, r.studentId)))}</td><td>${STATUS[r.status][0]}</td><td>${r.hizb}</td><td>${esc(r.surah)}</td><td>${esc(r.remark)}</td></tr>`).join('')}</tbody></table>` : ''; }).join('')}`;
}
