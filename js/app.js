import { stockOf, monthly } from './data.js';
const $ = id => document.getElementById(id), S = window.SHOP, list = stockOf(S), num = n => n.toLocaleString('ar-EG'), egp = n => `${num(n)} <small>جنيه</small>`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, ASK = 'اسأل المعرض';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const press = (box, on) => [...box.children].forEach(b => b.setAttribute('aria-pressed', b === on));
let cur, color = 0, stage = null;

// ---------- واتساب ----------
const send = text => { if (S.whatsapp) return open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); $('msg').textContent = text; $('dlg').showModal(); };
const link = s => S.demo ? '' : `\n${location.origin}${location.pathname}#${s.id}`;

// ---------- المسرح ----------
const show = (id, c = 0) => {
  cur = list.find(s => s.id === id) ?? list[0]; color = c;
  $('ghost').textContent = cur.name; $('ghost').style.setProperty('--n', Math.max(cur.name.length, 6));
  $('kind').textContent = `${cur.brand} · ${cur.kind}`; $('name').textContent = cur.ar; $('line').textContent = cur.line;
  $('specs').replaceChildren(...[['الموتور', cur.cc, 'سي سي'], ['القوة', cur.hp, 'حصان'], ['الوزن', cur.kg, 'كيلو'], ['البنزين', cur.tank, 'لتر']].filter(r => r[1]).map(([t, v, u]) => el('div', {}, el('dt', { textContent: t }), el('dd', { innerHTML: `${num(v)} <small>${u}</small>` }))));
  $('plabel').textContent = cur.own ? 'سعر المعرض' : 'سعر استرشادي'; $('price').innerHTML = egp(cur.price); $('note').hidden = !cur.note; $('note').textContent = cur.note ?? '';
  $('colors').replaceChildren(...cur.colors.map((k, i) => { const b = el('button', { type: 'button', ariaLabel: k.n, title: k.n, onclick: () => paint(i) }); b.style.setProperty('--p', k.paint); return b; }));
  const btn = [...$('rail').children].find(b => b.dataset.id === cur.id); press($('rail'), btn); $('rail').scrollTo({ left: btn.offsetLeft - ($('rail').clientWidth - btn.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  $('c').setAttribute('aria-label', `موديل ثلاثي الأبعاد: ${cur.ar}`); $('still').src = `img/${cur.id}.webp`; $('still').alt = cur.ar;
  stage?.load(cur.id, cur.colors[c]); paint(c);
  $('pm').value = cur.id; pay(true);
};
const paint = i => { color = i; const k = cur.colors[i]; press($('colors'), $('colors').children[i]); $('cname').textContent = k.n; document.documentElement.style.setProperty('--tint', `color-mix(in oklab, ${k.paint} 34%, #e9e7e1)`); stage?.paint(k); };

$('rail').append(...list.map(s => { const b = el('button', { type: 'button', onclick: () => { history.replaceState(null, '', `#${s.id}`); show(s.id); } }, el('img', { src: `img/${s.id}.webp`, alt: '', width: 112, height: 84 }), s.ar); b.dataset.id = s.id; return b; }));
$('ask').onclick = () => send(`السلام عليكم، عايز أعاين ${cur.ar} ${cur.cc} سي سي لون ${cur.colors[color].n}.\nموجود؟ وسعره كام النهارده؟${link(cur)}`);

// ---------- المقارنة ----------
const opts = () => list.map(s => el('option', { value: s.id, textContent: s.ar }));
for (const i of ['a', 'b', 'pm']) $(i).append(...opts());
const compare = () => {
  const [a, b] = ['a', 'b'].map(i => list.find(s => s.id === $(i).value)); for (const [i, s] of [['ia', a], ['ib', b]]) { $(i).src = `img/${s.id}-side.webp`; $(i).alt = `${s.ar} من الجنب`; }
  // [العنوان، القيمة، الوحدة، الأفضل: 1 الأكبر، -1 الأقل، 0 مفيش]
  const rows = [['السعر', 'price', 'جنيه', -1], ['الموتور', 'cc', 'سي سي', 0], ['القوة', 'hp', 'حصان', 1], ['الوزن', 'kg', 'كيلو', -1], ['ارتفاع الكرسي', 'seat', 'مم', 0], ['تانك البنزين', 'tank', 'لتر', 1]];
  $('table').innerHTML = `<thead><tr><th scope="col">${a.ar}</th><th></th><th scope="col">${b.ar}</th></tr></thead><tbody>${rows.map(([t, k, u, w]) => { const cell = (x, y) => `<td${w && x[k] && y[k] && (x[k] - y[k]) * w > 0 ? ' class="win"' : ''}>${x[k] ? `${num(x[k])} ${u}` : ASK}</td>`; return `<tr>${cell(a, b)}<th scope="row">${t}</th>${cell(b, a)}</tr>`; }).join('')}</tbody>`;
};
$('b').selectedIndex = Math.min(2, list.length - 1); $('a').onchange = $('b').onchange = compare; compare();

// ---------- القسط ----------
const I = S.installment; let months = I?.months[Math.min(3, I.months.length - 1)];
const pay = reset => {
  if (!I) return; const s = list.find(x => x.id === $('pm').value), d = $('down');
  d.min = Math.ceil(s.price * I.minDown / 500) * 500; d.max = Math.floor(s.price * 0.8 / 500) * 500; if (reset) d.value = Math.round(s.price * 0.35 / 500) * 500;
  const down = +d.value, r = monthly(s.price, down, months, I.yearly); $('dout').textContent = `${num(down)} جنيه`; $('mout').innerHTML = egp(r.month);
  $('bill').innerHTML = [['سعر السكوتر', s.price], ['المتبقي بعد المقدم', r.left], ['الإجمالي بعد التقسيط', r.total]].map(([t, v]) => `<dt>${t}</dt><dd>${num(v)} جنيه</dd>`).join('');
  $('askpay').onclick = () => send(`السلام عليكم، عايز أقسّط ${s.ar}.\nالمقدم ${num(down)} جنيه على ${num(months)} شهر، والموقع حسبها ${num(r.month)} جنيه في الشهر.\nإيه الورق المطلوب؟${link(s)}`);
};
if (I) {
  $('paylead').textContent = `الحسبة على فايدة ثابتة ${num(I.yearly * 100)}٪ في السنة${S.demo ? '، ودي نسبة مثال وكل معرض بيحط نظامه' : ''}. الرقم النهائي بيتأكد في المعرض.`;
  $('months').append(...I.months.map(m => el('button', { type: 'button', textContent: num(m), onclick: e => { months = m; press($('months'), e.target); pay(); } }))); press($('months'), $('months').children[I.months.indexOf(months)]);
  $('pm').onchange = () => pay(true); $('down').oninput = () => pay();
} else { $('pay').hidden = true; $('navPay').hidden = true; }

// ---------- المعرض ----------
document.title = `${S.name} · ${S.city}`; $('logo').textContent = S.name; $('vname').textContent = `${S.name}، ${S.city}`; $('addr').textContent = S.address; $('hours').textContent = S.hours;
const out = (t, href) => el('a', { className: 'out', textContent: t, href, ...(href.startsWith('http') && { target: '_blank', rel: 'noopener' }) });
$('links').append(...S.phones.map(p => out(`اتصل ${p}`, `tel:${p}`)), ...(S.map ? [out('المكان على الخريطة', S.map)] : []), ...Object.entries({ tiktok: 'تيك توك', facebook: 'فيسبوك', instagram: 'إنستجرام' }).filter(([k]) => S.social[k]).map(([k, t]) => out(t, S.social[k])), el('button', { className: 'cta', textContent: 'كلّمنا على واتساب', onclick: () => send(`السلام عليكم، شفت موقع ${S.name} وعايز أستفسر.`) }));

// ---------- 3D ----------
const views = document.querySelectorAll('[data-v]');
const boot = () => show(location.hash.slice(1));
addEventListener('hashchange', () => list.some(s => s.id === location.hash.slice(1)) && show(location.hash.slice(1)));
boot();
import('./viewer.js').then(v => {
  stage = v.viewer($('c'), { calm, touched: () => { $('hint').style.opacity = 0; press(views[0].parentElement, null); $('lights').setAttribute('aria-pressed', stage.lit); } });
  stage.load(cur.id, cur.colors[color]);
  views.forEach(b => b.onclick = () => { const lit = stage.lit; press(b.parentElement, b); $('lights').setAttribute('aria-pressed', lit); stage.look(b.dataset.v); });
  $('lights').onclick = e => e.target.setAttribute('aria-pressed', stage.toggle());
}).catch(err => { console.warn('3D مش شغال، بنعرض الصور', err); $('c').hidden = $('hint').hidden = true; $('still').hidden = false; document.querySelector('.tools').hidden = true; });
