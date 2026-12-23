// ملف المعرض: ده الملف الوحيد اللي بيتغيّر من معرض لمعرض. بعد أي تعديل شغّل: node build.mjs
window.SHOP = {
  demo: true, // شيلها (أو false) لما تحط بيانات معرض حقيقي
  url: 'https://amrahmed2850-ship-it.github.io/scooter-showroom/', // عنوان الموقع، وغيّره لما تربط دومين
  name: 'ركن السكوتر',
  city: 'المنصورة',
  whatsapp: '', // دولي بأرقام بس: 201xxxxxxxxx
  phones: [], // ['01xxxxxxxxx']
  address: 'اكتب هنا عنوان المعرض وأقرب علامة مميزة',
  map: '', // لينك جوجل ماب
  email: '',
  commerce: '', // رقم السجل التجاري (القانون بيطلبه)
  tax: '', // رقم التسجيل الضريبي (القانون بيطلبه)
  warranty: '', // مدة الضمان زي ما المعرض بيديها، مثال: 'سنتين أو 20,000 كيلو.' راجعها على شهادة الوكيل
  hours: 'كل يوم من 11 الصبح لـ 11 بالليل',
  social: { tiktok: '', facebook: '', instagram: '' },
  // ترتيب العرض. اللي مش عندك احذفه، والسعر والحالة لو سيبتهم بياخد السعر الاسترشادي
  stock: [
    { id: 'jet14' }, { id: 'keet' }, { id: 'vespa' }, { id: 'tank' }, { id: 'zontes' }, { id: 'maximus' }, { id: 'st' }, { id: 'lancer' },
    { id: 'husky' }, { id: 'g2' }, { id: 'xroad' }, { id: 'x5pro' }, { id: 'e368' }, { id: 'nixon' }, { id: 'vieste' }, { id: 'sr' },
    { id: 'kit' }, { id: 'caffenero' }, { id: 'orbit' }, { id: 'avia' }, { id: 'orbit3' }, { id: 'fiddle2' }, { id: 'fiddle3' }, { id: 'voltway' },
    { id: 'fiddle4' }, { id: 'reo' }, { id: 'jet4' }, { id: 'voltlite' }, { id: 'jetx' }, { id: 'zlmax' }, { id: 'cruisym300' }, { id: 'shamo' },
    { id: 'cruisym400' }, { id: 'minib' }, { id: 'star' }, { id: 'adx300' }, { id: 'monster' }, { id: 'joymax' }, { id: 'triguard' }, { id: 'versilia' },
    { id: 'triguardx' }, { id: 'zafferano' }, { id: 'triomax' }, { id: 'xdv' }, { id: 'g1' }, { id: 'sc200' }, { id: 'g1side' }, { id: 'dtx' },
    { id: 'xciting' }, { id: 'g2s' }, { id: 'ak550' }, { id: 'g2side' }, { id: 'r8' }, { id: 'g4' }, { id: 'marinoc' }, { id: 'g4side' },
    { id: 'marinos' }, { id: 'v5' }, { id: 'hxmax' }, { id: 'v6' }, { id: 'ntorq' }, { id: 'm5pro' }, { id: 'letbe' }, { id: 'm5mini' },
    { id: 'defender' }, { id: 'e10' }, { id: 'now50' }, { id: 'pro4' }, { id: 'x3lite' }, { id: 'k368' }, { id: 'x3' }, { id: 'g368' },
    { id: 'xpro2' }, { id: 'e350' }, { id: 'x4lite' }, { id: 'd350' }, { id: 'x4' }, { id: 'dayun' }, { id: 'x4pro' }, { id: 'pcx' },
    { id: 'x4pro2' }, { id: 'adv' }, { id: 'x4ultra' }, { id: 'sh' }, { id: 'x5' }, { id: 'nmax' }, { id: 'xmax' }, { id: 'x6ess' },
    { id: 'sprint' }, { id: 'x6lite' }, { id: 'gts' }, { id: 'x6' }, { id: 'liberty' }, { id: 'x6pro' }, { id: 'x6max' }, { id: 'kt4b' },
    { id: 's2' }, { id: 'ht03' }, { id: 'reddydy' }, { id: 'e25' },
    // مثال: { id: 'st', price: 82500, tag: 'آخر 2 قطع' }
  ],
  // آراء عملاء حقيقيين بس وبموافقتهم. مثال: { name: 'أحمد', bike: 'st', text: 'كلام العميل زي ما كتبه', stars: 5 }
  // فاضية + demo = بيظهر شكل المكان، فاضية من غير demo = الجزء بيختفي
  reviews: [],
  // نظام التقسيط: yearly = نسبة الفايدة السنوية الثابتة. امسح السطر لو مفيش تقسيط
  installment: { yearly: 0.25, months: [6, 12, 18, 24, 36], minDown: 0.2 },
};
