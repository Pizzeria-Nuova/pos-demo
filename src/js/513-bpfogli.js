/* ===== b38.579 · الشاشات القديمة بشكل جديد: قبل/بعد الفرن، الأقسام، وظائف الصوت =====
   الحفظ في أماكنه القديمة: bp_postbake_v1 و bp_prebake_v1 (144/145)، doSaveCategory (059.07)، bpFeatSet (256). هنا الشكل بس. */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpFogli || !W.bpOrdSheet) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function id(x){ return D.getElementById(x); }
 function low(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0621-\u064a]+/g, ' ').trim(); }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function buzz(){ try{ navigator.vibrate && navigator.vibrate(8); }catch(e){} }
 function pic(n, em){ var h = ''; try{ h = W.bpPic ? bpPic(n) : ''; }catch(e){} return '<i class="ph">' + (h || em || E(String(n).charAt(0).toUpperCase())) + '</i>'; }
 function cap(s){ s = String(s).trim().replace(/\s+/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); }

 /* ---------- قبل / بعد الفرن ---------- */
 function box(t){ return t === 'pre' ? W.bpPreFo : W.bpPB; }
 function store(t, a){
  try{ localStorage.setItem(t === 'pre' ? 'bp_prebake_v1' : 'bp_postbake_v1', JSON.stringify(a)); }catch(e){}
  try{ renderCart(); }catch(e){} try{ t === 'pre' ? W.bpPreFoRefresh && bpPreFoRefresh() : W.bpPBRefresh && bpPBRefresh(); }catch(e){}
 }
 function known(){ var o = [], s = {}; function ad(n){ n = String(n || '').trim(); var k = low(n); if(k.length > 2 && !/^\d/.test(k) && !s[k]){ s[k] = 1; o.push(cap(n)); } }
  try{ (allMenu || []).forEach(function(p){ if(/pizz|calz/i.test(p.category || '')) parseIngredients(p.description || '').forEach(ad); }); }catch(e){} box('pre').list().concat(box('post').list(), box('pre').def, box('post').def).forEach(ad); return o.sort(function(a, b){ return String(a).localeCompare(String(b), 'it'); }); }
 function ovGrid(v){
  var q = low(v.q), me = box(v.t).list().map(low), ot = box(v.t === 'pre' ? 'post' : 'pre').list().map(low), k = known().filter(function(n){ var f = low(n); return me.indexOf(f) < 0 && (!q || f.indexOf(q) >= 0); }), ex = q && me.indexOf(q) < 0 && !k.some(function(n){ return low(n) === q; });
  return (ex ? '<button type="button" class="fg-c new" data-os-a="ovadd" data-v="' + E(cap(v.q)) + '"><i class="ph">＋</i><span><bdi>' + E(cap(v.q)) + '</bdi></span></button>' : '') + k.slice(0, q ? 60 : 200).map(function(n){ return '<button type="button" class="fg-c" data-os-a="ovadd" data-v="' + E(n) + '">' + pic(n) + '<span><bdi>' + E(n) + '</bdi>' + (ot.indexOf(low(n)) >= 0 ? '<small>' + (v.t === 'pre' ? L('ora dopo', 'دلوقتي بعد') : L('ora prima', 'دلوقتي قبل')) + '</small>' : '') + '</span></button>'; }).join('') + (!k.length && !ex ? '<p class="mu">' + L('Niente da aggiungere', 'مفيش حاجة تتزوّد') + '</p>' : '');
 }
 function ovView(v){
  var a = box(v.t).list();
  return [hd('🔥 ' + L('Prima e dopo il forno', 'قبل وبعد الفرن'), L('Esce sullo scontrino e sullo schermo del pizzaiolo', 'بيطلع على الورقة وعند البيتزايولو')),
   '<div class="fg-sg">' + [['pre', '🍳', L('Prima', 'قبل الفرن')], ['post', '🌿', L('Dopo', 'بعد الفرن')]].map(function(x){ return '<button type="button" data-os-a="ovt" data-v="' + x[0] + '" class="' + (v.t === x[0] ? 'on' : '') + '" aria-pressed="' + (v.t === x[0]) + '"><i>' + x[1] + '</i>' + x[2] + ' <u>' + box(x[0]).list().length + '</u></button>'; }).join('') + '</div>' +
   '<div class="fg-on">' + a.map(function(n){ return '<button type="button" class="fg-c on" data-os-a="ovdel" data-v="' + E(n) + '" aria-label="' + L('Togli ', 'شيل ') + E(n) + '">' + pic(n) + '<span><bdi>' + E(n) + '</bdi></span><u>✕</u></button>'; }).join('') + '</div>' +
   '<h4 class="fg-h">' + L('Tocca per aggiungere', 'دوس عشان تزوّد') + '</h4><input class="fg-in" type="search" data-ovq autocomplete="off" placeholder="' + L('Cerca o scrivi un ingrediente', 'دوّر أو اكتب مكوّن') + '" value="' + E(v.q) + '"><div class="fg-g">' + ovGrid(v) + '</div>' +
   '<button type="button" class="li" data-os-a="ovdef"><i>↺</i><span><b>' + L('Torna alla lista iniziale', 'رجّع القايمة الأصلية') + '</b><small>' + (v.t === 'pre' ? L('solo «Prima»', '«قبل الفرن» بس') : L('solo «Dopo»', '«بعد الفرن» بس')) + '</small></span></button>'];
 }
 function ovTap(a, x, b, v){
  var B = box(v.t), l = B.list();
  if(a === 'ovt'){ v.t = x; v.q = ''; buzz(); return bpOrdSheet.draw(); }
  if(a === 'ovadd'){ var o = v.t === 'pre' ? 'post' : 'pre', ol = box(o).list(), k = low(x), nx = ol.filter(function(n){ return low(n) !== k; }); if(nx.length !== ol.length){ if(!nx.length) return toast(L('L’altra lista resterebbe vuota', 'القايمة التانية هتفضى'), true); store(o, nx); } store(v.t, l.concat([x])); v.q = ''; buzz(); return bpOrdSheet.draw(); }
  if(a === 'ovdel'){ if(l.length < 2) return toast(L('Lascia almeno un ingrediente', 'سيب مكوّن واحد على الأقل'), true); store(v.t, l.filter(function(n){ return n !== x; })); buzz(); return bpOrdSheet.draw(); }
  if(a === 'ovdef'){ if(!confirm(L('Rimettere la lista iniziale?', 'أرجّع القايمة الأصلية؟'))) return; store(v.t, B.def.slice()); return bpOrdSheet.draw(); }
  return false;
 }
 function oven(t){ bpOrdSheet.push({v: 'x', t: t === 'pre' ? 'pre' : 'post', q: '', html: ovView, tap: ovTap, after: function(bx, v){ var i = bx.querySelector('[data-ovq]'), g = bx.querySelector('.fg-g'); if(i && g) i.oninput = function(){ v.q = i.value; g.innerHTML = ovGrid(v); }; }}); }

 /* ---------- الأقسام ---------- */
 function cats(){ var m = [], ix = {}; try{ (allMenu || []).forEach(function(p){ var c = String(p.category || '').trim(); if(!c) return; if(!ix[c]){ ix[c] = {c: c, n: 0, p: ''}; m.push(ix[c]); } ix[c].n++; if(!ix[c].p) try{ ix[c].p = bpPicM(p.name); }catch(e){} }); }catch(e){} return m; }
 function cn(c){ try{ return W.bpCN ? bpCN(c) : c; }catch(e){ return c; } }
 function catView(){
  var m = cats();
  return [hd('📁 ' + L('Categorie', 'الأقسام'), m.length + ' ' + L('nel menu', 'في المنيو')), '<button type="button" class="fg-add" data-os-a="cnew"><i>＋</i>' + L('Nuova categoria', 'قسم جديد') + '</button><div class="fg-ls">' + m.map(function(x){ return '<button type="button" class="li" data-os-a="cren" data-v="' + E(x.c) + '"><i class="ph">' + (x.p || '🍽️') + '</i><span><b><bdi>' + E(cn(x.c)) + '</bdi></b><small>' + x.n + ' ' + L(x.n === 1 ? 'prodotto' : 'prodotti', 'صنف') + '</small></span><u>✏️</u></button>'; }).join('') + '</div>' + (W.bp36 && bp36.openOrder ? '<button type="button" class="li" data-os-a="cord"><i>↕️</i><span><b>' + L('Ordine e nascosti', 'الترتيب والإخفاء') + '</b></span></button>' : '')];
 }
 function fld(k, t, ph, o){ o = o || {}; return '<label class="fg-f"><span>' + t + (o.opt ? ' <small>' + L('se vuoi', 'لو عايز') + '</small>' : '') + '</span><input class="fg-in" data-k="' + k + '" autocomplete="off" ' + (o.num ? 'inputmode="decimal" dir="ltr" ' : 'dir="auto" ') + 'placeholder="' + E(ph) + '" value="' + E(o.v || '') + '"></label>'; }
 async function saveCat(f){
  Object.keys(f).forEach(function(k){ var e = id(k); if(!e) return; if(k === 'oldCatSelect' && ![].some.call(e.options, function(o){ return o.value === f[k]; })) e.add(new Option(f[k], f[k])); e.value = f[k]; });
  setMsg('catModalMsg', '', ''); await doSaveCategory(); return String((id('catModalMsg') || {}).textContent || '').trim();
 }
 function catForm(old){
  bpOrdSheet.push({v: 'x', busy: 0, html: function(v){
   var go = '<div class="sp-go"><button type="button" data-os-a="csave"' + (v.busy ? ' disabled' : '') + '>💾 ' + L('Salva', 'احفظ') + '</button></div>';
   if(old) return [hd('✏️ ' + L('Cambia il nome', 'غيّر الاسم'), '<bdi>' + E(cn(old)) + '</bdi>'), fld('nm', L('Nome della categoria', 'اسم القسم'), old, {v: old}) + '<p class="mu">' + L('Cambia su tutti i prodotti della categoria e sul menu online.', 'هيتغيّر على كل أصناف القسم وعلى منيو الأونلاين.') + '</p>' + go];
   return [hd('＋ ' + L('Nuova categoria', 'قسم جديد'), L('Con il suo primo prodotto', 'ومعاه أول صنف فيه')), fld('nm', L('Nome della categoria', 'اسم القسم'), 'Insalate') + fld('p', L('Primo prodotto', 'أول صنف فيه'), 'Insalata mista') + fld('pr', L('Prezzo €', 'السعر €'), '5,00', {num: 1}) + fld('d', L('Ingredienti', 'المكوّنات'), 'Insalata, pomodoro, mais', {opt: 1}) + go];
  }, tap: function(a, x, b, v){
   if(a !== 'csave') return false; if(v.busy) return; var g = {}; id('bpOs').querySelectorAll('[data-k]').forEach(function(i){ g[i.getAttribute('data-k')] = i.value.trim(); });
   var pr = Number(String(g.pr || '').replace(/\s|€/g, '').replace(',', '.'));
   if(!g.nm || (!old && !g.p)) return toast('✍️ ' + L('Scrivi il nome', 'اكتب الاسم'), true); if(!old && !(pr > 0)) return toast('💶 ' + L('Scrivi il prezzo', 'اكتب السعر'), true);
   if(old && g.nm === old) return bpOrdSheet.back(); var dup = cats().some(function(z){ return z.c !== old && low(z.c) === low(g.nm); });
   if(dup && !confirm(old ? L('«' + g.nm + '» esiste già: unire le due categorie?', '«' + g.nm + '» موجود: أضمّ القسمين على بعض؟') : L('«' + g.nm + '» esiste già: aggiungere lì il prodotto?', '«' + g.nm + '» موجود: أزوّد الصنف فيه؟'))) return;
   v.busy = 1; b.disabled = true;
   saveCat(old ? {catActionType: 'rename', oldCatSelect: old, renameCatInput: g.nm} : {catActionType: 'new', newCatName: g.nm, newCatFirstProd: g.p, newCatPrice: String(pr), newCatDesc: g.d || ''}).then(function(er){ v.busy = 0; if(er){ b.disabled = false; return toast('⚠️ ' + er, true); } toast('✅ ' + L('Salvato', 'اتحفظ')); if(bpOrdSheet.top() === v) bpOrdSheet.back(); }).catch(function(e){ v.busy = 0; b.disabled = false; toast('⚠️ ' + (e && e.message || e), true); });
  }});
 }
 function categories(){ bpOrdSheet.push({v: 'x', html: catView, tap: function(a, x){ if(a === 'cnew') return void catForm(''); if(a === 'cren') return void catForm(x); if(a === 'cord'){ bpOrdSheet.close(); return void bp36.openOrder(); } return false; }}); }

 /* ---------- صنف جديد (b38.582) ---------- الحفظ بـdoSaveProduct القديمة (059.07) */
 function prGrid(v){
  var q = low(v.q), sel = v.g.map(low), k = known().filter(function(n){ return !q || low(n).indexOf(q) >= 0; }), ex = q && sel.indexOf(q) < 0 && !k.some(function(n){ return low(n) === q; });
  return (ex ? '<button type="button" class="fg-c new" data-os-a="ping" data-v="' + E(cap(v.q)) + '"><i class="ph">＋</i><span><bdi>' + E(cap(v.q)) + '</bdi></span></button>' : '') + v.g.concat(k.filter(function(n){ return sel.indexOf(low(n)) < 0; }).slice(0, q ? 40 : 60)).map(function(n){ var o = sel.indexOf(low(n)) >= 0; return '<button type="button" class="fg-c' + (o ? ' on' : '') + '" data-os-a="ping" data-v="' + E(n) + '" aria-pressed="' + o + '">' + pic(n) + '<span><bdi>' + E(n) + '</bdi></span>' + (o ? '<u>✕</u>' : '') + '</button>'; }).join('');
 }
 function keepP(v){ var b = id('bpOs'); if(b) b.querySelectorAll('[data-k]').forEach(function(i){ v.f[i.getAttribute('data-k')] = i.value; }); }
 function fillP(v){ var n = function(x){ x = String(x || '').replace(/\s|€/g, '').replace(',', '.'); return x === '' ? '' : String(Number(x)); }; openProductModal(null); id('prodName').value = String(v.f.nm || '').trim(); id('prodCat').value = v.c; id('prodCatSelect').value = v.c; id('prodPriceNorm').value = n(v.f.pn); id('prodPriceMaxi').value = n(v.f.pm); modalIngArray = v.g.slice(); renderModalIngChips(); }
 function product(){
  var cs = cats(), v0 = ''; try{ v0 = adminCategory !== 'Tutti' ? adminCategory : ''; }catch(e){} if(!cs.some(function(x){ return x.c === v0; })) v0 = (cs[0] || {c: 'Pizze'}).c;
  bpOrdSheet.push({v: 'x', c: v0, g: [], f: {}, q: '', busy: 0, html: function(v){
   return [hd('＋ ' + L('Nuovo prodotto', 'صنف جديد'), ''), fld('nm', L('Nome', 'الاسم'), 'Es. Pizza Speciale', {v: v.f.nm}) + '<h4 class="fg-h">' + L('Categoria', 'القسم') + '</h4><div class="fg-cs">' + cs.map(function(x){ return '<button type="button" data-os-a="pcat" data-v="' + E(x.c) + '" class="' + (v.c === x.c ? 'on' : '') + '"><bdi>' + E(cn(x.c)) + '</bdi></button>'; }).join('') + '</div><div class="fg-2">' + fld('pn', L('Prezzo €', 'السعر €'), '6,50', {num: 1, v: v.f.pn}) + fld('pm', 'Maxi €', '—', {num: 1, opt: 1, v: v.f.pm}) + '</div>' +
    '<h4 class="fg-h">' + L('Ingredienti', 'المكوّنات') + ' <small>' + (v.g.length || '') + '</small></h4><input class="fg-in" type="search" data-ovq autocomplete="off" placeholder="' + L('Cerca o scrivi un ingrediente', 'دوّر أو اكتب مكوّن') + '" value="' + E(v.q) + '"><div class="fg-g">' + prGrid(v) + '</div>' +
    '<button type="button" class="li" data-os-a="pold"><i>📷</i><span><b>' + L('Aggiungi foto o varianti', 'زوّد صورة أو أنواع') + '</b><small>' + L('continua con questi dati', 'يكمّل بنفس البيانات') + '</small></span></button><div class="sp-go"><button type="button" data-os-a="psave"' + (v.busy ? ' disabled' : '') + '>💾 ' + L('Salva', 'احفظ') + '</button></div>'];
  }, after: function(bx, v){ var i = bx.querySelector('[data-ovq]'), g = bx.querySelector('.fg-g'); if(i && g) i.oninput = function(){ v.q = i.value; g.innerHTML = prGrid(v); }; }, tap: function(a, x, b, v){
   if(a === 'pcat'){ keepP(v); v.c = x; buzz(); [].forEach.call(b.parentNode.children, function(z){ z.classList.toggle('on', z === b); }); return; }
   if(a === 'ping'){ var k = low(x), at = v.g.map(low).indexOf(k); if(at >= 0) v.g.splice(at, 1); else v.g.push(x); v.q = ''; buzz(); var bx = id('bpOs'); bx.querySelector('[data-ovq]').value = ''; bx.querySelector('.fg-g').innerHTML = prGrid(v); return; }
   if(a === 'pold'){ keepP(v); bpOrdSheet.close(); return void fillP(v); }
   if(a !== 'psave') return false; if(v.busy) return; keepP(v); var pr = Number(String(v.f.pn || '').replace(/\s|€/g, '').replace(',', '.')), pm = String(v.f.pm || '').trim(), nm = String(v.f.nm || '').trim();
   if(!nm) return toast('✍️ ' + L('Scrivi il nome', 'اكتب الاسم'), true); if(!(pr > 0)) return toast('💶 ' + L('Scrivi il prezzo', 'اكتب السعر'), true); if(pm && !(Number(pm.replace(/\s|€/g, '').replace(',', '.')) > 0)) return toast('💶 ' + L('Il prezzo Maxi non è valido', 'سعر الماكسي مش مظبوط'), true);
   if((allMenu || []).some(function(p){ return low(p.name) === low(nm); }) && !confirm(L('«' + nm + '» esiste già. Crearlo lo stesso?', '«' + nm + '» موجود. أعمله برضه؟'))) return;
   v.busy = 1; b.disabled = true; fillP(v); id('productModal').classList.add('hidden');
   Promise.resolve(doSaveProduct()).then(function(){ var er = String((id('prodModalMsg') || {}).textContent || '').trim(); v.busy = 0; b.disabled = false; id('productModal').classList.add('hidden'); if(er) return toast('⚠️ ' + er, true); toast('✅ ' + L('Salvato', 'اتحفظ')); if(bpOrdSheet.top() === v) bpOrdSheet.back(); }).catch(function(e){ v.busy = 0; b.disabled = false; toast('⚠️ ' + (e && e.message || e), true); });
  }});
 }

 /* ---------- وظائف الصوت ---------- */
 var G = [
  ['🎤', 'Quando parli', 'وإنت بتتكلم', [
   ['voiceCmds', '↩️', 'Correggi a voce', 'صلّح بالكلام', '«togli l’ultima», «metti due»', '«شيل الأخيرة»، «خليها اتنين»'],
   ['chefCtx', '👨‍🍳', 'Capisce «come prima»', 'يفهم «زي اللي فاتت»', '«uguale», «altre due»', '«نفسها»، «كمان اتنين»'],
   ['sameSentence', '🧾', 'Dati del cliente nella stessa frase', 'بيانات الزبون في نفس الجملة', 'nome, via, ora e pagamento', 'الاسم والعنوان والميعاد والدفع'],
   ['micQuick', '⏱️', 'Scrive più in fretta', 'يكتب أسرع', 'se taglia le frasi, spegni', 'لو بيقطع الجملة اقفلها'],
   ['micCont', '⚡', 'Microfono sempre in ascolto', 'المايك يفضل سامع', 'si ferma dopo 1 minuto di silenzio', 'بيقف بعد دقيقة سكوت'],
   ['voiceReply', '🔊', 'Ripete cosa ha capito', 'يقول فهم إيه', '«Ho capito: 2 Diavola»', '«فهمت: 2 Diavola»']]],
  ['🤖', 'Aiuto intelligente', 'مساعدة الذكاء', [
   ['gemFallback', '🤖', 'Gemini se non capisce', 'يسأل Gemini لو ما فهمش', '', ''],
   ['gemAny', '💬', 'Gemini anche senza numeri', 'Gemini حتى من غير أرقام', 'costa di più', 'بيكلّف أكتر'],
   ['aliases', '🧠', 'Usa i nomi imparati', 'يستعمل الأسامي اللي اتعلّمها', '', ''],
   ['learn', '📚', 'Impara dalle correzioni', 'يتعلّم من تصليحك', 'vale su tutti i dispositivi', 'على كل الأجهزة']]],
  ['✅', 'Controllo', 'المراجعة', [
   ['confColors', '🚦', 'Mostra solo le righe dubbie', 'يوريك السطور المشكوك فيها بس', '', ''],
   ['errLog', '📊', 'Salva le frasi sbagliate', 'يسجّل الجمل الغلط', '', '']]]];
 function vView(){
  var k = ''; try{ k = (localStorage.getItem('bp_gemini_key') || '').trim(); }catch(e){}
  return [hd('🎙️ ' + L('Funzioni vocali', 'وظائف الصوت'), L('Solo su questo dispositivo', 'على الجهاز ده بس')), (k ? '' : '<button type="button" class="li w" data-os-a="vk"><i>⚠️</i><span><b>' + L('Manca la chiave Gemini', 'مفتاح Gemini مش موجود') + '</b></span></button>') +
   G.map(function(g){ return '<h4 class="fg-h">' + g[0] + ' ' + L(g[1], g[2]) + '</h4><div class="fg-ls">' + g[3].map(function(f){ var on = bpFeat(f[0]), s = L(f[4], f[5]); return '<button type="button" role="switch" aria-checked="' + on + '" class="fg-w' + (on ? ' on' : '') + '" data-os-a="vf" data-v="' + f[0] + '"><i>' + f[1] + '</i><span><b>' + L(f[2], f[3]) + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><em></em></button>'; }).join('') + '</div>'; }).join('') +
   '<h4 class="fg-h">' + L('Altro', 'حاجات تانية') + '</h4><div class="tg fg-3">' + [['log', '📊', L('Frasi sbagliate', 'الجمل الغلط')], ['nom', '🧠', L('Nomi a voce', 'الأسماء الصوتية')], ['bk', '📦', L('Copia', 'نسخة من الجهاز')]].map(function(t){ return '<button type="button" class="ti" data-os-a="vx" data-v="' + t[0] + '"><i>' + t[1] + '</i><b>' + t[2] + '</b></button>'; }).join('') + '</div>'];
 }
 function voice(){ bpOrdSheet.push({v: 'x', html: vView, tap: function(a, x, b){
  if(a === 'vf'){ var on = !bpFeat(x); bpFeatSet(x, on); buzz(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); return; }
  if(a === 'vx'){ bpOrdSheet.close(); if(x === 'log') bpVoiceLogOpen(); else if(x === 'nom') bpNomiOpen(); else if(W.bpBackupOpen) bpBackupOpen(); return; }
  if(a === 'vk'){ bpOrdSheet.close(); var z = D.querySelector('button[title="Impostazioni AI Gemini"]'); if(z) z.click(); return; } return false; }}); }

 /* ---------- b38.580: إيموجي الزراير في كل الشيتات = صورة من img/tb ---------- */
 var TB = {'🎟️':'tickets','🎫':'tickets','✏️':'pen','📝':'pen','🧾':'receipt','⚠️':'warn','📸':'cam','📷':'cam','🖼️':'photos','👜':'bag','🛍️':'bag','💵':'money','💶':'money','💳':'card','📱':'phone','🔄':'orders','📄':'clip','📋':'clip','☑️':'clip','👨‍🍳':'dough','🎨':'palette','🔌':'netprn','🖨️':'printer','↕️':'sizes','📁':'folders','➕':'basket','⚖️':'scales','🎙️':'mic','🎤':'hmic','🎛️':'mixer','🔤':'stamps','📊':'chart','🧠':'dict','📦':'crate','⏱️':'stopw','🔊':'speaker','🤖':'robot','📚':'book','🚦':'light','📞':'redphone','🗺️':'map','📍':'pin','⭐':'stars','👤':'abook','👥':'people','⏰':'clock','🗑️':'bin','🛵':'scooter','🍽️':'table','🔔':'bell','💰':'piggy','📅':'cal','🌍':'globe','🔑':'keys','🏷️':'tags','🔍':'magn','🚗':'car','🏁':'flag','💡':'bulb','🧭':'compass'};
 W.bpTb = function(h){ return String(h).replace(/(<button\b[^>]*>)<i>([^<]{1,8})<\/i>/g, function(m, b, e){ var k = TB[e.trim()] || TB[e.trim().replace(/\uFE0F$/, '')]; return k ? b + '<i class="tb" style="--im:url(img/tb/' + k + '.webp)">' + e + '</i>' : m; }); };
 W.openCategoryModal = categories; if(typeof W.bpVoiceSettingsOpen === 'function') W.bpVoiceSettingsOpen = voice;
 W.bpFogli = {product: product, oven: oven, categories: categories, voice: voice};
})();
