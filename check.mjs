// node check.mjs → بيراجع ملف المعرض والكتالوج والصور وحسبة القسط
import assert from 'node:assert'; import { existsSync, readFileSync } from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const { SCOOTERS, stockOf, monthly } = await import('./js/data.js'), w = {}; vm.runInNewContext(readFileSync('shop.js', 'utf8'), { window: w }); const S = w.SHOP;
assert.deepEqual(monthly(100000, 20000, 12, 0.25), { left: 80000, month: 8334, total: 120008 });
const stock = stockOf(S); assert.equal(new Set(stock.map(s => s.id)).size, stock.length, 'موديل مكرر في stock');
for (const s of SCOOTERS) { assert(s.price > 0 && s.colors.every(c => c.n && /^#[\da-f]{6}$/i.test(c.paint)), s.id); for (const f of [`img/${s.id}.webp`, `img/${s.id}-side.webp`]) assert(existsSync(f), `صورة ناقصة ${f}`); }
const { PHOTOS } = await import('./js/photos.js');
if (S.photos) for (const s of stock) for (const c of PHOTOS[s.id]) for (const f of [...Object.values(c.views), c.side].filter(Boolean)) assert(existsSync(`photos/${f}.webp`), `صورة ناقصة photos/${f}`);
assert(S.demo || /^20\d{10}$/.test(S.whatsapp), 'رقم واتساب لازم يبقى 20 وبعدها 10 أرقام'); assert(!S.installment || (S.installment.minDown < 0.8 && S.installment.months.length), 'نظام التقسيط غلط');
console.log(`✓ ${S.name}: ${stock.length} موديل، كله تمام`);
