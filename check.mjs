// node check.mjs → بيراجع ملف المعرض والكتالوج والصور والحسابات والصفحات المتولّدة
import assert from 'node:assert'; import { existsSync, readFileSync, statSync } from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import { join, dirname } from 'node:path';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const { stockOf, monthly, searchText, matches, num } = await import('./js/data.js'), { PHOTOS } = await import('./js/photos.js'), w = {}; vm.runInNewContext(readFileSync('shop.js', 'utf8'), { window: w }); const S = w.SHOP, stock = stockOf(S);
assert.deepEqual(monthly(100000, 20000, 12, 0.25), { left: 80000, month: 8334, total: 120008 });
assert.equal(new Set(stock.map(s => s.slug)).size, stock.length, 'موديل مكرر في stock');
const blur = JSON.parse(readFileSync('tools/blur.json', 'utf8')); for (const s of stock) assert(blur[Object.values(PHOTOS[s.id][0].views)[0]], `نسخة مموّهة ناقصة لـ${s.id}، شغّل tools/blur.py`);
for (const s of stock) { assert((s.price === undefined || s.price > 0) && ['petrol', 'electric'].includes(s.fuel), s.id); for (const c of PHOTOS[s.id]) for (const f of [...Object.values(c.views), c.side].filter(Boolean)) for (const p of [`photos/${f}.webp`, `photos/t/${f}.webp`, `photos/og/${f}.jpg`]) assert(existsSync(p), `صورة ناقصة ${p}، شغّل tools/images.py`); }
const ask = q => stock.filter(s => matches(searchText(s), q)).map(s => s.id);
for (const [q, id] of [['افيا', 'avia'], ['أفيا', 'avia'], ['VESPA', 'vespa'], ['جيت ١٤', 'jet14'], ['jet 14', 'jet14'], ['x-road', 'xroad'], ['كيواى كيت كهرباء', 'keet'], ['فيجورى', 'lancer'], ['شاومي ٤ الترا', 'x4ultra'], ['honda', 'pcx'], ['زونتس 368', 'k368'], ['حوا', 'r8']]) if (stock.some(s => s.id === id)) assert(ask(q).includes(id), `بحث «${q}»: ${ask(q)}`);
assert.equal(ask('كهرباء').length, stock.filter(s => s.fuel === 'electric').length); assert.equal(ask('حاجة مش موجودة').length, 0);
for (const r of S.reviews ?? []) assert(r.name && r.text && (!r.stars || (Number.isInteger(r.stars) && r.stars >= 1 && r.stars <= 5)) && (!r.bike || stock.some(s => s.id === r.bike)), `رأي ناقص أو غلط: ${r.name}`);
assert(S.demo || /^20\d{10}$/.test(S.whatsapp), 'رقم واتساب لازم يبقى 20 وبعدها 10 أرقام'); assert(S.url.startsWith('https://') && S.url.endsWith('/'), 'url لازم يبدأ بـhttps وينتهي بـ/'); assert(!S.installment || (S.installment.minDown < 0.8 && S.installment.months.length), 'نظام التقسيط غلط');
const pages = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].slice(S.url.length)), titles = new Set(), descs = new Set();
for (const p of pages) {
  const h = readFileSync(`${p}index.html`, 'utf8'), title = h.match(/<title>(.*?)<\/title>/)[1], desc = h.match(/name="description" content="(.*?)"/)[1]; titles.add(title); descs.add(desc);
  assert(title.length <= 75 && desc.length >= 70 && desc.length <= 170, `طول العنوان أو الوصف ${p}: ${title.length}/${desc.length}`); assert.equal((h.match(/<h1/g) ?? []).length, 1, `h1 ${p}`); assert(h.includes(`rel="canonical" href="${S.url}${p}"`), p); assert(!/undefined|NaN|\[object|\{root\}/.test(h), `قيمة ناقصة في ${p}`); assert.equal(h.includes('noindex'), !!S.demo);
  const ld = JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1]); assert(ld['@graph'].length > 1);
  for (const [, u] of h.matchAll(/(?:href|src)="([^"#]+?)(?:#[^"]*)?"/g)) { if (/^(https?:|data:|tel:)/.test(u)) continue; const f = join(dirname(`${p}index.html`), u); assert(existsSync(f) && (!statSync(f).isDirectory() || existsSync(join(f, 'index.html'))), `لينك مكسور في ${p}: ${u}`); }
}
for (const s of stock) assert(readFileSync(`scooters/${s.slug}/index.html`, 'utf8').includes(s.price ? num(s.price) : 'اسأل عن السعر'), `سعر قديم في صفحة ${s.id}، شغّل node build.mjs`);
assert.equal(titles.size, pages.length, 'عنوان مكرر'); assert.equal(descs.size, pages.length, 'وصف مكرر'); for (const p of ['faq/', 'blog/', 'returns/', 'warranty/', 'terms/', 'privacy/']) assert(pages.includes(p), `صفحة ناقصة: ${p}`);
assert(!readFileSync('index.html', 'utf8').includes('FAQPage'), 'الأسئلة مكانها صفحة faq بس'); assert(S.demo || (S.commerce && S.tax), 'اكتب السجل التجاري والتسجيل الضريبي في shop.js');
console.log(`✓ ${S.name}: ${stock.length} موديل، ${pages.length} صفحة، كله تمام`);
