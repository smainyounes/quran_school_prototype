// The public page. build.js calls this with the club's details (src/club.json) and the images.
// A detail left empty in club.json shows a visible "to be added" note, so nothing is made up.
const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

module.exports = (club, { icon, logo, shotStudent, shotTeacher }) => {
  const todo = t => `<span class="inline-block rounded-xl border-2 border-dashed border-current px-3 py-1 text-base font-semibold opacity-80">${t}</span>`;
  const seats = Array.from({ length: 27 }, (_, i) => {
    const a = (18 + (i + .5) / 27 * 324) * Math.PI / 180, x = (100 + 88 * Math.sin(a)).toFixed(2), y = (100 - 88 * Math.cos(a)).toFixed(2);
    return i === 13 ? `<circle class="open-seat" cx="${x}" cy="${y}" r="8.4" fill="#f4ad1f"/>` : `<circle class="seat" style="--i:${i < 13 ? i : 26 - i}" cx="${x}" cy="${y}" r="6.6" fill="#a5e3c4"/>`;
  }).join('');
  const act = (href, label, ic, cls = '') => `<a class="act ${cls}" href="${href}">${label}<i>${icon(ic)}</i></a>`;
  const session = [
    ['الاستظهار', 'يقرأ الطالب على معلمه ما حفظه، فيصحح له النطق والوقف.'],
    ['المراجعة', 'يعود إلى ما حفظه من قبل حتى يثبت ولا ينساه.'],
    ['الحفظ الجديد', 'يتلقى الآيات الجديدة من معلمه مع أحكام تجويدها.'],
    ['التسجيل', 'يدوّن المعلم الحضور والحزب والسورة وملاحظته في المنصة.']];
  const wa = club.whatsapp.replace(/\D/g, '');
  const contact = [
    ['i-phone', 'الهاتف', club.phone && `<a class="underline underline-offset-8 decoration-saf" href="tel:${esc(club.phone.replace(/[^\d+]/g, ''))}"><bdi dir="ltr">${esc(club.phone)}</bdi></a>`, 'يُضاف رقم الهاتف'],
    ['i-map-pin', 'العنوان', club.address && esc(club.address), `${club.town}، يُضاف العنوان الكامل`],
    ['i-clock', 'أوقات الحلقات', club.hours && esc(club.hours), 'تُضاف الأوقات'],
    ['i-envelope', 'البريد الإلكتروني', club.email && `<a class="underline underline-offset-8 decoration-saf" href="mailto:${esc(club.email)}"><bdi>${esc(club.email)}</bdi></a>`, 'يُضاف البريد']];
  const title = `${club.name}، ${club.town}`, desc = `حلقات لتحفيظ القرآن الكريم ومراجعته وتجويده في ${club.town}، مع متابعة يومية لكل طالب.`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0a3a2f">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:locale" content="ar_DZ"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
${club.domain ? `<link rel="canonical" href="https://${esc(club.domain)}/"><meta property="og:url" content="https://${esc(club.domain)}/"><meta property="og:image" content="https://${esc(club.domain)}/logo.png">` : ''}
<link rel="icon" type="image/webp" href="${logo}"><style>%%FONTS%%</style><style>%%CSS%%</style></head>
<body class="landing">
<header class="bg-deep text-white"><div class="max-w-[84rem] mx-auto px-5 sm:px-8 pt-5 flex items-center gap-6">
  <a href="#top" class="font-bold leading-snug flex-1 lg:flex-none lg:max-w-[15rem]">${esc(club.name)}</a>
  <nav class="hidden lg:flex flex-1 justify-center gap-8 font-semibold text-mint" aria-label="أقسام الصفحة"><a class="hover:text-white" href="#about">النادي</a><a class="hover:text-white" href="#path">طريق الختم</a><a class="hover:text-white" href="#session">الحصة</a><a class="hover:text-white" href="#follow">المتابعة</a><a class="hover:text-white" href="#join">التسجيل</a></nav>
  <a class="font-semibold underline underline-offset-8 decoration-2 decoration-saf whitespace-nowrap" href="app.html">دخول المنصة</a></div>
  <section id="top" class="max-w-[84rem] mx-auto px-5 sm:px-8 pt-10 pb-16 lg:py-16 grid lg:grid-cols-[1.1fr_1fr] gap-x-12 gap-y-10 items-center">
    <div class="lg:order-2 relative w-full max-w-[21rem] sm:max-w-[27rem] lg:max-w-[33rem] mx-auto"><svg viewBox="0 0 200 200" class="w-full overflow-visible" role="img" aria-label="حلقة من الطلاب فيها مقعد شاغر"><path d="M90 22V11a10 10 0 0 1 20 0v11z" fill="#fff"/>${seats}</svg><img src="${logo}" alt="شعار ${esc(club.name)}" width="400" height="398" class="absolute inset-[17%] w-[66%] h-[66%] object-contain"></div>
    <div class="text-center lg:text-start"><h1 class="text-5xl sm:text-7xl !leading-[1.25]">في الحلقة <span class="text-saf">مقعد</span><br>ينتظرك</h1>
      <p class="text-xl sm:text-2xl mt-6 max-w-xl mx-auto lg:mx-0 leading-relaxed">حلقات لحفظ القرآن الكريم ومراجعته وتجويده في ${esc(club.town)}، يعرف فيها المعلم أين وصل كل طالب.</p>
      <div class="flex flex-wrap items-center justify-center lg:justify-start gap-x-7 gap-y-3 mt-9">${act('#join', 'كيف أسجّل؟', 'i-arrow-down', '!bg-white !text-ink')}<a class="quiet !text-white" href="#path">احسب طريقك إلى الختم</a></div></div>
  </section></header>
<main>
  <section id="about" class="max-w-[84rem] mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-[1.3fr_1fr] gap-12 items-start">
    <div><p class="lead text-3xl sm:text-5xl !leading-[1.6] text-zel">«خيركم من تعلّم القرآن وعلّمه»</p><p class="text-mute mt-3">حديث شريف، رواه البخاري</p></div>
    <div class="text-lg leading-loose"><p>${esc(club.name)} نادٍ لتعليم القرآن الكريم في ${esc(club.town)}، ${esc(club.parent)}.</p><h2 class="text-xl font-bold mt-8 mb-2">من هو الشيخ قبورة محمد؟</h2><p>${club.sheikh ? esc(club.sheikh) : todo('تُضاف هنا نبذة عن الشيخ يكتبها النادي')}</p></div>
  </section>

  <section id="path" class="px-3 sm:px-6"><div class="bg-white rounded-[2.5rem] max-w-[86rem] mx-auto px-5 sm:px-12 py-14 lg:py-20 grid lg:grid-cols-[1fr_1.15fr] gap-12 items-center">
    <div><h2 class="lead text-4xl sm:text-5xl !leading-tight">ستون حزباً، خطوة بعد خطوة</h2><p class="text-lg text-mute mt-4">حرّك المؤشر إلى ما تحفظه اليوم، واختر سرعتك.</p>
      <label class="block mt-8"><span class="flex justify-between items-baseline font-semibold"><span>أحفظ الآن</span><output id="have" class="text-2xl font-bold text-zel"></output></span><input id="hizb" type="range" min="0" max="59" value="6" class="slide mt-3"></label>
      <p class="font-semibold mt-7 mb-1" id="pace-l">حزب جديد كل</p><div class="pick !flex-wrap" role="group" aria-labelledby="pace-l"><button type="button" data-p="0.5" aria-pressed="false">أسبوعين</button><button type="button" data-p="1" aria-pressed="true">شهر</button><button type="button" data-p="2" aria-pressed="false">شهرين</button></div>
      <p class="mt-8 text-lg" aria-live="polite">تختم القرآن الكريم بإذن الله بعد<b id="left" class="block text-3xl sm:text-4xl font-bold text-zel mt-1"></b></p></div>
    <div id="map" class="stars light" role="img" aria-label="خريطة الأحزاب الستين">${Array.from({ length: 60 }, (_, i) => `<b>${i + 1}</b>`).join('')}</div></div></section>

  <section id="session" class="max-w-[84rem] mx-auto px-5 sm:px-8 py-20 lg:py-28"><h2 class="lead text-4xl sm:text-5xl">ماذا يحدث في الحصة؟</h2>
    <ol class="session mt-12 grid md:grid-cols-4 gap-x-8 gap-y-10">${session.map(([t, d], i) => `<li class="relative"><span class="step-star kufi">${i + 1}</span><h3 class="text-2xl font-bold mt-5">${t}</h3><p class="text-lg text-mute mt-1">${d}</p></li>`).join('')}</ol></section>

  <section id="follow" class="bg-deep text-white overflow-hidden"><div class="max-w-[84rem] mx-auto px-5 sm:px-8 pt-20 lg:pt-24 grid lg:grid-cols-[1fr_1.2fr] gap-12 items-end">
    <div class="pb-4 lg:pb-24"><h2 class="lead text-4xl sm:text-5xl !leading-snug">كل حزب محفوظ يظهر نجمة</h2><p class="text-xl mt-5 leading-relaxed text-mint">لكل طالب حساب يرى فيه ما حفظه، وهدفه القادم، وحضوره، وملاحظة معلمه بعد كل حصة. يمكن للولي أن يتابع معه من الهاتف.</p><div class="mt-8">${act('app.html', 'دخول المنصة', 'i-arrow-left', '!bg-white !text-ink')}</div><p class="text-sm text-mint mt-6">الأسماء في الصور تجريبية.</p></div>
    <div class="relative h-[26rem] sm:h-[34rem]"><img src="${shotTeacher}" alt="شاشة تسجيل الحضور لدى المعلم" loading="lazy" class="absolute top-10 left-0 w-[58rem] max-w-none rounded-t-[1.6rem] hidden sm:block" style="transform:translateX(-22%)"><img src="${shotStudent}" alt="صفحة الطالب على الهاتف: ما حفظه وهدفه القادم" loading="lazy" class="absolute top-0 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-0 w-[19rem] sm:w-[17rem] rounded-t-[2rem]" style="box-shadow:0 0 0 8px #10261e"></div></div></section>

  <section id="join" class="max-w-[84rem] mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-2 gap-14">
    <div><h2 class="lead text-4xl sm:text-5xl">كيف أسجّل؟</h2><p class="text-xl mt-5 leading-relaxed">اتصل بالنادي أو زره في أوقات الحلقات. يستمع المعلم إلى الطالب ليعرف مستواه، ثم يوجهه إلى الحلقة المناسبة.</p>
      ${club.phone || wa ? `<div class="flex flex-wrap gap-5 mt-8">${club.phone ? act('tel:' + esc(club.phone.replace(/[^\d+]/g, '')), 'اتصل بالنادي', 'i-phone') : ''}${wa ? `<a class="quiet" href="https://wa.me/${wa}">راسلنا على واتساب</a>` : ''}</div>` : ''}</div>
    <dl class="grid sm:grid-cols-2 gap-x-8 gap-y-9">${contact.map(([ic, l, v, t]) => `<div><dt class="flex items-center gap-2 text-mute font-semibold"><span class="text-2xl text-zel">${icon(ic)}</span>${l}</dt><dd class="text-xl font-bold mt-2">${v || todo(esc(t))}</dd></div>`).join('')}</dl></section>
</main>
<footer class="bg-ink text-white"><div class="max-w-[84rem] mx-auto px-5 sm:px-8 py-10 flex flex-wrap items-center gap-6"><img src="${logo}" alt="" width="400" height="398" loading="lazy" class="w-24 h-24 object-contain"><div class="flex-1 min-w-[14rem]"><b class="block">${esc(club.name)}</b><span class="text-mint">${esc(club.parent)}</span></div>${club.facebook ? `<a class="font-semibold underline underline-offset-8 decoration-saf" href="${esc(club.facebook)}">فيسبوك</a>` : ''}<a class="font-semibold underline underline-offset-8 decoration-saf" href="app.html">دخول المنصة</a></div></footer>
<script>(function () {
  var $ = function (s) { return document.querySelector(s); }, stars = document.querySelectorAll('#map b'), pace = 1;
  function count(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; }
  function draw() {
    var n = +$('#hizb').value, m = Math.ceil((60 - n) * pace), y = Math.floor(m / 12), r = m % 12, parts = [];
    if (y) parts.push(count(y, 'سنة', 'سنتين', 'سنوات', 'سنة'));
    if (r) parts.push(count(r, 'شهر', 'شهرين', 'أشهر', 'شهراً'));
    $('#have').textContent = n ? count(n, 'حزباً واحداً', 'حزبين', 'أحزاب', 'حزباً') : 'أبدأ من جديد';
    $('#hizb').setAttribute('aria-valuetext', $('#have').textContent);
    $('#hizb').style.setProperty('--v', n / 59 * 100 + '%');
    $('#left').textContent = parts.join(' و');
    stars.forEach(function (s, i) { s.className = i < n ? 'on' : i === n ? 'aim' : ''; });
  }
  $('#hizb').oninput = draw;
  document.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { pace = +b.dataset.p; document.querySelectorAll('[data-p]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); }; });
  draw();
})();</script>
</body></html>`;
};
