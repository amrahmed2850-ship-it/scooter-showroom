// ملف المعرض: ده الملف الوحيد اللي بيتغيّر من معرض لمعرض. الشرح في README.md
window.SHOP = {
  demo: true, // شيلها (أو false) لما تحط بيانات معرض حقيقي
  photos: true, // true = صور حقيقية من js/photos.js، false = المجسم المرسوم
  name: 'ركن السكوتر',
  city: 'المنصورة',
  tagline: 'لِف السكوتر بإيدك قبل ما تنزل المعرض',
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
    // مثال: { id: 'st', price: 82500, note: 'آخر 2 قطع' }
  ],
  // نظام التقسيط: yearly = نسبة الفايدة السنوية الثابتة. امسح السطر لو مفيش تقسيط
  installment: { yearly: 0.25, months: [6, 12, 18, 24, 36], minDown: 0.2 },
};
