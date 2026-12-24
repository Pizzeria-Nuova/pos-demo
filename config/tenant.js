/* config/tenant.js — فرع تجريبي محايد (Pizzeria Nuova). بيانات وهمية. مفتاح anon العام فقط. */
(function () {
  var PACK = {
    setupDone: true,             // true = index.html ما يفتحش معالج الإعداد أول مرة
    rev: 3,
    enforce: ['ops.tables', 'features', 'backend.supabaseUrl', 'backend.supabaseAnonKey'],   // مثال: نفس عدد الطاولات والميزات في الكاشير وصفحة الطلب
    restaurant: {
      name: "Pizzeria Nuova",   // اسم النشاط (العنوان، الشعار، الرسائل)
      shortName: "Pizzeria Nuova",
      logoUrl: "config/brand/logo.png",   // مثال: "config/brand/logo.png" (180×180)
      faviconUrl: "config/brand/favicon.png",   // مثال: "config/brand/favicon.png" (64×64)
      walletLogoUrl: "wallet-logo.png",   // شعار كارتا الولاء وصفحة التسجيل
      phoneExample: "Es. 333 000 0000",   // placeholder خانة التليفون، مثال: "Es. 333 123 4567"
      phone: "",
      address: "",                // العنوان على الفاتورة
      whatsapp: "",               // رقم واتساب على الإيصال
      vatNumber: "",              // P.IVA على الإيصال
      hours: "",                  // المواعيد على الإيصال، مثال: "18:00 - 23:00 · chiuso lunedì"
      siteUrl: "https://pizzeria-nuova.github.io/pos-demo/",   // رابط الموقع العام (فيه order.html)، بينتهي بـ/
      originAddress: "",          // نقطة انطلاق التوصيل (Google Maps)
      homeQuery: "",
      reviewUrl: "",              // رابط تقييم Google؛ فاضي = الزرار مش بيظهر
      city: "",
      province: "",               // اختصار المحافظة، مثال: "MI"
      postalCode: "",
      addressSuffix: "",          // بيتضاف لعناوين التوصيل، مثال: "Città PR, Italia"
      lat: 0,
      lng: 0
    },
    locale: { currency: "€", language: "it", timezone: "Europe/Rome", carLang: "it" },   // timezone فاضي = توقيت الجهاز
    backend: { supabaseUrl: "https://akccnbccdiznrbxbhpqe.supabase.co", supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFrY2NuYmNjZGl6bnJieGJocHFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMjYzOTksImV4cCI6MjExMTkwMjM5OX0.38c0PhKlNNqF4QRYQEAiEVqTnfRPtEWU_G9UiDlQWZ4" },
    ops: {
      tables: 10,
      ovenPerSlot: 12,
      slotMinutes: 15,
      deliveryFee: 0,
      reservationDurationMin: 60,
      reservationDaysAhead: 14,
      menuAddonPrice: 3,
      splitSurcharge: 1,
      prepMinutes: 20,
      localDeliveryFee: 0,        // الكاشير: رسوم التوصيل جوه البلد تحت localFreeFrom (0 = مقفول)
      defaultOrderType: '',   // b38.7: طلب جديد من غير نوع: 'auto'/'' = Asporto (وConsegna لو فيه عنوان) · 'Asporto' · 'Tavolo' · 'Consegna' · 'none' = سيبه
      defaultPayment: '',  // b38.7: طلب جديد من غير دفع: 'Contanti'/'' = Contanti · 'Carta' · 'Satispay' (= Carta/POS) · 'none' = سيبه
      printOnSave: false,  // b38.8: طباعة الإيصال لوحدها بعد حفظ طلب جديد
      voucherPrefix: 'PR', // بادئة كود القسيمة (PR-XXXXXX)
      localFreeFrom: 0,
      streets: []                 // "Via Roma, Città"
    },
    ui: { themeColor: "", colors: { primary: "", primaryDark: "" } },
    loyalty: {
      programName: "",
      eurPerSlice: 5,             // عرض بس؛ القاعدة (promo_settings) هي المصدر
      slicesPerGift: 5,
      onDelivery: false,          // لازم يطابق قاعدة السيرفر
      welcomeItem: "",            // فاضي = مفيش هدية ترحيب في register.html
      welcomeMinOrder: 10
    },
    engage: { phrases: true, facts: true, quiz: true },
    // b38.8: كلمات مخصصة للتعرّف الصوتي (بتتعدّل من الإعدادات): [{phrase: 'spek bri', kind: 'product', value: 'Speck Brie'}]
    voice: { custom: [] },
    push: { vapidPublicKey: "BJqgWUfavYvnq22_G1jn1FYAgWghglCr-D0za_W_BkwXXF4zp_fE4l57V2NbNtxKqQUG8BZMfZ6Z-ksSaQbhAe8" },   // مفتاح عام فقط (الخاص في bp_hooks على قاعدة الفرع)
    features: {
      onlineOrdering: true, tableQR: true, tableReservation: true, splitPizza: true,
      menuAddon: true, loyaltyCard: true, googleWallet: true, promotions: true,
      voiceExtraction: true, multiStopRouting: true, kitchenDisplay: true,
      voiceAnnouncements: true, dayCash: true, purchases: true, translation: true,
      callDrafts: true
    }
  };
  window.TEMPLATE_TENANT = {
    push: { vapidPublicKey: '' }, // demo: إشعارات الكاشير مقفولة بقصد
    // index.html: البلاد القريبة ورسومها، وأسماء البلاد في العناوين (فاضي = القاعدة مقفولة)
    // outerTownsRe: مصدر RegExp بأسماء البلاد، مثال: "paese1|paese2|altro\\s*paese"
    geo: { outerTownsRe: "", outerMinFee: 0, knownCities: [], addrTownsRe: "" },
    // قاموس الشوارع للتعرّف الصوتي: [{ official: "Via Roma", aliases: ["roma"] }]
    streetDb: []
  };
  if (window.TemplateConfig && window.TemplateConfig.seed) window.TemplateConfig.seed(PACK);
})();
