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
  hours: 'كل يوم من 11 الصبح لـ 11 بالليل',
  social: { tiktok: '', facebook: '', instagram: '' },
  // ترتيب العرض. اللي مش عندك احذفه، والسعر والحالة لو سيبتهم بياخد السعر الاسترشادي
  stock: [
    { id: 'st' }, { id: 'vespa' }, { id: 'vieste' }, { id: 'zontes' }, { id: 'jet14' },
    { id: 'sr' }, { id: 'kit' }, { id: 'caffenero' }, { id: 'orbit' }, { id: 'xroad' },
    { id: 'keet' }, { id: 'tank' }, { id: 'lancer' }, { id: 'avia' },
    // مثال: { id: 'st', price: 82500, tag: 'آخر 2 قطع' }
  ],
  // آراء عملاء حقيقيين بس وبموافقتهم. مثال: { name: 'أحمد', bike: 'st', text: 'كلام العميل زي ما كتبه', stars: 5 }
  // فاضية + demo = بيظهر شكل المكان، فاضية من غير demo = الجزء بيختفي
  reviews: [],
  // نظام التقسيط: yearly = نسبة الفايدة السنوية الثابتة. امسح السطر لو مفيش تقسيط
  installment: { yearly: 0.25, months: [6, 12, 18, 24, 36], minDown: 0.2 },
};
