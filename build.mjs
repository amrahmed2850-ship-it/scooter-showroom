// node build.mjs → بيولّد كل صفحات الموقع من shop.js وjs/data.js. متعدّلش ملفات الـHTML بإيدك.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { stockOf, num, motor, rangeOf, specsOf, searchText, FUEL, CHECKED, priceWord, NOPRICE, byPrice } from './js/data.js'; import { PHOTOS, pic } from './js/photos.js'; import { content, ELECTRIC_LICENSE } from './content.mjs';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const BLUR = JSON.parse(readFileSync('tools/blur.json', 'utf8'));
const w = {}; vm.runInNewContext(readFileSync('shop.js', 'utf8'), { window: w }); const S = w.SHOP, list = stockOf(S);
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), abs = p => new URL(p, S.url).href;
const path = s => `scooters/${s.slug}/`, tint = s => `color-mix(in oklab,${PHOTOS[s.id][0].paint} 24%,var(--base,#dfe8f1))`, full = s => `${s.ar}${/كهرباء/.test(s.ar) || s.fuel === 'petrol' ? '' : ' كهرباء'}${s.ar.includes(s.cc) || !motor(s) ? '' : ` ${motor(s)}`}`;
const cheap = f => list.filter(s => s.fuel === f).sort(byPrice()), of = f => list.filter(s => s.fuel === f);
const kinds = ['electric', 'petrol'].filter(f => of(f).length);
const egp = n => n ? `${num(n)} <small>جنيه</small>` : NOPRICE, sub = s => [FUEL[s.fuel], motor(s)].filter(Boolean).join(' · ');

// ---------- أجزاء مشتركة ----------
const icon = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, CHAT = icon('M7.9 20A9 9 0 1 0 4 16.1L2 22Z');
// النسخة المموّهة بتملا مكان الصورة لحد ما تحمّل، وبعدها بتتشال. ولو التحميل وقع بيتعاد مرة
const thumb = (s, root, alt, w, h) => `<img src="${root}photos/t/${pic(s.id)}.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" style="background:url(data:image/webp;base64,${BLUR[pic(s.id)]}) center/contain no-repeat" onload="this.removeAttribute('style')" onerror="this.onerror=null;setTimeout(()=>this.src=this.src,1500)">`;
const FONTS = 'https://fonts.googleapis.com/css2?family=Changa:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap'; // بيتحمّل من غير ما يعطّل ظهور الصفحة
const page = ({ dir, title, desc, img, ld, body, id = '', extra = '' }) => {
  const root = '../'.repeat(dir.split('/').length - 1), url = abs(dir), html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="${S.demo ? 'noindex' : 'index,follow,max-image-preview:large'}">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_EG"><meta property="og:site_name" content="${esc(S.name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${abs(`photos/og/${img}.jpg`)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='11' fill='none' stroke='%2314161a' stroke-width='7'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="${FONTS}"></noscript>
<link rel="stylesheet" href="${root}style.css">${S.theme ? `\n<link rel="stylesheet" href="${root}${S.theme}">` : ''}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>
</head>
<body data-root="${root}"${id && ` data-id="${id}"`}${extra}>
<a class="skip" href="#main">عدّي للمحتوى</a>
${S.notice ? `<p class="notice">${esc(S.notice)}</p>\n` : ''}<header><a class="logo" href="${root || './'}">${S.logo ? `<img src="${root}${S.logo}" alt="" width="52" height="52">` : ''}${esc(S.name)}</a>
<form class="find" id="find" role="search" action="${root || './'}#list"><label class="sr" for="q">ابحث باسم السكوتر</label><input id="q" name="q" type="search" placeholder="ابحث بالاسم: فيسبا، جيت، كهرباء" autocomplete="off"><button>بحث</button><div class="hits" id="hits" hidden></div></form>
<nav aria-label="أقسام الموقع">${kinds.map(f => `<a href="${root}${f}/"${dir === `${f}/` ? ' aria-current="page"' : ''}>${FUEL[f]}</a>`).join('')}<a class="wide" href="${root}#compare">قارن</a><a href="#visit">زورنا</a></nav></header>
<main id="main">
${body(root)}
</main>
<footer id="visit"><div class="foot">
<div class="shop"><h2>${esc(S.name)}</h2>${S.slogan ? `<p class="slogan">${esc(S.slogan)}</p>` : ''}${(S.branches ?? [`${S.city}، ${S.address}`]).map(b => `<p>${esc(b)}</p>`).join('')}<p>${esc(S.hours)}</p><button class="cta" id="hello">${CHAT}كلّمنا على واتساب</button>${contact && `<div class="links">${contact}</div>`}</div>
${kinds.map(f => `<nav class="${f}" aria-label="سكوترات ${FUEL[f]}"><h3><a href="${root}${f}/">سكوتر ${FUEL[f]}</a></h3>${of(f).slice(0, 8).map(s => `<a href="${root}${path(s)}">${s.ar}</a>`).join('')}${of(f).length > 8 ? `<a class="all" href="${root}${f}/">كل الـ${of(f).length} موديل</a>` : ''}</nav>`).join('\n')}
<nav aria-label="معلومات ومساعدة"><h3>معلومات تهمك</h3>${help.map(([d, t]) => `<a href="${root}${d}"${dir === d ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</div><p class="fine legal">${legal}</p><p class="fine">الأسعار استرشادية وآخر مراجعة ليها ${CHECKED}. الصور للعرض التجريبي وحقوقها لأصحابها، واللون والتفاصيل ممكن تختلف عن الموجود في المعرض. أسماء الماركات ملك أصحابها.</p></footer>
<dialog id="dlg"><h2>رسالة الواتساب</h2><p>ده موقع تجريبي. لما تحط رقم المعرض، الزرار هيفتح واتساب بالرسالة دي جاهزة:</p><blockquote id="msg"></blockquote><form method="dialog"><button class="cta">تمام</button></form></dialog>
<script src="${root}shop.js"></script><script type="module" src="${root}js/app.js"></script>
</body></html>
`;
  mkdirSync(dir || '.', { recursive: true }); writeFileSync(`${dir}index.html`, html);
};
const out = (t, href) => `<a class="out" href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
const contact = `${S.phones.map(p => out(`اتصل <bdi>${p}</bdi>`, `tel:${p}`)).join('')}${S.map ? out('المكان على الخريطة', S.map) : ''}${Object.entries({ tiktok: 'تيك توك', facebook: 'فيسبوك', instagram: 'إنستجرام' }).filter(([k]) => S.social[k]).map(([k, t]) => out(t, S.social[k])).join('')}`;
const card = (s, root) => `<li class="card" data-fuel="${s.fuel}" data-price="${s.price ?? ''}" data-s="${esc(searchText(s))}"><a href="${root}${path(s)}"><span class="shot" style="--p:${PHOTOS[s.id][0].paint}">${thumb(s, root, `سكوتر ${full(s)}`, 560, 400)}</span><strong>${s.ar}</strong><span class="sub">${sub(s)}</span><span class="cost${s.price ? '' : ' ask'}">${egp(s.price)}</span></a></li>`;
const grid = (items, root, fuels) => `<div class="bar">${fuels ? `<div class="seg" id="fuel" role="group" aria-label="نوع السكوتر"><button data-f="" aria-pressed="true">الكل</button><button data-f="electric" aria-pressed="false">كهرباء</button><button data-f="petrol" aria-pressed="false">بنزين</button></div>` : ''}<label for="sort">الترتيب</label><select id="sort">${fuels === false ? '' : '<option value="">ترتيب المعرض</option>'}<option value="1">من الأقل سعرًا</option><option value="-1">من الأغلى سعرًا</option></select><p id="count" role="status">${items.length} سكوتر</p></div>
<ul class="grid" id="grid">${items.map(s => card(s, root)).join('\n')}</ul>
<button class="cta" id="rest" hidden>اعرض الباقي</button>
<p class="none" id="none" hidden>مفيش سكوتر بالاسم ده. <button id="clear">اعرض الكل</button></p>`;
const stage = (s, root, home) => `<section class="stage${home ? ' home' : ''}" style="--tint:${tint(s)}" aria-label="عرض السكوتر">
<div class="view"><p class="ghost" id="ghost" dir="ltr" aria-hidden="true" style="--n:${Math.max(s.name.length, 6)}">${s.name}</p><img id="still" src="${root}photos/t/${pic(s.id)}.webp" alt="${esc(`سكوتر ${full(s)}`)}" width="1400" height="1000" fetchpriority="high" draggable="false"></div>
<div class="info">${home ? `<h1 class="site">سكوترات كهرباء وبنزين في ${esc(S.city)}</h1>` : ''}<p class="kind" id="kind">${s.brand} · ${FUEL[s.fuel]}</p>${home ? '<p class="name" id="name">' : '<h1 class="name" id="name">'}${s.ar}${home ? '</p>' : '</h1>'}<p class="line" id="line">${s.line}</p>
<dl class="specs" id="specs">${specsOf(s).map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl><fieldset class="colors"><legend>اللون: <span id="cname"></span></legend><div id="colors"></div></fieldset></div>
<div class="buy"><div class="plate"><span id="plabel">${priceWord(s)}</span><strong id="price">${egp(s.price)}</strong></div><p class="note" id="note" hidden></p>${home ? `<a class="more" id="more" href="${root}${path(s)}">كل التفاصيل</a>` : ''}<button class="cta" id="ask">${CHAT}احجز معاينة على واتساب</button></div>
<div class="tools" id="tools" role="group" aria-label="زوايا العرض" hidden><button type="button" id="prev" aria-label="الزاوية اللي قبلها">${icon('m9 18 6-6-6-6')}</button><span id="angle" role="status"></span><button type="button" id="next" aria-label="الزاوية اللي بعدها">${icon('m15 18-6-6 6-6')}</button></div>${home ? `\n<div class="rail" id="rail" role="group" aria-label="اختار الموديل">${list.slice(0, 14).map(x => `<button type="button" data-id="${x.id}" aria-pressed="${x === s}">${thumb(x, root, '', 112, 80)}${x.ar}</button>`).join('')}</div>` : ''}
</section>`;
const pay = one => S.installment ? `<section class="wrap pay" id="pay"><div><h2>القسط كام في الشهر؟</h2><p class="lead" id="paylead"></p><div${one ? ' hidden' : ''}><label for="pm">الموديل</label><select id="pm"></select></div>
<label for="down">المقدم: <output id="dout" for="down"></output></label><input type="range" id="down" step="500"><fieldset><legend>المدة بالشهور</legend><div class="months" id="months"></div></fieldset></div>
<div class="bill" aria-live="polite"><span>القسط الشهري</span><strong id="mout"></strong><dl id="bill"></dl><button class="cta" id="askpay">${CHAT}ابعت الحسبة للمعرض</button></div></section>` : '';
const review = r => `<li><figure>${r.stars ? `<p class="stars" role="img" aria-label="${r.stars} من 5">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</p>` : ''}<blockquote>${esc(r.text)}</blockquote><figcaption><strong>${esc(r.name)}</strong>${r.bike ? `<span>اشترى ${list.find(s => s.id === r.bike)?.ar ?? esc(r.bike)}</span>` : ''}</figcaption></figure></li>`;
const slot = `<li class="slot"><figure><p class="stars" aria-hidden="true">☆☆☆☆☆</p><blockquote>هنا هيظهر رأي عميل اشترى من المعرض، بكلامه هو.</blockquote><figcaption><strong>اسم العميل</strong><span>السكوتر اللي اشتراه</span></figcaption></figure></li>`;
const reviews = S.reviews?.length || S.demo ? `<section class="wrap reviews" id="reviews"><h2>آراء عملاء المعرض</h2><p class="lead">${S.reviews?.length ? 'كلام ناس اشترت من المعرض، زي ما كتبوه.' : 'المكان جاهز، وهيتملي بآراء عملاء المعرض الحقيقيين.'}</p><ul>${S.reviews?.length ? S.reviews.map(review).join('') : slot.repeat(3)}</ul><button class="cta" id="say">اشتريت من عندنا؟ ابعت رأيك</button></section>` : '';
const faq = qs => `<section class="wrap faq"><h2>أسئلة بتتسأل كتير</h2>${qs.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>`;
const faqLd = qs => ({ '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbs = (...c) => ({ '@type': 'BreadcrumbList', itemListElement: [['الرئيسية', ''], ...c].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
const itemList = (name, items) => ({ '@type': 'ItemList', name, numberOfItems: items.length, itemListElement: items.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: full(s), url: abs(path(s)) })) });
// بيانات المعرض بتتكتب لجوجل لما يبقى معرض حقيقي بس
const dealer = S.demo ? [] : [{ '@type': 'MotorcycleDealer', '@id': abs('#dealer'), name: S.name, url: S.url, image: abs(`photos/og/${pic(list[0].id)}.jpg`), telephone: S.phones.map(p => `+2${p}`), address: { '@type': 'PostalAddress', streetAddress: S.address, addressLocality: S.city, addressCountry: 'EG' }, ...(S.map && { hasMap: S.map }), sameAs: Object.values(S.social).filter(Boolean) }];
const site = { '@type': 'WebSite', '@id': abs('#site'), name: S.name, url: S.url, inLanguage: 'ar-EG' };
const LICENSE = { petrol: 'أيوه. سكوتر البنزين بيترخّص في المرور كموتوسيكل ومحتاج رخصة قيادة.', electric: ELECTRIC_LICENSE };

// ---------- الرئيسية ----------
const [e0, p0] = [cheap('electric')[0], cheap('petrol')[0]], far = of('electric').filter(s => s.range).sort((a, b) => b.range[1] - a.range[1])[0], says = s => `${full(s)} بسعر ${s.own ? '' : 'استرشادي '}${num(s.price)} جنيه${s.py ? ` (قايمة ${s.py})` : ''}`;
const homeQs = [
  ...(e0 ? [['أرخص سكوتر كهرباء بكام؟', `أرخص سكوتر كهرباء عندنا ${says(e0)}، حسب مراجعة ${CHECKED}.`]] : []),
  ...(p0 ? [['أرخص سكوتر بنزين بكام؟', `أرخص سكوتر بنزين عندنا ${says(p0)}، حسب مراجعة ${CHECKED}.`]] : []),
  ...(far ? [['أبعد سكوتر كهرباء بيمشي كام كيلو بالشحنة؟', `${full(far)} بيمشي ${rangeOf(far)} بالشحنة الواحدة حسب بيانات البائع. المدى الفعلي بيقل مع السرعة العالية والوزن الزيادة.`]] : []),
  ...(e0 && p0 ? [['أشتري سكوتر كهرباء ولا بنزين؟', 'الكهرباء أنسب لو مشاويرك جوه المدينة وعندك مكان تشحن فيه كل يوم. البنزين أنسب لو بتسافر أو بتمشي مسافات طويلة، لأن التموين بياخد دقايق والشحن بياخد ساعات.']] : []),
  ['السكوتر محتاج رخصة؟', `سكوتر البنزين بيترخّص كموتوسيكل ومحتاج رخصة قيادة. وفي الكهرباء: ${LICENSE.electric}`],
];
const { faq: more, posts, policies } = content({ S, says, num, e0, p0, far, rangeOf });
const help = [['faq/', 'أسئلة بتتسأل كتير'], ['blog/', 'المدونة'], ...policies.map(p => [p.dir, p.nav])];
const legal = [['سجل تجاري', S.commerce], ['تسجيل ضريبي', S.tax], ['إيميل', S.email]].filter(([k, v]) => v || (S.demo && k !== 'إيميل')).map(([k, v]) => `${k}: ${v ? `<bdi>${esc(v)}</bdi>` : 'هيتكتب هنا'}`).concat('جهاز حماية المستهلك: <a href="tel:19588"><bdi>19588</bdi></a>').join(' · ');
page({ dir: '', title: `سكوترات للبيع في ${S.city} كهرباء وبنزين | ${S.name}`, desc: `${list.length} سكوتر كهرباء وبنزين بالصور والأسعار والمواصفات في ${S.city}. ابحث بالاسم، رتّب بالسعر، قارن واحسب القسط.`, img: pic(list[0].id),
  ld: [site, ...dealer, itemList(`سكوترات للبيع في ${S.city}`, list)],
  body: root => `${stage(list[0], root, true)}
<section class="wrap shelf" id="list"><h2>كل السكوترات</h2>${grid(list, root, e0 && p0 ? true : null)}</section>
<section class="wrap" id="compare"><h2>حطهم جنب بعض</h2><p class="lead">اختار موديلين وشوف الفرق في السعر والمواصفات.</p>
<div class="panel"><div class="duo"><div><label for="a">الأول</label><select id="a"></select><img id="ia" alt="" width="560" height="400" loading="lazy"></div><div><label for="b">التاني</label><select id="b"></select><img id="ib" alt="" width="560" height="400" loading="lazy"></div></div><table id="table"></table></div></section>
${list.some(s => s.price) ? pay() : ''}
${reviews}` });

// ---------- كهرباء / بنزين ----------
for (const f of ['electric', 'petrol']) {
  rmSync(f, { recursive: true, force: true }); const items = cheap(f); if (!items.length) continue; const [lo, hi] = [items[0], items.findLast(s => s.price) ?? items[0]], t = FUEL[f];
  const intro = f === 'electric' ? `${items.length} سكوتر كهرباء من ${num(lo.price)} لـ${num(hi.price)} جنيه. الأرخص ${lo.ar}، والأبعد في الشحنة ${far.ar}: ${rangeOf(far)}.` : `${items.length} سكوتر بنزين من ${num(lo.price)} لـ${num(hi.price)} جنيه. الأرخص ${lo.ar}، والأقوى ${[...items].sort((a, b) => (b.hp ?? 0) - (a.hp ?? 0))[0].ar}.`;
  page({ dir: `${f}/`, title: `سكوتر ${t} للبيع في ${S.city}: الأسعار والمواصفات | ${S.name}`, desc: `${intro} صور ومواصفات كاملة وحساب القسط.`, img: pic(lo.id), extra: ' class="plain"',
    ld: [site, crumbs([`سكوتر ${t}`, `${f}/`]), itemList(`سكوتر ${t} في ${S.city}`, items)],
    body: root => `<section class="wrap shelf" id="list"><nav class="crumbs" aria-label="مسار الصفحة"><a href="${root}">الرئيسية</a> / <span>سكوتر ${t}</span></nav><h1>سكوتر ${t} في ${esc(S.city)}</h1><p class="lead">${intro}</p>${grid(items, root, false)}
<table class="rows panel"><caption>أسعار ومواصفات سكوتر ${t}، ${CHECKED}</caption><thead><tr><th scope="col">الموديل</th><th scope="col">السعر</th><th scope="col">الموتور</th><th scope="col">${f === 'electric' ? 'المدى' : 'القوة'}</th></tr></thead><tbody>${items.map(s => `<tr><th scope="row"><a href="${root}${path(s)}">${s.ar}</a></th><td>${s.price ? `${num(s.price)} جنيه` : NOPRICE}</td><td>${motor(s) || 'اسأل المعرض'}</td><td>${(f === 'electric' ? rangeOf(s) : s.hp && `${s.hp} حصان`) || 'اسأل المعرض'}</td></tr>`).join('')}</tbody></table></section>` });
}

// ---------- صفحة كل سكوتر ----------
rmSync('scooters', { recursive: true, force: true });
for (const s of list) {
  const name = full(s), t = FUEL[s.fuel], word = s.own ? '' : 'الاسترشادي ';
  const rows = [['الماركة', s.brand], ['الموديل', s.name], ['بيشتغل بـ', t], ['الموتور', motor(s)], ['القوة', s.hp && `${s.hp} حصان`], ['السرعة القصوى', s.speed && `${s.speed} كم/س`], ['المدى بالشحنة', rangeOf(s)], ['وقت الشحن', s.charge], ['استهلاك البنزين', s.use && `${s.use} لتر لكل 100 كم`], ['تانك البنزين', s.tank && `${s.tank} لتر`], ['الوزن', s.kg && `${s.kg} كيلو`], ['ارتفاع الكرسي', s.seat && `${s.seat} مم`], ['أقصى حمولة', s.load && `${s.load} كيلو`], ...s.more, ['الألوان في الصور', PHOTOS[s.id].map(c => c.n).join('، ')]].filter(r => r[1]);
  const qs = [[`سعر ${name} كام؟`, s.price ? `سعر ${name} ${word}${num(s.price)} جنيه${s.own ? '' : ` حسب ${s.py ? `قايمة أسعار ${s.py}` : `مراجعة ${CHECKED}`}، والسعر النهائي بيتأكد في المعرض`}.` : `ملقيناش سعر مصري معلن ومؤكد لـ${name} لحد ${CHECKED}. ابعت للمعرض على واتساب وهيقولك السعر والمتاح.`],
    ...(s.range ? [[`${s.ar} بيمشي كام كيلو بالشحنة؟`, `${rangeOf(s)} بالشحنة الواحدة حسب بيانات البائع، وبيقل مع السرعة العالية والوزن الزيادة.`]] : []), ...(s.charge ? [[`شحن ${s.ar} بياخد قد إيه؟`, `من ${s.charge} للشحنة الكاملة.`]] : []),
    ...(s.use ? [[`${s.ar} بيصرف بنزين قد إيه؟`, `حوالي ${s.use} لتر لكل 100 كيلو، يعني التانك (${s.tank} لتر) يكفي نظريًا حوالي ${num(Math.round(s.tank / s.use * 100 / 10) * 10)} كيلو.`]] : []),
    ...(s.speed ? [[`سرعة ${s.ar} كام؟`, `السرعة القصوى المعلنة لحد ${s.speed} كم/س.`]] : []), [`${s.ar} محتاج رخصة؟`, LICENSE[s.fuel]]];
  const far2 = x => s.price && x.price ? Math.abs(x.price - s.price) : 1e7 + (x.kind !== s.kind) * 1e6 + Math.abs((x.cc ?? x.watt ?? 0) - (s.cc ?? s.watt ?? 0));
  const near = list.filter(x => x !== s).sort((a, b) => (a.fuel !== s.fuel) - (b.fuel !== s.fuel) || far2(a) - far2(b)).slice(0, 4);
  const facts = [s.hp && `${s.hp} حصان`, s.speed && `سرعة ${s.speed} كم/س`, s.range && `مدى ${rangeOf(s)}`, s.tank && `تانك ${s.tank} لتر`].filter(Boolean).slice(0, 3);
  page({ dir: path(s), id: s.id, title: `سعر ومواصفات سكوتر ${name} | ${S.name}`, desc: `سكوتر ${name} ${s.fuel === 'petrol' ? 'بنزين ' : ''}${s.price ? `بسعر ${s.own ? '' : 'استرشادي '}${num(s.price)} جنيه ` : ''}في ${S.city}. ${facts.length ? `${facts.join('، ')}. ` : ''}${s.price ? 'صور ومواصفات وحساب القسط.' : 'شوف الصور والمواصفات واسأل المعرض عن السعر والمتاح.'}`, img: pic(s.id),
    ld: [site, crumbs([`سكوتر ${t}`, `${s.fuel}/`], [name, path(s)]), { '@type': 'Product', '@id': abs(`${path(s)}#product`), name: `سكوتر ${name}`, alternateName: `${s.brand} ${s.name}`, description: s.about, category: `سكوتر ${t}`, brand: { '@type': 'Brand', name: s.brand }, image: PHOTOS[s.id].flatMap(c => Object.values(c.views)).map(v => abs(`photos/og/${v}.jpg`)), url: abs(path(s)),
      additionalProperty: rows.slice(3).map(([name, value]) => ({ '@type': 'PropertyValue', name, value: String(value) })),
      ...(s.own && !S.demo && { offers: { '@type': 'Offer', price: s.price, priceCurrency: 'EGP', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', url: abs(path(s)), seller: { '@id': abs('#dealer') } } }) }, faqLd(qs)],
    body: root => `${stage(s, root)}
<section class="wrap about"><nav class="crumbs" aria-label="مسار الصفحة"><a href="${root}">الرئيسية</a> / <a href="${root}${s.fuel}/">سكوتر ${t}</a> / <span>${s.ar}</span></nav><h2>${name}: الخلاصة</h2><p class="lead">${s.about}</p>
<div class="duo why panel"><div><h3>يعجبك فيه</h3><ul>${s.good.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h3>خد بالك</h3><ul>${s.note.map(x => `<li>${x}</li>`).join('')}</ul></div></div></section>
<section class="wrap"><h2>كل المواصفات</h2><table class="full panel"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table></section>
${s.price ? pay(true) : ''}
${faq(qs)}
<section class="wrap shelf"><h2>قريب منه</h2><ul class="grid">${near.map(x => card(x, root)).join('\n')}</ul></section>` });
}

// ---------- الأسئلة والمدونة والسياسات ----------
const day = d => new Date(d).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const trail = (root, ...c) => `<nav class="crumbs" aria-label="مسار الصفحة"><a href="${root}">الرئيسية</a>${c.map(([t, d]) => ` / ${d ? `<a href="${root}${d}">${t}</a>` : `<span>${t}</span>`}`).join('')}</nav>`;
const parts = (ps, root) => ps.map(([h, t]) => `<h2>${h}</h2>${t}`).join('\n').replaceAll('{root}', root), info = { img: pic(list[0].id), extra: ' class="plain"' };
const groups = [['قبل ما تختار', homeQs.slice(0, -1)], ...more.map(([h, qs]) => [h, h === 'الترخيص' ? [homeQs.at(-1), ...qs] : qs])];
page({ ...info, dir: 'faq/', title: `أسئلة بتتسأل كتير عن السكوترات في ${S.city} | ${S.name}`, desc: 'إجابات قصيرة عن أسعار السكوترات والتقسيط والترخيص والضمان والاسترجاع، والفرق بين الكهرباء والبنزين قبل ما تشتري.', ld: [site, crumbs(['أسئلة بتتسأل كتير', 'faq/']), faqLd(groups.flatMap(g => g[1]))],
  body: root => `<section class="wrap shelf doc">${trail(root, ['أسئلة بتتسأل كتير'])}<h1>أسئلة بتتسأل كتير</h1>${groups.map(([h, qs]) => `<h2>${h}</h2>${qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}`).join('\n')}</section>` });
rmSync('blog', { recursive: true, force: true });
page({ ...info, dir: 'blog/', title: `مدونة السكوترات: نصايح قبل الشراء وبعده | ${S.name}`, desc: 'مقالات قصيرة تساعدك تختار سكوتر كهرباء أو بنزين، وتفهم الترخيص، وتراجع السكوتر قبل ما تستلمه من المعرض.', ld: [site, crumbs(['المدونة', 'blog/']), { '@type': 'Blog', name: `مدونة ${S.name}`, url: abs('blog/') }],
  body: root => `<section class="wrap shelf doc">${trail(root, ['المدونة'])}<h1>المدونة</h1><p class="lead">نصايح قصيرة قبل ما تشتري وبعد ما تستلم.</p><ul class="posts">${posts.map(p => `<li><h2><a href="${p.slug}/">${p.title}</a></h2><p>${p.desc}</p><time datetime="${p.date}">${day(p.date)}</time></li>`).join('')}</ul></section>` });
for (const p of posts) page({ ...info, dir: `blog/${p.slug}/`, title: `${p.title} | ${S.name}`, desc: p.desc, ld: [site, crumbs(['المدونة', 'blog/'], [p.title, `blog/${p.slug}/`]), { '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, inLanguage: 'ar-EG', url: abs(`blog/${p.slug}/`), image: abs(`photos/og/${info.img}.jpg`), author: { '@type': 'Organization', name: S.name, url: S.url } }],
  body: root => `<article class="wrap shelf doc">${trail(root, ['المدونة', 'blog/'], [p.title])}<h1>${p.title}</h1><time datetime="${p.date}">${day(p.date)}</time><p class="lead">${p.lead}</p>${parts(p.parts, root)}</article>` });
for (const p of policies) page({ ...info, dir: p.dir, title: `${p.title} | ${S.name}`, desc: p.desc, ld: [site, crumbs([p.title, p.dir])],
  body: root => `<article class="wrap shelf doc">${trail(root, [p.title])}<h1>${p.title}</h1>${S.demo ? '<p class="draft">نسخة للعرض. صاحب المعرض لازم يراجعها ويوافق عليها قبل ما الموقع يتفتح للزباين.</p>' : ''}<p class="lead">${p.lead}</p>${parts(p.parts, root)}</article>` });

// ---------- ملفات محركات البحث والذكاء الاصطناعي ----------
const urls = ['', ...['electric', 'petrol'].filter(f => of(f).length).map(f => `${f}/`), ...list.map(path), ...help.map(h => h[0]), ...posts.map(p => `blog/${p.slug}/`)], today = new Date().toISOString().slice(0, 10);
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${abs(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`);
writeFileSync('llms.txt', `# ${S.name}\n\n> سكوترات كهرباء وبنزين في ${S.city}، مصر. الأسعار بالجنيه المصري${list.every(s => s.own) ? '' : ' واسترشادية'}، آخر مراجعة ${CHECKED}.${S.demo ? ' الموقع نسخة تجريبية.' : ''}\n\n${['electric', 'petrol'].filter(f => of(f).length).map(f => `## سكوتر ${FUEL[f]}\n\n${cheap(f).map(s => `- [${full(s)} (${s.brand} ${s.name})](${abs(path(s))}): ${s.price ? `${num(s.price)} جنيه${s.py ? ` (${s.py})` : ''}` : 'السعر من المعرض'}. ${s.about}`).join('\n')}`).join('\n\n')}\n\n## معلومات ومساعدة\n\n${[...help.map(([d, t]) => [d, t]), ...posts.map(p => [`blog/${p.slug}/`, p.title])].map(([d, t]) => `- [${t}](${abs(d)})`).join('\n')}\n`);
console.log(`✓ ${urls.length} صفحة`);
