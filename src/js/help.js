// User guide. A step is [mark, text, roles?]; its number is drawn on the screenshot where tools/help-shots.js found that mark.
const HELP_IMG = '%%HELP%%';
const HELP = [
  { id: 'start', title: 'الدخول والتنقل', sub: 'كيف تدخل إلى المنصة وتصل إلى كل صفحة', icon: 'i-key', roles: 'admin teacher student', parts: [
    { shot: 'login', title: 'تسجيل الدخول', steps: [
      ['tab', 'اختر «الإدارة والمعلمون».', 'admin teacher'], ['tab', 'اختر «الطلاب».', 'student'],
      ['id', 'اكتب بريدك الإلكتروني.', 'admin teacher'], ['id', 'اكتب رقم التسجيل المكوّن من 8 أرقام.', 'student'],
      ['pw', 'اكتب كلمة المرور. زر العين يُظهرها لتتأكد منها.'], ['go', 'اضغط «دخول».']],
      note: 'نسيت كلمة المرور؟ اطلب من الإدارة كلمة مرور جديدة.' },
    { shot: 'nav', title: 'التنقل بين الصفحات', steps: [
      ['nav', 'من هنا تنتقل بين الصفحات. النجمة أو اللون الأصفر يدل على الصفحة المفتوحة.'],
      ['help', 'علامة الاستفهام تفتح شرح الصفحة التي أنت فيها.'],
      ['bell', 'الجرس يعرض آخر ما سُجّل. النجمة فوقه تعني وجود جديد.', 'admin teacher'],
      ['account', 'هنا حسابك وتسجيل الخروج.', 'teacher student'], ['account', 'هنا حسابك وإعدادات النادي والحسابات وتسجيل الخروج.', 'admin']],
      note: 'على الهاتف يكون شريط التنقل أسفل الشاشة، وتجد بقية الصفحات في «المزيد» إن ظهر.' }] },
  { id: 'dashboard', title: 'صفحة اليوم', sub: 'نظرة سريعة على الحضور ومن يحتاج إلى متابعة', icon: 'i-house', roles: 'admin teacher', go: 'dashboard', parts: [
    { shot: 'today', steps: [
      ['count', 'عدد من حضر في آخر حصة، ثم تفصيل من جاء في الوقت ومن تأخر ومن غاب.'],
      ['todo', 'إن لم يُسجّل حضور اليوم بعد، يظهر هذا الزر لتبدأ مباشرة.'],
      ['ring', 'كل حلقة مرسومة دائرة، وكل نقطة فيها طالب. اضغط على الحلقة لقراءة تقريرها.'],
      ['care', 'طلاب غابوا مرتين أو أكثر في آخر عشر حصص. اضغط على الاسم لفتح ملفه.']], legend: true }] },
  { id: 'attendance', title: 'تسجيل الحضور', sub: 'أسرع طريقة: الكل حاضر، ثم عدّل من غاب أو تأخر', icon: 'i-calendar-check', roles: 'admin teacher', go: 'attendance', parts: [
    { shot: 'att', title: 'حضور الحلقة', steps: [
      ['circle', 'اختر الحلقة.', 'admin'], ['day', 'اختر اليوم. النجمة تحت اليوم تعني أن تقريره محفوظ.'],
      ['all', 'اضغط «الكل حاضر» ليُحدَّد جميع الطلاب.'], ['change', 'غيّر حالة من غاب أو تأخر فقط.'],
      ['save', 'اضغط «حفظ التقرير».', 'admin'], ['save', 'اضغط «إرسال التقرير إلى الإدارة».', 'teacher']],
      note: 'لا يُحفظ التقرير قبل تحديد حالة كل الطلاب. إن بقي أحد، ينقلك الزر إليه.' },
    { shot: 'att2', title: 'الحزب والسورة والملاحظة', steps: [
      ['open', 'اضغط السهم بجانب اسم الطالب.'], ['hizb', 'عدّل الحزب الذي وصل إليه بزرّي الزيادة والإنقاص.'],
      ['surah', 'اكتب السورة والآيات المقروءة، مثل: <span class="whitespace-nowrap">البقرة 1-20</span>.'], ['quick', 'اكتب ملاحظة، أو اختر واحدة جاهزة.']],
      note: 'لتصحيح تقرير محفوظ، ارجع إلى يومه وعدّل ثم احفظ من جديد.' }] },
  { id: 'students', title: 'الطلاب', sub: 'البحث عن طالب وقراءة ملفه', icon: 'i-student', roles: 'admin teacher', go: 'students', parts: [
    { shot: 'students', title: 'قائمة الطلاب', steps: [
      ['search', 'ابحث بالاسم أو رقم التسجيل.'], ['filter', 'اعرض طلاب حلقة واحدة، أو غيّر الترتيب.'],
      ['row', 'اضغط على الطالب لفتح ملفه. الشريط الأخضر يبيّن ما حفظه من 60 حزباً.'], ['new', 'أضف طالباً جديداً.', 'admin']] },
    { shot: 'profile', title: 'ملف الطالب', narrow: true, steps: [
      ['map', 'كل نجمة حزب، والنجوم الصفراء هي الأحزاب المحفوظة.'], ['sheet', 'افتح كشف النقاط لقراءته أو طباعته.'],
      ['edit', 'عدّل بياناته أو انقله إلى حلقة أخرى.', 'admin'], ['pw', 'أنشئ له كلمة مرور جديدة إذا نسيها.', 'admin'], ['del', 'احذفه. يُحذف معه حضوره ونتائجه ولا يمكن التراجع.', 'admin']] },
    { shot: 'form', title: 'إضافة طالب', narrow: true, roles: 'admin', steps: [
      ['mat', 'رقم التسجيل يُقترح تلقائياً، ويمكنك تغييره.'], ['circle', 'اختر الحلقة والمستوى.'], ['submit', 'اضغط «إضافة».']],
      note: 'بعد الإضافة تظهر كلمة مرور الطالب. سجّلها وسلّمها له، فلن تظهر مرة أخرى.' }] },
  { id: 'circles', title: 'الحلقات والمعلمون', sub: 'إنشاء الحلقات وإسنادها إلى المعلمين', icon: 'i-circle-dashed', roles: 'admin', go: 'circles', parts: [
    { shot: 'circles', title: 'الحلقات', steps: [
      ['new', 'أنشئ حلقة واختر معلمها.'], ['ring', 'كل نقطة طالب. اضغط عليها لفتح ملفه.'], ['att', 'انتقل مباشرة إلى تسجيل حضور الحلقة.'], ['edit', 'غيّر اسم الحلقة أو معلمها.']],
      note: 'لا يمكن حذف حلقة فيها طلاب. انقلهم إلى حلقة أخرى أولاً.' },
    { shot: 'teachers', title: 'المعلمون', steps: [
      ['new', 'أضف معلماً. تظهر بعدها بيانات دخوله لتسلّمها له.'], ['edit', 'عدّل بياناته.'], ['pw', 'أنشئ له كلمة مرور جديدة.']] }] },
  { id: 'exams', title: 'الاختبارات والنتائج', sub: 'تسجيل العلامات وقراءة ترتيب الطلاب', icon: 'i-exam', roles: 'admin teacher', go: 'exams', parts: [
    { shot: 'exams', steps: [
      ['pick', 'اختر الاختبار أو المسابقة.'], ['new', 'أضف نتيجة طالب: اختر اسمه واكتب درجته من 20.'],
      ['chart', 'كل نقطة طالب، مصفوفة فوق درجته. الأصفر لمن نال 18 فأكثر.'], ['row', 'اضغط على نتيجة لتعديلها أو حذفها.']],
      note: 'إذا تركت الملاحظة فارغة، يُكتب التقدير تلقائياً حسب الدرجة.' }] },
  { id: 'reports', title: 'التقارير وكشوف النقاط', sub: 'قراءة تقارير الحصص وطباعة الكشوف', icon: 'i-chart-bar', roles: 'admin teacher', go: 'reports', parts: [
    { shot: 'reports', title: 'سجل الحصص', steps: [
      ['cell', 'كل خانة هي نسبة حضور حلقة في يوم. كلما كانت أغمق كان الحضور أفضل. اضغط عليها لفتح تقريرها.'], ['print', 'اطبع التقرير المفتوح أو احفظه بصيغة PDF.']] },
    { shot: 'sheets', title: 'كشوف النقاط', steps: [
      ['tab', 'افتح «كشوف النقاط».'], ['circle', 'اختر حلقة.'], ['print', 'اطبع كشوف كل طلاب الحلقة مرة واحدة.'], ['row', 'أو اضغط على طالب لفتح كشفه وحده.']] }] },
  { id: 'settings', title: 'الإعدادات والحسابات', sub: 'اسم النادي والاختبارات والمستويات ومن يدخل إلى المنصة', icon: 'i-gear', roles: 'admin', go: 'settings', parts: [
    { shot: 'settings', title: 'إعدادات النادي', steps: [
      ['name', 'الاسم والسنة الدراسية يظهران في المنصة وفي الكشوف المطبوعة.'], ['save', 'اضغط «حفظ» بعد كل تغيير.'], ['exam', 'أضف اختباراً أو مسابقة لتظهر في صفحة الاختبارات وفي الكشوف.']] },
    { shot: 'users', title: 'الحسابات', steps: [
      ['new', 'أنشئ حساباً للإدارة أو لمعلم.'], ['edit', 'غيّر الدور، أو أوقف الحساب دون حذفه.'], ['pw', 'أنشئ كلمة مرور جديدة لمن نسيها.']] }] },
  { id: 'me', title: 'حفظي ونتائجي', sub: 'تابع ما حفظته وحضورك وعلاماتك', icon: 'i-house', roles: 'student', go: 'me', parts: [
    { shot: 'me', title: 'صفحة حفظي', steps: [
      ['map', 'كل نجمة حزب، والنجوم الصفراء هي ما حفظته.'], ['next', 'النجمة البيضاء هي هدفك القادم.'], ['past', 'آخر حصصك: السورة التي قرأتها وملاحظة معلمك وحضورك.']] },
    { shot: 'sheet', title: 'كشف النقاط', steps: [['print', 'اطبع كشفك أو احفظه بصيغة PDF.'], ['sheet', 'يجمع الكشف نتائجك ومعدلك العام وغيابك.']] }] },
  { id: 'faq', title: 'أسئلة شائعة', sub: 'حلول سريعة لأكثر ما يُسأل عنه', icon: 'i-question', roles: 'admin teacher student', faq: [
    ['نسيت كلمة المرور، ماذا أفعل؟', 'اطلب من الإدارة كلمة مرور جديدة.', 'teacher student'],
    ['نسي طالب أو معلم كلمة المرور، ماذا أفعل؟', 'افتح ملف الطالب، أو صفحة «المعلمون»، واضغط «كلمة مرور جديدة» ثم سلّمها لصاحبها.', 'admin'],
    ['أخطأت في تقرير حضور محفوظ. كيف أصححه؟', 'افتح «الحضور»، واختر يوم الحصة، وعدّل ثم احفظ. التقرير الجديد يحل محل القديم.', 'admin teacher'],
    ['خرجت من صفحة الحضور قبل الحفظ. هل ضاع عملي؟', 'لا، يبقى ما حددته ما دمت لم تغلق المنصة أو تحدّثها أو تسجّل الخروج. احفظ التقرير لتثبيته نهائياً.', 'admin teacher'],
    ['كيف أنقل طالباً إلى حلقة أخرى؟', 'افتح ملفه، واضغط «تعديل البيانات»، ثم اختر الحلقة الجديدة.', 'admin'],
    ['لماذا لا أستطيع إضافة طالب أو حذفه؟', 'هذا من صلاحيات الإدارة. يرى المعلم طلاب حلقاته فقط.', 'teacher'],
    ['لماذا لا أستطيع إضافة نتيجة ثانية في الاختبار نفسه؟', 'لكل طالب نتيجة واحدة في كل اختبار. اضغط على النتيجة المسجلة لتعديلها.', 'admin teacher'],
    ['كيف أحفظ الكشف بصيغة PDF؟', 'اضغط زر الطباعة، ثم اختر «حفظ بصيغة PDF» بدلاً من الطابعة.'],
    ['في كشفي خطأ. ماذا أفعل؟', 'أخبر معلمك أو الإدارة، فالطالب يقرأ بياناته ولا يعدّلها.', 'student']] }
];

const helpFor = (role = session.role) => {
  const ok = r => !r || r.split(' ').includes(role);
  return HELP.filter(t => ok(t.roles)).map(t => ({ ...t,
    parts: t.parts?.filter(p => ok(p.roles)).map(p => ({ ...p, steps: p.steps.filter(s => ok(s[2])) })), faq: t.faq?.filter(q => ok(q[2])) }));
};
const HELP_ROUTE = { circles: 'circles', teachers: 'circles', users: 'settings', transcript: 'reports', mysheet: 'me' };
const helpLink = route => { const id = HELP_ROUTE[route] ?? route; return '#/help' + (route !== 'help' && helpFor().some(t => t.id === id) ? '/' + id : ''); };
const phoneQuery = matchMedia('(max-width: 1023px)');
const stepNo = (n, cls = '', style = '') => `<span class="stepno ${cls}" ${style ? `style="${style}"` : ''}>${n}</span>`;

function helpPart(p, role, print) {
  const size = phoneQuery.matches && !print ? 'm' : 'd', img = HELP_IMG[`${p.shot}-${role}-${size}`];
  const phone = size === 'm' || p.narrow;
  return `<section class="help-part grid ${p.narrow ? 'lg:grid-cols-[1fr_26rem]' : 'lg:grid-cols-[21rem_1fr]'} gap-x-10 gap-y-5 items-start mb-14"><div class="${p.narrow ? '' : 'lg:sticky lg:top-6'}">${p.title ? `<h2 class="text-2xl font-bold mb-4">${p.title}</h2>` : ''}
    <ol class="space-y-4">${p.steps.map((s, i) => `<li class="flex gap-3 text-lg leading-relaxed">${stepNo(i + 1, 'mt-0.5')}<span>${s[1]}</span></li>`).join('')}</ol>
    ${p.legend ? `<div class="mt-6"><b>معاني الألوان</b><p class="flex flex-wrap gap-x-5 gap-y-1 mt-1">${['p', 'l', 'a'].map(k => `<span class="flex items-center gap-2">${past([{ status: k }])}${STATUS[k][0]}</span>`).join('')}</p></div>` : ''}
    ${p.note ? `<p class="mt-6 text-mute flex gap-3"><span class="stardot mt-2"></span><span>${p.note}</span></p>` : ''}</div>
    ${img ? `<figure class="relative ${phone ? 'max-w-[24rem] w-full mx-auto' : ''}"><img src="${img.src}" width="${img.w}" height="${img.h}" alt="${esc('صورة توضيحية: ' + (p.title ?? 'الصفحة'))}" class="w-full h-auto block rounded-[1.5rem] helpshot">
      ${p.steps.map((s, i) => { const m = img.marks[s[0]]; return m ? `<span class="pin" style="left:${m[0]}%;top:${m[1]}%">${stepNo(i + 1)}</span>` : ''; }).join('')}</figure>` : ''}</section>`;
}
const helpBody = (t, role, print) => t.faq
  ? `<div class="max-w-3xl">${t.faq.map(q => `<section class="mb-7"><h2 class="text-xl font-bold">${q[0]}</h2><p class="text-lg text-mute mt-1">${q[1]}</p></section>`).join('')}</div>`
  : t.parts.map(p => helpPart(p, role, print)).join('');

views.help = (el, id) => {
  const list = helpFor(), i = list.findIndex(t => t.id === id), t = list[i];
  if (!t) {
    el.innerHTML = pageHead('دليل الاستعمال', 'اختر ما تريد القيام به. كل موضوع خطوات قصيرة مع صور.', act('طباعة الدليل كاملاً', 'i-printer', 'data-act="print-help"')) + `<div class="bg-white rounded-[2rem] p-2 sm:p-3 grid lg:grid-cols-2 gap-x-4">${list.map(t => `<a class="row grid-cols-[auto_1fr_auto] !py-5" href="#/help/${t.id}"><span class="arch !text-2xl" aria-hidden="true">${icon(t.icon)}</span><span><b class="block text-xl">${t.title}</b><span class="text-mute">${t.sub}</span></span><span class="text-zel">${icon('i-arrow-left')}</span></a>`).join('')}</div>`;
    return;
  }
  const next = list[i + 1];
  el.innerHTML = `<a class="quiet mb-2" href="#/help">${icon('i-arrow-right')}كل المواضيع</a>` + pageHead(t.title, t.sub, t.go ? `<a class="act" href="#/${t.go}">افتح الصفحة<i>${icon('i-arrow-left')}</i></a>` : '') + helpBody(t, session.role)
    + (next ? `<a class="row grid-cols-[1fr_auto] bg-white !p-6 !rounded-[2rem]" href="#/help/${next.id}"><span><span class="text-mute">الموضوع التالي</span><b class="block text-xl">${next.title}</b></span><span class="text-2xl text-zel">${icon('i-arrow-left')}</span></a>` : '');
};
