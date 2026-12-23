import { stockOf, monthly, num, motor, rangeOf, specsOf, searchText, matches, FUEL, priceWord, NOPRICE, byPrice } from './data.js';
import { PHOTOS, pic } from './photos.js';
const $ = id => document.getElementById(id), S = window.SHOP, root = document.body.dataset.root, own = document.body.dataset.id, list = stockOf(S).map(s => ({ ...s, colors: PHOTOS[s.id] }));
const egp = n => n ? `${num(n)} <small>جنيه</small>` : NOPRICE, big = v => `${root}photos/${v}.webp`, small = v => `${root}photos/t/${v}.webp`, href = s => `${root}scooters/${s.slug}/`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, ASK = 'اسأل المعرض';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const press = (box, on) => [...box.children].forEach(b => b.setAttribute('aria-pressed', b === on));

// ---------- واتساب ----------
const send = text => { if (S.whatsapp) return open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); $('msg').textContent = text; $('dlg').showModal(); };
const link = s => S.demo ? '' : `\n${new URL(href(s), location.href)}`;
$('hello').onclick = () => send(`السلام عليكم، شفت موقع ${S.name} وعايز أستفسر.`);

if ($('say')) $('say').onclick = () => send(`السلام عليكم، اشتريت من ${S.name} وده رأيي:\nالاسم:\nالسكوتر:\nرأيي:\nموافق إن الرأي يتنشر على الموقع: نعم / لا`);

// ---------- البحث: اقتراحات في كل الصفحات، وفلترة المعرض في الصفحات اللي فيها معرض ----------
const cards = $('grid') && [...$('grid').children]; let fuel = '', limit = 24;
const filter = () => {
  const q = $('q').value, dir = +$('sort').value, key = c => ({ c, price: +c.dataset.price }), order = dir ? cards.map(key).sort((a, b) => byPrice(dir)(a, b)).map(x => x.c) : cards; let n = 0;
  for (const c of order) c.hidden = !((!fuel || c.dataset.fuel === fuel) && matches(c.dataset.s, q)) || ++n > limit;
  $('grid').append(...order); $('rest').hidden = n <= limit; $('rest').textContent = `اعرض الباقي (${n - limit})`;
  $('count').textContent = `${n} سكوتر`; $('none').hidden = n > 0;
};
const hits = () => {
  const q = $('q').value.trim(), found = q ? list.filter(s => matches(searchText(s), q)).slice(0, 5) : [];
  $('hits').hidden = !q; $('hits').replaceChildren(...found.map(s => el('a', { href: href(s) }, el('img', { src: small(pic(s.id)), alt: '', width: 70, height: 50 }), el('span', { textContent: s.ar }), el('b', { textContent: s.price ? `${num(s.price)} جنيه` : NOPRICE }))), ...(found.length ? [] : [el('p', { textContent: 'مفيش موديل بالاسم ده' })]));
};
$('q').oninput = () => { hits(); if (cards) filter(); };
$('q').onfocus = hits;
document.addEventListener('click', e => { if (!$('find').contains(e.target)) $('hits').hidden = true; });
$('find').onfocusout = e => { if (e.relatedTarget && !$('find').contains(e.relatedTarget)) $('hits').hidden = true; };
$('find').onkeydown = e => { if (e.key === 'Escape') $('hits').hidden = true; };
$('find').onsubmit = e => { if (!cards) return; e.preventDefault(); $('hits').hidden = true; $('q').blur(); $('list').scrollIntoView(); };
if (cards) {
  $('rest').onclick = () => { const first = [...$('grid').children].filter(c => !c.hidden).length; limit = Infinity; filter(); [...$('grid').children].filter(c => !c.hidden)[first]?.querySelector('a').focus(); };
  $('sort').onchange = filter; $('clear').onclick = () => { $('q').value = ''; $('fuel')?.children[0].click(); filter(); };
  if ($('fuel')) $('fuel').onclick = e => { const b = e.target.closest('button'); if (!b) return; fuel = b.dataset.f; press($('fuel'), b); filter(); };
  $('q').value = new URLSearchParams(location.search).get('q') ?? ''; filter();
}

// ---------- المسرح ----------
const NAMES = { l: 'من الجنب', ql: 'من الزاوية', f: 'من قدام', q: 'من الزاوية', s: 'من الجنب', b: 'من ورا', bl: 'من ورا' };
let cur, color = 0, at = 0, want;
// الصورة الصغيرة بتظهر فورًا والكبيرة بتاخد مكانها لما تجهز، وبعدها بنجهّز الزاويتين اللي جنبها بس
const load = (v, near) => {
  want = v; const still = $('still'), im = new Image(); im.src = big(v); if (im.complete) { still.src = im.src; return; }
  still.src = small(v); im.decode().then(() => { if (want !== v) return; still.src = im.src; near.forEach(n => { new Image().src = small(n); }); }, () => {});
};
const angle = i => {
  const v = Object.entries(cur.colors[color].views), n = v.length; at = (i + n) % n; load(v[at][1], n > 1 ? [v[(at + 1) % n][1], v[(at + n - 1) % n][1]] : []);
  $('tools').hidden = n < 2; $('angle').textContent = `${NAMES[v[at][0]]}، ${at + 1} من ${n}`;
};
const paint = i => { color = i; const k = cur.colors[i]; press($('colors'), $('colors').children[i]); $('cname').textContent = k.n; document.querySelector('.stage').style.setProperty('--tint', `color-mix(in oklab, ${k.paint} 24%, var(--base,#dfe8f1))`); angle(0); };
const show = id => {
  if (cur && !calm) $('still').animate([{ transform: 'translateX(-7%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
  cur = list.find(s => s.id === id) ?? list[0];
  $('ghost').textContent = cur.name; $('ghost').style.setProperty('--n', Math.max(cur.name.length, 6));
  $('kind').textContent = `${cur.brand} · ${FUEL[cur.fuel]}`; $('name').textContent = cur.ar; $('line').textContent = cur.line;
  $('specs').replaceChildren(...specsOf(cur).map(([t, v]) => el('div', {}, el('dt', { textContent: t }), el('dd', { innerHTML: v }))));
  $('plabel').textContent = priceWord(cur); $('price').innerHTML = egp(cur.price); $('note').textContent = cur.tag ?? ''; $('note').hidden = !cur.tag;
  $('colors').replaceChildren(...cur.colors.map((k, i) => { const b = el('button', { type: 'button', ariaLabel: k.n, title: k.n, onclick: () => paint(i) }); b.style.setProperty('--p', k.paint); return b; }));
  $('still').alt = `سكوتر ${cur.ar}`; if ($('more')) $('more').href = href(cur);
  if ($('rail')) { const btn = [...$('rail').children].find(b => b.dataset.id === cur.id); press($('rail'), btn); if (btn) $('rail').scrollTo({ left: btn.offsetLeft - ($('rail').clientWidth - btn.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); }
  paint(0); if ($('pm')) { if (cur.price) $('pm').value = cur.id; pay(true); }
};
if ($('still')) {
  let x0 = null; const v = $('still'); v.onpointerdown = e => { x0 = e.clientX; v.setPointerCapture(e.pointerId); };
  v.onpointermove = e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 55) { angle(at + (d > 0 ? 1 : -1)); x0 = e.clientX; } }; v.onpointerup = v.onpointercancel = () => { x0 = null; };
  $('prev').onclick = () => angle(at - 1); $('next').onclick = () => angle(at + 1);
  $('ask').onclick = () => send(`السلام عليكم، عايز أعاين ${[cur.ar, motor(cur)].filter(Boolean).join(' ')} لون ${cur.colors[color].n}.\nموجود؟ وسعره كام النهارده؟${link(cur)}`);
}
if ($('rail')) $('rail').onclick = e => { const id = e.target.closest('button')?.dataset.id; if (id) { history.replaceState(null, '', `#${id}`); show(id); } };

// ---------- المقارنة ----------
const opts = all => ['petrol', 'electric'].map(f => el('optgroup', { label: FUEL[f] }, ...all.filter(s => s.fuel === f).map(s => el('option', { value: s.id, textContent: s.ar })))).filter(g => g.children.length);
for (const i of ['a', 'b', 'pm']) $(i)?.append(...opts(i === 'pm' ? list.filter(s => s.price) : list));
if ($('table')) {
  // [العنوان، النص، الرقم للمقارنة، الأفضل: 1 الأكبر، -1 الأقل، 0 مفيش]
  const rows = [['السعر', s => s.price && `${num(s.price)} جنيه`, s => s.price, -1], ['بيشتغل بـ', s => FUEL[s.fuel], null, 0], ['الموتور', motor, null, 0], ['القوة', s => s.hp && `${s.hp} حصان`, s => s.hp, 1, 'petrol'], ['السرعة القصوى', s => s.speed && `${s.speed} كم/س`, s => s.speed, 1], ['المدى بالشحنة', rangeOf, s => s.range?.[1], 1, 'electric'], ['تانك البنزين', s => s.tank && `${s.tank} لتر`, s => s.tank, 1, 'petrol'], ['الوزن', s => s.kg && `${s.kg} كيلو`, s => s.kg, -1], ['ارتفاع الكرسي', s => s.seat && `${s.seat} مم`, null, 0]];
  const compare = () => {
    const [a, b] = ['a', 'b'].map(i => list.find(s => s.id === $(i).value)); for (const [i, s] of [['ia', a], ['ib', b]]) { $(i).src = small(pic(s.id, true)); $(i).alt = s.ar; }
    $('table').innerHTML = `<thead><tr><th scope="col">${a.ar}</th><th></th><th scope="col">${b.ar}</th></tr></thead><tbody>${rows.filter(r => !r[4] || [a, b].some(s => s.fuel === r[4])).map(([t, text, n, w, only]) => { const cell = (x, y) => `<td${w && n(x) && n(y) && (n(x) - n(y)) * w > 0 ? ' class="win"><span class="sr">الأفضل: </span>' : '>'}${only && x.fuel !== only ? 'مش بينطبق' : text(x) || ASK}</td>`; return `<tr>${cell(a, b)}<th scope="row">${t}</th>${cell(b, a)}</tr>`; }).join('')}</tbody>`;
  };
  $('b').selectedIndex = Math.min(2, list.length - 1); $('a').onchange = $('b').onchange = compare; compare();
}

// ---------- القسط ----------
const I = S.installment; let months = I?.months[Math.min(3, I.months.length - 1)];
function pay(reset) {
  const s = list.find(x => x.id === $('pm').value), d = $('down');
  d.min = Math.ceil(s.price * I.minDown / 500) * 500; d.max = Math.floor(s.price * 0.8 / 500) * 500; if (reset) d.value = Math.round(s.price * 0.35 / 500) * 500;
  const down = +d.value, r = monthly(s.price, down, months, I.yearly); $('dout').textContent = `${num(down)} جنيه`; $('mout').innerHTML = egp(r.month);
  $('bill').innerHTML = [['سعر السكوتر', s.price], ['المتبقي بعد المقدم', r.left], ['الإجمالي بعد التقسيط', r.total]].map(([t, v]) => `<dt>${t}</dt><dd>${num(v)} جنيه</dd>`).join('');
  $('askpay').onclick = () => send(`السلام عليكم، عايز أقسّط ${s.ar}.\nالمقدم ${num(down)} جنيه على ${months} شهر، والموقع حسبها ${num(r.month)} جنيه في الشهر.\nإيه الورق المطلوب؟${link(s)}`);
}
if ($('pay')) {
  $('paylead').textContent = `الحسبة على فايدة ثابتة ${num(I.yearly * 100)}% في السنة${S.demo ? '، ودي نسبة مثال وكل معرض بيحط نظامه' : ''}. الرقم النهائي بيتأكد في المعرض.`;
  $('months').append(...I.months.map(m => el('button', { type: 'button', textContent: m, onclick: e => { months = m; press($('months'), e.target); pay(); } }))); press($('months'), $('months').children[I.months.indexOf(months)]);
  $('pm').onchange = () => pay(true); $('down').oninput = () => pay();
}

if ($('still')) {
  show(own ?? location.hash.slice(1));
  if (!own) addEventListener('hashchange', () => list.some(s => s.id === location.hash.slice(1)) && show(location.hash.slice(1)));
}
// المحتوى بيكمل بعد التحميل، فبننزل للقسم اللي في اللينك (#list أو #compare) بعد ما الطول يثبت
const jump = () => { const t = location.hash && $(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'instant' }); };
jump(); if (document.readyState !== 'complete') addEventListener('load', jump, { once: true });
