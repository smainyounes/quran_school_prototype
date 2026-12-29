// Demo data store. Everything is invented and lives only in this browser.
const KEY = 'quran-club-demo-v2', SESSION = 'quran-club-session-v2';
const memory = {};
const store = {
  get(k) { try { return localStorage.getItem(k) ?? memory[k] ?? null; } catch { return memory[k] ?? null; } },
  set(k, v) { memory[k] = v; try { localStorage.setItem(k, v); } catch { /* private mode: keep in memory */ } },
  del(k) { delete memory[k]; try { localStorage.removeItem(k); } catch { /* same */ } }
};

function seed() {
  let s = 20261;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  const boys = ['يوسف', 'أنس', 'عبد الرحمن', 'إسلام', 'زكريا', 'ريان', 'أيوب', 'عمر', 'إلياس', 'سيف الدين', 'ياسين', 'معاذ', 'بلال', 'هيثم', 'وسيم'];
  const girls = ['مريم', 'خديجة', 'آية', 'هبة', 'نور الهدى', 'إكرام', 'ملاك', 'رحمة', 'شيماء', 'سمية', 'رتاج', 'جنى', 'أسيل', 'بشرى', 'صفية'];
  const last = ['بن علي', 'مزيان', 'حمادي', 'بلقاسم', 'زروقي', 'سعدي', 'عيساوي', 'قاسمي', 'بوزيد', 'رحماني', 'شريف', 'منصوري', 'طالبي', 'خليفي', 'دحماني', 'بن عمر', 'لعريبي', 'مرابط', 'صالحي', 'براهيمي'];

  const now = new Date(), startYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  const settings = {
    name: 'النادي القرآني الشيخ قبورة محمد رحمه الله',
    parent: 'تابع لجمعية العلماء المسلمين الجزائريين',
    year: `${startYear}/${startYear + 1}`,
    levels: [1, 2, 3, 4, 5].map(n => ({ id: 'l' + n, name: 'المستوى ' + n })),
    contests: [['c1', 'اختبار سورة البقرة'], ['c2', 'اختبار التجويد'], ['c3', 'مسابقة الفصل الأول'], ['c4', 'مسابقة رمضان'], ['c5', 'مسابقة الفصل الثاني']].map(([id, name]) => ({ id, name }))
  };
  const user = (id, name, login, role, phone, spec) => ({ id, name, email: login + '@nadi.example', role, phone, spec, active: true, password: 'demo' });
  const users = [
    user('u0', 'المدير', 'admin', 'admin', '0550 00 00 00', ''),
    user('t1', 'الأستاذ كمال مزيان', 'kamel', 'teacher', '0550 00 00 01', 'التجويد'),
    user('t2', 'الأستاذة نعيمة سعدي', 'naima', 'teacher', '0550 00 00 02', 'الحفظ والمراجعة'),
    user('t3', 'الأستاذ رشيد طالبي', 'rachid', 'teacher', '0550 00 00 03', 'الحفظ والمراجعة'),
    user('t4', 'الأستاذة حورية قاسمي', 'houria', 'teacher', '0550 00 00 04', 'التلقين للصغار'),
    user('t5', 'الأستاذ توفيق رحماني', 'toufik', 'teacher', '0550 00 00 05', 'القراءات')
  ];
  const circles = [['حلقة التجويد', 't1'], ['حلقة أبي بكر الصديق', 't2'], ['حلقة عمر بن الخطاب', 't3'], ['حلقة البراعم', 't4'], ['حلقة الإتقان', 't5']]
    .map(([name, teacherId], i) => ({ id: 'h' + (i + 1), name, teacherId, created: `${startYear}-09-${String(5 + i).padStart(2, '0')}` }));

  const used = new Set(), students = [];
  while (students.length < 142) {
    const i = students.length, gender = rnd() < .5 ? 'm' : 'f';
    const firstName = pick(gender === 'm' ? boys : girls), lastName = pick(last);
    if (used.has(firstName + lastName)) continue;
    used.add(firstName + lastName);
    const circle = i % 5, hizb = circle === 3 ? between(1, 6) : circle === 4 ? between(30, 60) : between(3, 36);
    const age = circle === 3 ? between(6, 9) : between(10, 17);
    students.push({
      id: 's' + (i + 1), mat: String(startYear) + String(1040 + i * 37), firstName, lastName, gender, circleId: 'h' + (circle + 1),
      birth: `${now.getFullYear() - age}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
      levelId: 'l' + Math.min(5, 1 + Math.floor(hizb / 12)), hizb, phone: '0660 00 0' + String(i + 100).slice(0, 1) + ' ' + String(i + 100).slice(1), password: 'demo'
    });
  }

  // Ten past sessions, no Fridays. Today is left open so attendance can be demonstrated.
  const surahs = [['البقرة', 286], ['آل عمران', 200], ['النساء', 176], ['يس', 83], ['الكهف', 110], ['مريم', 98], ['الملك', 30], ['الرحمن', 78], ['الواقعة', 96], ['طه', 135]]; // [name, verse count]
  const notes = ['', '', '', 'مراجعة جيدة', 'يحتاج إلى تثبيت الحفظ', 'أداء ممتاز', 'الانتباه إلى أحكام المد'];
  const dates = [];
  for (let n = 1; dates.length < 10; n++) { const d = daysAgo(n); if (new Date(d + 'T12:00').getDay() !== 5) dates.push(d); }
  const attendance = [];
  dates.forEach((date, k) => students.forEach((st, i) => {
    const r = k === 0 ? (i * 53 % 142) / 142 : rnd();
    const status = r < 15 / 142 ? 'a' : r < 21 / 142 ? 'l' : 'p', [surah, verses] = pick(surahs), from = between(1, verses - 15);
    attendance.push({ date, studentId: st.id, circleId: st.circleId, status, hizb: st.hizb, surah: status === 'a' ? '' : `${surah} ${from}-${from + between(5, 15)}`, remark: status === 'a' ? '' : pick(notes) });
  }));

  const results = [];
  [['c1', 60], ['c2', 40], ['c3', 5]].forEach(([contestId, ago]) => students.forEach(st => {
    if (rnd() < .06) return;
    const note = between(20, 39) / 2;
    results.push({ id: 'r' + results.length, studentId: st.id, contestId, note, date: daysAgo(ago), remark: grade(note) });
  }));

  const newest = students[students.length - 1];
  const activities = [
    { icon: 'i-calendar-check', text: 'تسجيل حضور ' + circles[0].name, date: dates[0], circleId: 'h1', unread: true },
    { icon: 'i-user-plus', text: `إضافة طالب جديد: ${newest.firstName} ${newest.lastName}`, date: dates[1], circleId: newest.circleId, unread: true },
    { icon: 'i-exam', text: 'تسجيل نتائج مسابقة الفصل الأول', date: daysAgo(5), unread: true },
    { icon: 'i-user', text: 'إضافة معلم جديد: ' + users[5].name, date: daysAgo(8) }
  ];
  return { settings, users, circles, students, attendance, results, activities };
}

let db;
function loadDb() {
  try { db = JSON.parse(store.get(KEY)); } catch { db = null; }
  if (!db || !db.settings) { db = seed(); saveDb(); }
}
const saveDb = () => store.set(KEY, JSON.stringify(db));
function log(iconName, text, circleId) {
  db.activities.unshift({ icon: iconName, text, date: today(), circleId, unread: true });
  db.activities.length = Math.min(db.activities.length, 40);
}

const byId = (list, id) => list.find(x => x.id === id);
const fullName = s => s ? `${s.firstName} ${s.lastName}` : 'طالب محذوف';
const circleName = id => byId(db.circles, id)?.name ?? 'بدون حلقة';
const teacherOf = circleId => byId(db.users, byId(db.circles, circleId)?.teacherId)?.name ?? 'بدون معلم';
const levelName = id => byId(db.settings.levels, id)?.name ?? '—';
const contestName = id => byId(db.settings.contests, id)?.name ?? '—';
const teachers = () => db.users.filter(u => u.role === 'teacher');

// Current session: { role: 'admin' | 'teacher' | 'student', id }
let session = null;
const me = () => session && (session.role === 'student' ? byId(db.students, session.id) : byId(db.users, session.id));
const isAdmin = () => session?.role === 'admin';
const myCircles = () => isAdmin() ? db.circles : db.circles.filter(c => c.teacherId === session.id);
const inScope = circleId => isAdmin() || myCircles().some(c => c.id === circleId);
const myStudents = () => db.students.filter(s => inScope(s.circleId));
const myActivities = () => isAdmin() ? db.activities : db.activities.filter(a => a.circleId && inScope(a.circleId));

function studentStats(id) {
  const att = db.attendance.filter(a => a.studentId === id), res = db.results.filter(r => r.studentId === id);
  const count = k => att.filter(a => a.status === k).length;
  return {
    att, res, absent: count('a'), late: count('l'), present: count('p'),
    avg: res.length ? res.reduce((t, r) => t + r.note, 0) / res.length : null,
    rate: att.length ? Math.round((att.length - count('a')) / att.length * 100) : null
  };
}
const STATUS = { p: ['حاضر', 'i-check'], l: ['متأخر', 'i-clock'], a: ['غائب', 'i-x'] };
const statusMark = s => `<span class="mark mark-${s}">${icon(STATUS[s][1])}${STATUS[s][0]}</span>`;
const SURAHS = 'الفاتحة,البقرة,آل عمران,النساء,المائدة,الأنعام,الأعراف,الأنفال,التوبة,يونس,هود,يوسف,الرعد,إبراهيم,الحجر,النحل,الإسراء,الكهف,مريم,طه,الأنبياء,الحج,المؤمنون,النور,الفرقان,الشعراء,النمل,القصص,العنكبوت,الروم,لقمان,السجدة,الأحزاب,سبأ,فاطر,يس,الصافات,ص,الزمر,غافر,فصلت,الشورى,الزخرف,الدخان,الجاثية,الأحقاف,محمد,الفتح,الحجرات,ق,الذاريات,الطور,النجم,القمر,الرحمن,الواقعة,الحديد,المجادلة,الحشر,الممتحنة,الصف,الجمعة,المنافقون,التغابن,الطلاق,التحريم,الملك,القلم,الحاقة,المعارج,نوح,الجن,المزمل,المدثر,القيامة,الإنسان,المرسلات,النبأ,النازعات,عبس,التكوير,الانفطار,المطففين,الانشقاق,البروج,الطارق,الأعلى,الغاشية,الفجر,البلد,الشمس,الليل,الضحى,الشرح,التين,العلق,القدر,البينة,الزلزلة,العاديات,القارعة,التكاثر,العصر,الهمزة,الفيل,قريش,الماعون,الكوثر,الكافرون,النصر,المسد,الإخلاص,الفلق,الناس'.split(',');
