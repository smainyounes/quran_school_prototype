// Builds two self-contained pages: dist/index.html (public page) and dist/app.html (the platform).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = __dirname, read = p => fs.readFileSync(path.join(root, p), 'utf8');
const b64 = p => fs.readFileSync(path.join(root, p)).toString('base64');

const css = execFileSync(process.execPath, [path.join(root, 'node_modules/tailwindcss/lib/cli.js'),
  '-c', 'tailwind.config.js', '-i', 'src/styles.css', '--minify'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString();

const AR = 'U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF';
const face = (fam, w, file, range) => `@font-face{font-family:${fam};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b64(file)}) format("woff2");${range ? `unicode-range:${range}` : ''}}`;
const pack = (fam, slug, weights) => weights.flatMap(w => [
  face(fam, w, `node_modules/@fontsource/${slug}/files/${slug}-latin-${w}-normal.woff2`),
  face(fam, w, `node_modules/@fontsource/${slug}/files/${slug}-arabic-${w}-normal.woff2`, AR)
]);
const fonts = [...pack('"Plex Arabic"', 'ibm-plex-sans-arabic', [400, 600]), ...pack('"Plex Arabic"', 'ibm-plex-sans-arabic', [700]), ...pack('"Reem Kufi"', 'reem-kufi', [600]),
  face('"Kufi Num"', 700, 'node_modules/@fontsource/reem-kufi/files/reem-kufi-latin-700-normal.woff2', 'U+0020-007E')].join('\n');

const js = ['util', 'data', 'ui', 'views', 'help', 'app'].map(f => read(`src/js/${f}.js`)).join('\n');

// Every 'i-name' string in the source becomes a symbol; an unknown name fails the build.
const names = [...new Set([...js.matchAll(/['"]i-([a-z0-9-]+)['"]/g)].map(m => m[1]))];
const sprite = '<svg hidden xmlns="http://www.w3.org/2000/svg">' + names.map(n => {
  const s = read(`node_modules/@phosphor-icons/core/assets/bold/${n}-bold.svg`);
  return `<symbol id="i-${n}" viewBox="${s.match(/viewBox="([^"]+)"/)[1]}">${s.match(/<path[^>]*\/?>(?:<\/path>)?/g).join('')}</symbol>`;
}).join('') + '</svg>';

// Guide screenshots, made by tools/help-shots.js
const metaFile = path.join(root, 'src/help/marks.json'), help = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile)) : {};
for (const k in help) help[k].src = 'data:image/webp;base64,' + b64(`src/help/${k}.webp`);

const logo = 'data:image/webp;base64,' + b64('src/assets/logo.webp');
const parts = { LOGO: logo, FONTS: fonts, CSS: css, SPRITE: sprite, JS: js.replace('%%LOGO%%', () => logo).replace("'%%HELP%%'", () => JSON.stringify(help)) };
const out = read('src/index.html').replace(/%%(\w+)%%/g, (m, k) => parts[k]);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const save = (file, html) => { fs.writeFileSync(path.join(root, 'dist', file), html); console.log(`dist/${file} ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`); };
save('app.html', out);

// The public page
const svgIcon = n => { const s = read(`node_modules/@phosphor-icons/core/assets/bold/${n.slice(2)}-bold.svg`); return `<svg class="ic" aria-hidden="true" viewBox="0 0 256 256">${s.match(/<path[^>]*\/?>(?:<\/path>)?/g).join('')}</svg>`; };
save('index.html', require('./src/landing.js')(JSON.parse(read('src/club.json')), { icon: svgIcon, logo, shotStudent: help['me-student-m']?.src ?? '', shotTeacher: help['att-teacher-d']?.src ?? '' }).replace(/%%(\w+)%%/g, (m, k) => parts[k]));
fs.copyFileSync(path.join(root, 'src/assets/logo.png'), path.join(root, 'dist/logo.png'));
