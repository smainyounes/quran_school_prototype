// Takes the guide's screenshots from dist/index.html and records where each numbered step sits.
// Run through "npm run help": build, shoot, build again. Needs Chrome (set CHROME to its path if it is elsewhere).
const { chromium } = require('playwright-core'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'src/help');
const D = 'dialog ';
// hash, before(page), clip (selector), h: [desktop, phone] height, marks: { step: selector }
const SHOTS = {
  login: { roles: ['admin', 'teacher', 'student'], guest: true, before: (p, role) => role === 'student' && p.click('[data-act=login-tab][data-id=student]'), h: [820, 780], marks: { tab: '[data-act=login-tab][aria-pressed=true]', id: '#lg-id', pw: '#lg-pw', go: '#login .act' } },
  nav: { roles: ['admin', 'teacher', 'student'], hash: '', h: [560, 700], marks: { nav: ['header nav [aria-current]', 'nav.fixed'], help: 'header [data-help]', bell: '[data-act=bell]', account: '[data-act=account]' }, skip: { student: ['bell'] } },
  today: { roles: ['admin', 'teacher'], hash: 'dashboard', h: [980, 1080], marks: { count: '#view h1', todo: '#view [data-act=circle-att]', ring: '[data-act=open-report]', care: '#view [data-act=student-open]' } },
  att: { roles: ['admin', 'teacher'], hash: 'attendance', h: [860, 1220], before: async p => { await p.click('[data-act=all-present]'); await p.click('#a-rows [data-row]:nth-child(2) .a'); }, marks: { circle: '#view [data-act=att-circle][aria-pressed=true]', day: '[data-act=att-date][aria-pressed=true]', all: '[data-act=all-present]', change: '#a-rows [data-row]:nth-child(2) .a', save: '#a-save' }, skip: { teacher: ['circle'] } },
  att2: { roles: ['admin', 'teacher'], hash: 'attendance', h: [1100, 1500], clip: '#a-rows [data-row]:nth-child(1)', before: async p => { await p.click('[data-act=all-present]'); await p.click('#a-rows [data-row]:nth-child(1) [data-k=open]'); await p.fill('[data-t=surah]', 'البقرة 1-20'); await p.click('[data-k=note]'); }, marks: { open: '[data-k=open]', hizb: '[data-k=inc]', surah: '[data-t=surah]', quick: '[data-k=note]' } },
  students: { roles: ['admin', 'teacher'], hash: 'students', h: [760, 860], marks: { search: '#list input', filter: '#list [data-f]', row: '#list .row', new: '#view [data-act=student-form]' }, skip: { teacher: ['new'] } },
  profile: { roles: ['admin', 'teacher'], hash: 'students', h: [860, 900], clip: 'dialog', before: p => p.click('#list .row'), marks: { map: D + '.stars', sheet: D + 'a.act', edit: D + '[data-act=student-form]', pw: D + '[data-act=student-pw]', del: D + '[data-act=student-del]' }, skip: { teacher: ['edit', 'pw', 'del'] } },
  form: { roles: ['admin'], hash: 'students', h: [640, 760], clip: 'dialog', before: p => p.click('#view [data-act=student-form]'), marks: { mat: D + '[name=mat]', circle: D + '[name=circleId]', submit: D + 'form .act' } },
  circles: { roles: ['admin'], hash: 'circles', h: [780, 860], marks: { new: '#view [data-act=circle-form]', ring: '#view .seat', att: '#view [data-act=circle-att]', edit: '#view article [data-act=circle-form]' } },
  teachers: { roles: ['admin'], hash: 'teachers', h: [660, 700], marks: { new: '#view [data-act=teacher-form]', edit: '#view article [data-act=teacher-form]', pw: '#view [data-act=user-pw]' } },
  exams: { roles: ['admin', 'teacher'], hash: 'exams', h: [960, 1240], marks: { pick: '[data-act=exam-pick][aria-pressed=true]', new: '#view [data-act=result-form]', chart: '#view [role=img]', row: '#list .row' } },
  reports: { roles: ['admin', 'teacher'], hash: 'reports', h: [1180, 1340], marks: { cell: '#matrix [aria-pressed=true]', print: '[data-act=print-report]' } },
  sheets: { roles: ['admin', 'teacher'], hash: 'reports/transcripts', h: [780, 900], before: p => p.click('[data-act=sheet-circle] >> nth=1'), marks: { tab: '#view nav [aria-current]', circle: '[data-act=sheet-circle][aria-pressed=true]', print: '[data-act=print-sheets]', row: '#list .row' } },
  settings: { roles: ['admin'], hash: 'settings', h: [820, 900], marks: { name: '#s-name', save: '#set .act', exam: '[data-act=item-form][data-key=contests]' } },
  users: { roles: ['admin'], hash: 'users', h: [660, 720], marks: { new: '#view [data-act=user-form]', edit: '#view .row:nth-child(2) [data-act=user-form]', pw: '#view .row:nth-child(2) [data-act=user-pw]' } },
  me: { roles: ['student'], hash: 'me', h: [820, 960], marks: { map: '.stars', next: '.stars .next', past: '#view h2' } },
  sheet: { roles: ['student'], hash: 'mysheet', h: [1180, 1240], marks: { print: '[data-act=print-sheet]', sheet: '.sheet h1' } }
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--lang=fr-FR'], env: { ...process.env, LANGUAGE: 'fr' } });
  const meta = {}, problems = [];
  fs.mkdirSync(out, { recursive: true });
  const jobs = ['d', 'm'].flatMap(size => ['admin', 'teacher', 'student'].map(role => ({ size, role })));
  await Promise.all(jobs.map(async ({ size, role }) => {
    const k = size === 'd' ? 0 : 1, width = [1240, 390][k];
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: [1.5, 2][k], reducedMotion: 'reduce', locale: 'fr-FR' });
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    page.setDefaultTimeout(8000);
    for (const [name, s] of Object.entries(SHOTS)) {
      if (!s.roles.includes(role)) continue;
      const key = `${name}-${role}-${size}`;
      await page.setViewportSize({ width, height: s.h[k] });
      await page.goto('file://' + path.join(root, 'dist/index.html'));
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      if (!s.guest) { await page.click(`[data-act=demo-login][data-id=${role}]`); await page.evaluate(h => { location.hash = '#/' + h; }, s.hash); await page.waitForTimeout(80); }
      await s.before?.(page, role);
      await page.evaluate(() => { document.activeElement?.blur(); document.querySelector('#toasts').innerHTML = ''; if (!document.querySelector('dialog[open]')) scrollTo(0, 0); });
      await page.mouse.move(1, 1);
      await page.waitForTimeout(120);
      let clip = { x: 0, y: 0, width, height: s.h[k] };
      if (s.clip) { const b = await page.locator(s.clip).first().boundingBox(); clip = { x: Math.max(0, b.x), y: Math.max(0, b.y), width: b.width, height: Math.min(b.height, s.h[k] - Math.max(0, b.y)) }; }
      const marks = {};
      for (const [m, sel] of Object.entries(s.marks)) {
        if (s.skip?.[role]?.includes(m)) continue;
        // A field is marked at the corner of its whole well, so the number never hides its label
        const b = await page.locator(Array.isArray(sel) ? sel[k] : sel).first().evaluate(e => { const r = (e.closest('.well') || e).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }).catch(() => null);
        const x = b && (b.x + b.width - clip.x) / clip.width * 100, y = b && (b.y - clip.y) / clip.height * 100;
        if (!b || x < 0 || x > 101 || y < -1 || y > 99) { problems.push(`${key}: "${m}" is outside the picture`); continue; }
        marks[m] = [+Math.min(size === 'm' ? 95 : 97, x).toFixed(1), +Math.max(1.5, y).toFixed(1)];
      }
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 72, clip: { ...clip, scale: 1 } });
      fs.writeFileSync(path.join(out, key + '.webp'), Buffer.from(data, 'base64'));
      meta[key] = { w: Math.round(clip.width), h: Math.round(clip.height), marks };
    }
    await ctx.close();
  }));
  await browser.close();
  fs.writeFileSync(path.join(out, 'marks.json'), JSON.stringify(Object.fromEntries(Object.entries(meta).sort()), null, 1));
  console.log(Object.keys(meta).length + ' screenshots');
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
})();
