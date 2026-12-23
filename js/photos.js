// الصور الحقيقية: لكل لون الزوايا المتاحة بترتيب اللف. side = صورة المقارنة. المصادر في photos/SOURCES.md
export const PHOTOS = {
  st: [
    { n: 'أبيض', paint: '#f1f2f3', views: { q: 'st-w-q', f: 'st-w-f', ql: 'st-w-ql', b: 'st-w-b' } },
    { n: 'رمادي', paint: '#7d8085', views: { ql: 'st-g-ql' } },
  ],
  vespa: [
    { n: 'مينت', paint: '#7fc4ab', side: 'vespa-m-s', views: { q: 'vespa-m-q', f: 'vespa-m-f', ql: 'vespa-m-ql', l: 'vespa-m-l', s: 'vespa-m-s' } },
    { n: 'أخضر', paint: '#5d7030', views: { s: 'vespa-g-s' } },
    { n: 'أبيض', paint: '#e9e9e7', views: { s: 'vespa-w-s' } },
  ],
  vieste: [{ n: 'أبيض', paint: '#f1f2f3', side: 'vieste-w-s', views: { q: 'vieste-w-q', s: 'vieste-w-s' } }, { n: 'أسود', paint: '#23252a', views: { q: 'vieste-k-q' } }],
  zontes: [{ n: 'بيج', paint: '#b9a48e', side: 'zontes-s', views: { q: 'zontes-q', ql: 'zontes-ql', s: 'zontes-s' } }, { n: 'رمادي', paint: '#4b4d50', views: { ql: 'zontes-k-ql' } }],
  jet14: [{ n: 'أبيض', paint: '#f1f2f3', side: 'jet14-w-s', views: { q: 'jet14-w-q', f: 'jet14-w-f', ql: 'jet14-w-ql', l: 'jet14-w-l', bl: 'jet14-w-bl', b: 'jet14-w-b', s: 'jet14-w-s' } }, { n: 'بني', paint: '#4a3a3a', views: { ql: 'jet14-br-ql' } }],
  sr: [{ n: 'أبيض', paint: '#f1f2f3', views: { ql: 'sr-w-ql' } }, { n: 'رمادي', paint: '#55585c', views: { ql: 'sr-g-ql' } }],
  kit: [{ n: 'برتقالي', paint: '#ee6a1f', views: { q: 'kit-o-q' } }, { n: 'أبيض', paint: '#eef0f1', views: { s: 'kit-w-s' } }],
  caffenero: [{ n: 'أبيض', paint: '#eef0f1', views: { s: 'caffenero-w-s', f: 'caffenero-w-f' } }, { n: 'برتقالي', paint: '#ee5a22', views: { s: 'caffenero-o-s' } }],
  orbit: [{ n: 'أبيض', paint: '#f1f2f3', views: { ql: 'orbit-w-ql' } }, { n: 'أحمر', paint: '#b5161f', views: { ql: 'orbit-r-ql' } }, { n: 'أسود', paint: '#23252a', views: { ql: 'orbit-k-ql' } }, { n: 'رمادي', paint: '#55585c', views: { ql: 'orbit-g-ql' } }],
  xroad: [{ n: 'أخضر', paint: '#4f6a4c', views: { q: 'xroad-g-q' } }, { n: 'أحمر', paint: '#b5161f', views: { f: 'xroad-r-f' } }, { n: 'أسود', paint: '#23252a', views: { q: 'xroad-k-q' } }],
  keet: [{ n: 'أسود', paint: '#33353a', side: 'keet-k-l', views: { q: 'keet-k-q', ql: 'keet-k-ql', l: 'keet-k-l' } }],
  tank: [{ n: 'أزرق', paint: '#7d9fc0', views: { s: 'tank-b-s' } }, { n: 'أبيض', paint: '#e6e8ea', views: { ql: 'tank-w-ql' } }],
  lancer: [{ n: 'أزرق', paint: '#2448b8', views: { ql: 'lancer-b-ql' } }],
  avia: [{ n: 'أبيض', paint: '#ecebe4', views: { q: 'avia-w-q' } }],
};
/** أول صورة للموديل، أو صورة الجنب للمقارنة */
export const pic = (id, side) => { const c = PHOTOS[id][0]; return side && c.side || Object.values(c.views)[0]; };
