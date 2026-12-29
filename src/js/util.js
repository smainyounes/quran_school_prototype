const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const cmp = (a, b) => typeof a === 'number' && typeof b === 'number' ? a - b : String(a ?? '').localeCompare(String(b ?? ''), 'ar');

// Dates are kept as local yyyy-mm-dd strings
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const fmtDate = s => s ? s.split('-').reverse().join('/') : '—';
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

// Arabic count agreement: [one, two, 3-10, 11+]
function plural(n, [one, two, few, many]) {
  if (n === 1) return one;
  if (n === 2) return two;
  const r = n % 100;
  return `${n} ${n === 0 || (r >= 3 && r <= 10) ? few : r >= 11 ? many : one.split(' ')[0]}`;
}
const hizbs = n => plural(n, ['حزب واحد', 'حزبان', 'أحزاب', 'حزباً']);
const nDays = n => n === 0 ? 'لا يوجد' : plural(n, ['يوم واحد', 'يومان', 'أيام', 'يوماً']);
const nTimes = n => n === 0 ? 'لا يوجد' : plural(n, ['مرة واحدة', 'مرتان', 'مرات', 'مرة']);
const nStudents = n => plural(n, ['طالب واحد', 'طالبان', 'طلاب', 'طالباً']);

const grade = n => n >= 18 ? 'ممتاز' : n >= 16 ? 'جيد جداً' : n >= 14 ? 'جيد' : n >= 12 ? 'قريب من الجيد' : n >= 10 ? 'مقبول' : 'ضعيف';
const mark = n => Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, '');
const outOf20 = n => `<bdi dir="ltr" class="whitespace-nowrap">${mark(n)} / 20</bdi>`;
const tempPassword = () => Array.from({ length: 6 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
const shortTeacher = n => n.replace(/^الأستاذة? /, '');
const dayName = s => DAYS[new Date(s + 'T12:00').getDay()];
const words = s => s.trim().split(/\s+/);
