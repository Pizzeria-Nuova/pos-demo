# STATE — Pizzeria POS template (قالب أبيض)

آخر حالة للقالب. أي تعديل = رفع الكاش + تحديث الملف ده وDECISIONS.md.

| البند | القيمة |
|---|---|
| البيلد | `voice-v2026-12-22-b38.444a` (قراءة الصور أسرع لما جوجل يبقى زحمة، البيتزا من غير طماطم من غير أي أحمر، ومفيش حاجة بتغطي على حاجة في Nuovo؛ قالب طباعة «بخط الإيد»، وصور المكونات والإيد بجودة عالية؛ Nuovo: شغل أقل والشاشة ساكنة؛ صفحة Nuovo الجديدة: صنف في الإيد، البيتزا بتتعمل قدامك، metà metà وsenza/extra من غير نوافذ؛ إصلاح: الأوردر الذكي كان بيفتح ويقفل لوحده؛ الأوردر الذكي الجديد بالأسئلة، ميكروفون في كل خانة كتابة، والشاشات الجديدة بتفتح على طول؛ مؤقت الفرن بالمنبه العالي (403-bpfornotimer)؛ عجين النهاردة وتشيك الصبح والليل (402-bpcheck) + إصلاح خانات رد جيميناي؛ شاشة المواعيد والفرن الجديدة (401-bporari)؛ الشاشة الجديدة للبيتسايولو والكباب والفريتي (400-bpbanco): مواعيد، بالينات، قبل/بعد الفرن، تأكيد الحساسية، صوت؛ لوحة الزبون الجديدة + السلة على التابلت + نقطة عدم الإزعاج + حركة؛ سلة جديدة على الموبايل: صف واحد فوق، أصناف كبيرة بالصور، رصيف للحفظ والطباعة، اختيارات سريعة، شاشة للزبون؛ مصمّم الوصل + طباعة مباشرة من التطبيق (LAN/بلوتوث/USB) + 60 خط · إعدادات بقايمة أيقونات · الأزرار تفتكر مكانها وتتطوي على الحرف · 🎧 ما يختفيش؛ Ordini su telefono: due righe + pannello Filtri; pulsante unico e 🎧 spostabili (posizione per account)؛ lingua scritte/voce per ogni account, sezione «Le mie consegne» in Autisti anche per il gestore, app Android in android/؛ marker che cammina sulla strada del percorso, invio posizione immediato, mappa che gira + bussola (anche Google vettoriale), eta' dell'ultima posizione؛ «Intendevi…?» (serve la funzione geocode aggiornata); «Non disturbare» in alto a destra؛ «🥤 ▸ cambia» del menu con foto delle bibite; tolto il tasto in basso؛ tasto «fino a 2 €» con qualsiasi pagamento; punto lontano ricontrollato su OpenStreetMap؛ tasto «Aggiungi fino a 2 €» accanto al resto؛ navigazione: un'unica destinazione (punto credibile o via + paese), punti sospetti scartati, distanza sulla scheda; Non disturbare con durate e orari؛ tasto ⛔ «Non disturbare»: nessun suono, voce o vibrazione finché è acceso (unisce la vecchia modalità silenziosa)؛ nel messaggio WhatsApp compare «Già pagato» quando l ordine è segnato pagato؛ l ora sulle schede compresse: gialla, rossa se in ritardo (solo CSS)؛ خريطة جوجل كاختيار تالت؛ محتاجة sql/gmaps_01.sql على قاعدة الديمو؛ بحث جوجل (يحتاج دالة geocode وسرها على المشروع، وإلا Mapbox) + تحذير واحد بحد 4 كم؛ تحذير العنوان البعيد + تحسين b38.165 اللي كان ناقص؛ خريطة التتبع: مسار وحركة ودبوس العنوان زي المحل b38.414؛ منقول من المحل b38.235→411 من غير بيانات المحل · قبلها منقول من المحل b38.229 وb38.231→234 · قبلها b38.230: «سجّل اليومية بس» من غير سحب، منقول من المحل · قبلها b38.228 إصلاح قراءة صورة الأوردر بالـAI، منقول من المحل · قبلها b38.227 ملاحظات التحضير من غير Senza + رقم اليومية على كارت الأوردر، منقول من المحل · قبلها b38.226 منقول من المحل b38.209→226 · قبلها b38.208b القالب على b38.208 + تنظيف اسم البلدة) |
| الكاش | `sw.js` = `bp-pos-v427` · `sw-order.js` = `bp-order-v163` |

## هوية الفرع
- كل بيانات الفرع في `config/tenant.js` و`config/brand/` (فاضيين/محايدين في القالب). `config/tenant.sample.js` نموذج فارغ.
- مفيش أسرار ولا مفاتيح خاصة في القالب. مفتاح VAPID العام يتحط في `push.vapidPublicKey` بالفرع.

## ملاحظات النقل (b38.92 → b38.164)
- اتنقلت كل الطبقات والـhooks ومفاتيح التراجع (`bp_*`) زي ما هي من المحل.
- اتشال أي أثر لاسم المحل: رابط og:image في `rate.html`، رقم مشروع Supabase في `sql/sala_06_push.sql` (بقى `<PROJECT_REF>`) وفي أدوات الاختبار، ومفتاحين اسم صنف في خريطة الصور.
- ملفات خاصة بالمحل **ما اتنقلتش**: `config/brand/voice/` (تسجيلات أصناف) و`config/brand/foto-tv.json` و`img/rate-card2.jpg`. الأصوات العامة للأرقام في `sounds/it/` اتنقلت.
- ملفات `sql/sala_*.sql` و`supabase/functions/*` قوالب: بتتنفّذ على قاعدة الفرع بموافقة صريحة.

- **b38.164+:** مفتاح VAPID العام اتضاف في `config/tenant.js`. الخاص والسر في `bp_hooks` على قاعدة القالب (مش في الـrepo). `cust-notify` بيقرأ من `bp_hooks`.
- **T5:** دفعة نقل 1 من المحل (b38.166→172): صور افتراضية للمنتجات العامة، تحديث تلقائي عند الرجوع للتطبيق، فتح سريع من الكاش، الإيصال. دمج ثلاثي من b38.165، من غير أي ملف خاص بالمحل. الكاش مستقل: v383/v119.
- **T6:** دفعة نقل 2 (b38.173→176): طلب الأونلاين: فحص نسخة المنيو كل 30ث، فحص الأسعار قبل الإرسال، «Menu» محسوب من السيرفر، تليفون إجباري، سلة محفوظة، حارس تكرار. ملفات sql/online_* اتنسخت فقط ومش متنفذة على أي قاعدة (تتعرض للموافقة). الكاش v384/v120.
- **T7:** دفعة نقل 3 (b38.177→183): شاشة الأجهزة المتصلة، منشئ تقرير الإكسل (اسم النشاط من config مش ثابت)، دفتر الموظفين، شاشة رجوع الجيرو ومراجعة الكاش، صلاحيات المطبخ والسواق. sql/staff_* منسوخة بس وغير منفذة. الكاش v385/v121.
- **T8:** دفعة نقل 4 (b38.184→190): شاشات السواق، سلف ورواتب مع الرصيد، وضع «لوحدي» ومشاركة تسجيل مكالمة (share_target)، تحسينات الإيصال/المنيو، إصلاحات الصوت. قواعد الصوت الجديدة بشرط need عشان ما تلمسش منيو ما فيهوش الصنف. الكاش v386/v122.
- **T9:** دفعة نقل 5 (b38.191→199): مكالمات من غير طلب، مسودات المكالمات (مقفولة: features.callDrafts=false في القالب ونوفا، ومفيش جداول ولا دوال لها في قاعدة نوفا)، شاشة 🚗، ركن العائمات، لوحة الطلب على التابلت، مسار خرايط. الكاش v387/v123. config/tenant.js rev=2 عشان features تتفرض على الأجهزة.
- **T10:** دفعة نقل 6 (b38.200→208): مسار خرايط واحد، رابط التتبع في SMS «في الطريق»، حساب الجيرو، كل جهاز إشعارات يعرف صاحبه (349)، شاشة 🚗 للسواق + لغة افتراضية من config (locale.carLang)، صوت إيطالي لجهاز المحل، مراجعة الشنطة، «مين شغال» (352). اسم الفرع في SMS من bpBrandName، prepMinutes من config. شاشة 👥 والإشعارات محتاجة أعمدة push_subscriptions ودالة shift-notify على قاعدة نوفا (مستنية موافقة). الكاش v388/v124. القالب بقى على b38.208.
- **T11:** قوالب قاعدة البيانات للورديات: sql/shift_01_push_columns.sql (4 أعمدة) وsupabase/functions/shift-notify (بيقرأ VAPID بتاع نوفا من bp_hooks). مفيش تنفيذ على أي قاعدة بدون موافقة.
- **T12:** اتنفّذ على قاعدة نوفا (15/12، بموافقة المستخدم): migrations online_price_guard_01 وonline_menu_addon_01 وonline_order_safety_01 وstaff_devices_01 وstaff_ledger_01 وshift_01_push_columns، ونشر دالة shift-notify (verify_jwt=true، VAPID من bp_hooks). مسودات المكالمات لسه مقفولة (مفيش call_drafts ولا call-draft ولا بوكت call-recordings). الرجوع: DROP للجداول/الدوال الجديدة (الأعمدة: sql/shift_01_push_columns.sql فيه سطر الرجوع).

## مزامنة b38.411 (22/12/2026)
- دمج ثلاثي من b38.234. ما اتنقلش: صور وهوية المحل، `sql/schema_base.sql`، `extras_hide`، `stock_names`، توثيق المحل.
- مقفول: 🎧 ومسودات المكالمات وPiano learning (`features.callDrafts=false`)، توكن Mapbox فاضي.
- `sql/*.sql` الجديدة ملفات مصدر بس لحد ما تتنفّذ على قاعدة الفرع بموافقة. دوال Edge ما اتنشرتش.
- محتاج تجربة على موبايل حقيقي.
- اتنفّذ على قاعدة نوفا (22/12): دفعة 1 (`orders.bag_ok_at/dest_lat/dest_lng`، `set_order_dest`، `map_usage`، `driver_handovers`)، دفعة 2 (`get_order_tracking` + قفل `get_map_usage` على anon)، دفعة 3 (`create_online_order` و`get_online_menu` مدموجين على نسخة نوفا).
- اتنفّذ (22/12): دفعة 4 (roles_unassigned، vault_01-04، perms، past، devlimit، security) والمالك اتحدد، ونشر `vault-admin` و`security-notify`، ودفعة 5 (delivery_photo_log، marketing، complaints_04). مسودات المكالمات مقفولة. لسه ما اتجرّبش على موبايل.
