# DECISIONS — Pizzeria POS template

- **T1 (b38.164):** القالب اتزامن مع المحل بـpatch على `src/` من b38.92 لـ b38.164، مع الحفاظ على كل الطبقات. الكاش بيتعد مستقل عن المحل (v381/v117).
- **T2:** كل ما يخص هوية المحل خارج القالب: تسجيلات الأصناف، صور التلفزيون، كارت التقييم، رابط og:image.
- **T3:** `config/tenant.js` في القالب بدون مفتاح VAPID؛ بيتحط لكل فرع.
- **T4:** وظيفة `cust-notify` في القالب بتقرأ سر الـwebhook ومفاتيح VAPID من `bp_hooks` (بدل أسرار البيئة): مفيش أسرار تتحط يدويًا في Dashboard.
- **T5 (b38.172):** دفعة نقل 1 من المحل (b38.166→172): صور افتراضية للمنتجات العامة، تحديث تلقائي عند الرجوع للتطبيق، فتح سريع من الكاش، الإيصال. دمج ثلاثي من b38.165، من غير أي ملف خاص بالمحل. الكاش مستقل: v383/v119.
- **T6 (b38.176):** دفعة نقل 2 (b38.173→176): طلب الأونلاين: فحص نسخة المنيو كل 30ث، فحص الأسعار قبل الإرسال، «Menu» محسوب من السيرفر، تليفون إجباري، سلة محفوظة، حارس تكرار. ملفات sql/online_* اتنسخت فقط ومش متنفذة على أي قاعدة (تتعرض للموافقة). الكاش v384/v120.
- **T7 (b38.183):** دفعة نقل 3 (b38.177→183): شاشة الأجهزة المتصلة، منشئ تقرير الإكسل (اسم النشاط من config مش ثابت)، دفتر الموظفين، شاشة رجوع الجيرو ومراجعة الكاش، صلاحيات المطبخ والسواق. sql/staff_* منسوخة بس وغير منفذة. الكاش v385/v121.
- **T8 (b38.190):** دفعة نقل 4 (b38.184→190): شاشات السواق، سلف ورواتب مع الرصيد، وضع «لوحدي» ومشاركة تسجيل مكالمة (share_target)، تحسينات الإيصال/المنيو، إصلاحات الصوت. قواعد الصوت الجديدة بشرط need عشان ما تلمسش منيو ما فيهوش الصنف. الكاش v386/v122.
- **T9 (b38.199):** دفعة نقل 5 (b38.191→199): مكالمات من غير طلب، مسودات المكالمات (مقفولة: features.callDrafts=false في القالب ونوفا، ومفيش جداول ولا دوال لها في قاعدة نوفا)، شاشة 🚗، ركن العائمات، لوحة الطلب على التابلت، مسار خرايط. الكاش v387/v123. config/tenant.js rev=2 عشان features تتفرض على الأجهزة.
- **T10 (b38.208):** دفعة نقل 6 (b38.200→208): مسار خرايط واحد، رابط التتبع في SMS «في الطريق»، حساب الجيرو، كل جهاز إشعارات يعرف صاحبه (349)، شاشة 🚗 للسواق + لغة افتراضية من config (locale.carLang)، صوت إيطالي لجهاز المحل، مراجعة الشنطة، «مين شغال» (352). اسم الفرع في SMS من bpBrandName، prepMinutes من config. شاشة 👥 والإشعارات محتاجة أعمدة push_subscriptions ودالة shift-notify على قاعدة نوفا (مستنية موافقة). الكاش v388/v124. القالب بقى على b38.208.
- **T11 (b38.208):** قوالب قاعدة البيانات للورديات: sql/shift_01_push_columns.sql (4 أعمدة) وsupabase/functions/shift-notify (بيقرأ VAPID بتاع نوفا من bp_hooks). مفيش تنفيذ على أي قاعدة بدون موافقة.
- **T12 (b38.208):** اتنفّذ على قاعدة نوفا (15/12، بموافقة المستخدم): migrations online_price_guard_01 وonline_menu_addon_01 وonline_order_safety_01 وstaff_devices_01 وstaff_ledger_01 وshift_01_push_columns، ونشر دالة shift-notify (verify_jwt=true، VAPID من bp_hooks). مسودات المكالمات لسه مقفولة (مفيش call_drafts ولا call-draft ولا بوكت call-recordings). الرجوع: DROP للجداول/الدوال الجديدة (الأعمدة: sql/shift_01_push_columns.sql فيه سطر الرجوع).

## Pulizia «Lodi Vecchio» (v389/v125)
شلنا كل ذكر ظاهر لبلد بونا من الديمو: كلمات الفلترة في تعرف العنوان بالصوت (116، 244، 260)، قاموس عربي للمدينة (059…22)، مثال النص الإرشادي (059…23)، تعليقات (111، 121، 000-html)، وجملة «Gorgonzola… Lodi e Milano» في track.html و285. بقيت أسماء داخلية (`resolveLodiVecchioStreets`, `LODI_VECCHIO_STREETS_DB`, `DEFAULT_LODI_VECCHIO_STREETS`) كما هي عمدًا لتوافق الكود: ما بتظهر لأي مستخدم، وإعادة تسميتها بتلمس ~15 موضع بدون فايدة وظيفية.

## b38.226 · نقل ميزات المحل b38.209→226
مسودات المكالمات المستقلة، قاعدة «o la coca»، ميكروفون ⚡/⏱️، جرس الأوردر الأونلاين، 📦 نسخة الجهاز، ملخص اليوم، بلاطة الإصدار، تنظيف CSS. مصدر `call-draft` وSQL السجل موجودين كملفات فقط: مسودات المكالمات لسه مقفولة على قاعدة الديمو.

## b38.227 · نقل من المحل
ملاحظات التحضير (tagliata / ben cotta / poco X) من غير Senza ولا + (`bpIsPrepNote`)، ورقم اليومية على كارت الأوردر (`bpDayNoHtml`). من غير SQL.

## b38.228 · نقل من المحل
موديلات Gemini اللي بترفض thinking «minimal» ما بقتش تتشطب. من غير SQL.

## b38.230 · نقل من المحل
«سجّل اليومية بس» لما المبلغ صفر (من غير حركة درج). b38.229 (مسودات المكالمات) مقفولة في الديمو. مفيش SQL.

## b38.234 · نقل من المحل b38.229 وb38.231→234
- «حلّل تاني» لمسودة المكالمة + اسم العميل من السجل (الموديول لسه مقفول بـ`features.callDrafts=false`)، مصدر `call-draft` v11 (مش منشور).
- إجازة الحساب وشاشتها، وكارت الأدوار في الإعدادات.
- `sql/staff_off_01.sql` لازم يتنفّذ على قاعدة الديمو **قبل الدمج** (بموافقة)، وإلا حفظ صلاحيات الدخول بيفشل. الرجوع: Revert ثم السطر المكتوب في الملف.

## مزامنة b38.411 (22/12/2026)
- نقل b38.235→411 بدمج ثلاثي. ميزات call-draft (🎧، المسودات، Piano learning) مقفولة بـ`features.callDrafts=false`.
- `shift-notify` و`cust-notify` بنسخة القالب (الأسرار من `bp_hooks`).

## 22/12/2026 · دوال Edge على نوفا
- `security-notify` بتقرا السر ومفاتيح VAPID من `bp_hooks` (مش من أسرار الدالة).
- دوال نوفا المنشورة الأقدم متظبطة للقالب ومختلفة عن ملفات الريبو: ما تتنشرش فوقها نسخة الريبو من غير مقارنة ودمج.

## 22/12/2026 · مسودات المكالمات
- اتفتحت في فرع نوفا بطلب المستخدم (`config/tenant.js`: callDrafts=true، rev=3). القالب لسه مقفول.

## b38.414a (2026-12-22) · خريطة التتبع
منقول من المحل b38.412→414 (كود بس، بدون بيانات أو مفاتيح): قص المسار وإعادة حسابه في اتجاه الحركة، حركة بدون رجوع لورا، ودبوس عنوان متحقَّق منه.

## b38.415a (2026-12-22)
تحذير العنوان البعيد (`maps.warnKm`=4) ونقل b38.165 (سلاسة السجل، المايك ثابت، عدّ الكاسة) اللي كان ناقص من الديمو.

## b38.417a (2026-12-22)
بحث جوجل (يحتاج دالة geocode وسرها على المشروع، وإلا Mapbox) + تحذير واحد بحد 4 كم.

## b38.418a (2026-12-22)
- Google Maps خيار تالت (زي المحل b38.418). المفتاح في shop_settings مش في الريبو. sql/gmaps_01.sql على قاعدة الديمو لسه ما اتنفّذش.

## b38.419a (2026-12-22)
- الخريطة تتبع بنفس التكبير، تقف وأنت لامسها وترجع بعد 1.5 ث.

## b38.420a (2026-12-22)
- «شارع + رقم» من غير بلد: بيتضاف بلد المطعم. geocode وسر GOOGLE_GEOCODING_KEY وgmaps_01 على قاعدة الديمو.

## b38.421a (2026-12-22)
l ora sulle schede compresse: gialla, rossa se in ritardo (solo CSS).
- Mappa cliente: 3 pulsanti (Google/Mapbox/Gratis) con quella attiva e conferma di salvataggio; pulsanti della mappa autisti in arabo egiziano.

## b38.422a (2026-12-22)
nel messaggio WhatsApp compare «Già pagato» quando l ordine è segnato pagato.

## b38.423a (2026-12-22)
tasto ⛔ «Non disturbare»: nessun suono, voce o vibrazione finché è acceso (unisce la vecchia modalità silenziosa).

## b38.424a (2026-12-22)
navigazione: un'unica destinazione (punto credibile o via + paese), punti sospetti scartati, distanza sulla scheda; Non disturbare con durate e orari.

## b38.425a (2026-12-22)
tasto «Aggiungi fino a 2 €» accanto al resto.

## b38.426a (2026-12-22)
tasto «fino a 2 €» con qualsiasi pagamento; punto lontano ricontrollato su OpenStreetMap.

## b38.427a (2026-12-22)
«🥤 ▸ cambia» del menu con foto delle bibite; tolto il tasto in basso.

## b38.428a (2026-12-22)
«Intendevi…?» (serve la funzione geocode aggiornata); «Non disturbare» in alto a destra.

## b38.429a (2026-12-22)
marker che cammina sulla strada del percorso, invio posizione immediato, mappa che gira + bussola (anche Google vettoriale), eta' dell'ultima posizione.

## b38.430a (2026-12-22)
lingua scritte/voce per ogni account, sezione «Le mie consegne» in Autisti anche per il gestore, app Android in android/.

## b38.431a (2026-12-22)
Ordini su telefono: due righe + pannello Filtri; pulsante unico e 🎧 spostabili (posizione per account).

## b38.432a (2026-12-22)
مصمّم الوصل + طباعة مباشرة من التطبيق (LAN/بلوتوث/USB) + 60 خط · إعدادات بقايمة أيقونات · الأزرار تفتكر مكانها وتتطوي على الحرف · 🎧 ما يختفيش.

## b38.433a (2026-12-22)
سلة جديدة على الموبايل: صف واحد فوق، أصناف كبيرة بالصور، رصيف للحفظ والطباعة، اختيارات سريعة، شاشة للزبون.

## b38.434a (2026-12-22)
لوحة الزبون الجديدة + السلة على التابلت + نقطة عدم الإزعاج + حركة.

## b38.435a (2026-12-22)
الشاشة الجديدة للبيتسايولو والكباب والفريتي (400-bpbanco): مواعيد، بالينات، قبل/بعد الفرن، تأكيد الحساسية، صوت.

## b38.436a (2026-12-22)
شاشة المواعيد والفرن الجديدة (401-bporari).

## b38.437a (2026-12-22)
عجين النهاردة وتشيك الصبح والليل (402-bpcheck) + إصلاح خانات رد جيميناي.

## b38.438a (2026-12-22)
مؤقت الفرن بالمنبه العالي (403-bpfornotimer).

## b38.439a (2026-12-22)
الأوردر الذكي الجديد بالأسئلة، ميكروفون في كل خانة كتابة، والشاشات الجديدة بتفتح على طول.

## b38.440a (2026-12-22)
إصلاح: الأوردر الذكي كان بيفتح ويقفل لوحده.

## b38.441a (2026-12-22)
صفحة Nuovo الجديدة: صنف في الإيد، البيتزا بتتعمل قدامك، metà metà وsenza/extra من غير نوافذ.
