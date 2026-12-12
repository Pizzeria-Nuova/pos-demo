# STATE — Pizzeria POS template (قالب أبيض)

آخر حالة للقالب. أي تعديل = رفع الكاش + تحديث الملف ده وDECISIONS.md.

| البند | القيمة |
|---|---|
| البيلد | `voice-v2026-12-12-b38.165` (مزامنة مع المحل: ثبات الواجهة عند الفتح، وضع الصالة sala، كاشير PRO، فحوصات قبل النشر) |
| الكاش | `sw.js` = `bp-pos-v382` · `sw-order.js` = `bp-order-v118` |

## هوية الفرع
- كل بيانات الفرع في `config/tenant.js` و`config/brand/` (فاضيين/محايدين في القالب). `config/tenant.sample.js` نموذج فارغ.
- مفيش أسرار ولا مفاتيح خاصة في القالب. مفتاح VAPID العام يتحط في `push.vapidPublicKey` بالفرع.

## ملاحظات النقل (b38.92 → b38.164)
- اتنقلت كل الطبقات والـhooks ومفاتيح التراجع (`bp_*`) زي ما هي من المحل.
- اتشال أي أثر لاسم المحل: رابط og:image في `rate.html`، رقم مشروع Supabase في `sql/sala_06_push.sql` (بقى `<PROJECT_REF>`) وفي أدوات الاختبار، ومفتاحين اسم صنف في خريطة الصور.
- ملفات خاصة بالمحل **ما اتنقلتش**: `config/brand/voice/` (تسجيلات أصناف) و`config/brand/foto-tv.json` و`img/rate-card2.jpg`. الأصوات العامة للأرقام في `sounds/it/` اتنقلت.
- ملفات `sql/sala_*.sql` و`supabase/functions/*` قوالب: بتتنفّذ على قاعدة الفرع بموافقة صريحة.

- **b38.164+:** مفتاح VAPID العام اتضاف في `config/tenant.js`. الخاص والسر في `bp_hooks` على قاعدة القالب (مش في الـrepo). `cust-notify` بيقرأ من `bp_hooks`.
