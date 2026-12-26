/* ===== b38.581 · العربية في كل الشاشات + بلوتوث العربية + مكان السواق عند الكاشير =====
   الشريط نفسه جوه التطبيق (2.1، CarBar.java) تحت الصفحة: الصفحة بتقصر ومفيش حاجة بتتغطى. هنا بس بنبعتله التوصيلة الجاية، ومن غير أي حساب جديد:
   التوصيلات ← bpMyDeliveries (392) · الخريطة ← bpCarX.mapsUrl (348) · المكان ← driver_locations (177). */
(function(){
 'use strict';
 var W = window, D = document, K = 'bp_car_on', sig = '', had = 0, BT = null; if(W.bpAuto) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function CL(a, b){ try{ return bpCarX.lang() === 'it' ? a : b; }catch(e){ return L(a, b); } }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function id(x){ return D.getElementById(x); }
 function role(){ return W.BP_ROLE || ''; }
 function app(){ return !!(W.bpApp && bpApp.v >= 201); }
 function can(){ var a = id('app'); return !!a && !a.classList.contains('hidden') && /^(manager|driver)$/.test(role()) && !!W.bpCarX; }
 function on(){ try{ return Date.now() - Number(localStorage.getItem(K) || 0) < 6 * 36e5; }catch(e){ return false; } }
 function set(v){ try{ v ? localStorage.setItem(K, String(Date.now())) : localStorage.removeItem(K); }catch(e){} push(); }
 function mine(){ try{ return bpMyDeliveries(); }catch(e){ return []; } }
 function sh(a){ return String(a || '').replace(/,?\s*\b\d{5}\b.*$/, '').trim(); }
 function money(o){ var k = '', p = false, n = 0; try{ k = bpPayKind(o.payment_method); p = k === 'app' || BP_PAID_RE.test(String(o.notes || '')); n = bpNet(o); }catch(e){ n = Number(o.total) || 0; } return p ? '✅ ' + CL('pagato', 'مدفوع') : (k === 'card' ? '💳 ' : '💶 ') + n.toFixed(2).replace('.', ',') + ' €'; }
 function when(o){ var t = ''; try{ t = splitTimeAndNotes(o.notes).time || ''; }catch(e){} return /^\d/.test(t) ? t : ''; }
 function push(){
  if(!app()) return; var ok = can() && on(), m = ok ? mine() : [], f = m[0], nav = ''; if(f) try{ nav = bpCarX.mapsUrl(f); }catch(e){}
  var o = {t: 'car', on: ok, scr: !!id('bpCarScr'), n: m.length, lang: CL('it', 'ar'), name: f ? String(f.customer_name || '') : '', addr: f ? sh(f.address) : '', sum: f ? money(f) : '', when: f ? when(f) : '', nav: nav, tel: f ? String(f.phone || '').replace(/[^\d+]/g, '') : ''}, s = JSON.stringify(o);
  if(s !== sig){ sig = s; bpApp.send(o); }
 }
 W.__bpCar = function(k){
  if(k === 'open'){ if(can()) bpCarX.open(); return push(); }
  if(k === 'end'){ set(false); try{ bpFlash('🚗 ' + CL('Per riaprirla: tocca l’auto in alto', 'عشان ترجّعه: دوس على العربية فوق')); }catch(e){} return; }
  if(k === 'bt1'){ var n = 0; (function go(){ if(can()){ set(true); return bpCarX.open(); } if(++n < 40) setTimeout(go, 500); })(); }
  if(k === 'bt0' && !mine().length) set(false);
 };
 W.__bpCarInfo = function(o){ BT = o; try{ var v = bpOrdSheet.top(); if(v && v.carbt) bpOrdSheet.draw(); }catch(e){} };
 /* ---------- اختيار بلوتوث العربية ---------- */
 function bt(){
  var v = {v: 'x', carbt: 1, l: null, er: '', html: function(v){
   var c = BT && BT.addr; return ['<div class="ti0"><b>🚗 ' + CL('Bluetooth dell’auto', 'بلوتوث العربية') + '</b><small>' + (c ? '✅ <bdi>' + E(BT.name || c) + '</bdi>' : CL('Scegli la tua auto', 'اختار عربيتك')) + '</small></div>',
    '<p class="mu">' + CL('Quando il telefono si collega all’auto, la modalità auto si apre da sola. Se l’app è chiusa arriva un avviso: un tocco.', 'لما التليفون يشبك على العربية، وضع العربية بيفتح لوحده. لو التطبيق مقفول بييجي إشعار: دوسة واحدة.') + '</p><div class="fg-ls">' +
    (v.l ? v.l.map(function(x){ var s = c && x.addr === c; return '<button type="button" class="li" data-os-a="cbt" data-v="' + E(x.addr) + '" data-n="' + E(x.name) + '"><i>' + (s ? '✅' : '🚗') + '</i><span><b><bdi>' + E(x.name) + '</bdi></b></span></button>'; }).join('') || '<p class="mu">' + CL('Nessun dispositivo abbinato: collega prima il telefono all’auto dalle impostazioni Bluetooth.', 'مفيش أجهزة: اشبك التليفون على العربية الأول من إعدادات البلوتوث.') + '</p>' : v.er ? '<p class="mu">⚠️ ' + E(v.er) + '</p>' : '<p class="mu">' + CL('Cerco…', 'بدوّر…') + '</p>') + '</div>' + (c ? '<button type="button" class="li" data-os-a="cbt" data-v=""><i>✕</i><span><b>' + CL('Non aprirla da sola', 'ما يفتحش لوحده') + '</b></span></button>' : '')]; },
   tap: function(a, x, b){ if(a !== 'cbt') return false; bpApp.send({t: 'carbt', addr: x || '', name: x ? b.getAttribute('data-n') : '', lang: CL('it', 'ar')}); try{ bpFlash('✅ ' + CL('Salvato', 'اتحفظ')); }catch(e){} }};
  bpOrdSheet.push(v); bpApp.send({t: 'carinfo'});
  bpDirectPrint.app.ask({t: 'btlist'}, 30000).then(function(r){ v.l = JSON.parse(r).filter(function(x){ return !x.printer; }); }).catch(function(e){ v.er = String(e && e.message || e); }).then(function(){ if(bpOrdSheet.top() === v) bpOrdSheet.draw(); });
 }
 /* ---------- مكان السواق في صفحة الطلبات (المدير والكاشير) ---------- */
 var DR = [], drAt = 0, busy = false;
 function km(d){ var s = null; try{ s = bpShopInfoLL(); }catch(e){} if(!s || d.lat == null) return null; var a = s.lat != null ? s.lat : s[0], b = s.lng != null ? s.lng : s[1], k = Math.PI / 180, x = (d.lng - b) * k * Math.cos(a * k), y = (d.lat - a) * k; return 6371 * Math.sqrt(x * x + y * y); }
 async function cash(){
  var b = id('bpTl'); if(!b || D.hidden || !/^(manager|cashier)$/.test(role()) || !b.offsetParent) return; var out = [], z = b.querySelector('.tl-au'), me = ''; try{ me = bpDrv.me(); out = (orders || []).filter(function(o){ return normStatus(o.status) === 'In consegna'; }); }catch(e){}
  if(!z){ z = D.createElement('div'); z.className = 'tl-au'; var q = b.querySelector('.tl-b'); if(!q) return; b.insertBefore(z, q); }
  if(!out.length){ if(z.innerHTML) z.innerHTML = z.__h = ''; return; }
  if(!busy && Date.now() - drAt > 9000){ busy = true; drAt = Date.now(); try{ var r = await sb.from('driver_locations').select('email,lat,lng,updated_at,active').eq('active', true); if(!r.error) DR = r.data || []; }catch(e){} busy = false; }
  var phone = Math.min(screen.width, screen.height) < 600, h = DR.filter(function(d){ return Date.now() - new Date(d.updated_at).getTime() < 3e5 && !(phone && d.email === me); }).map(function(d){
   var l = out.filter(function(o){ try{ return bpDrvOwner(o) === String(d.email).toLowerCase(); }catch(e){ return false; } }).sort(function(x, y){ return (x.route_pos == null ? 999 : x.route_pos) - (y.route_pos == null ? 999 : y.route_pos); }), k = km(d), n = ''; try{ n = bpDrApi.dn(d.email); }catch(e){} if(!l.length && (k == null || k < .15)) return '';
   return '<button type="button" data-au><i></i><span><b><bdi>' + E(n || String(d.email).split('@')[0]) + '</bdi>' + (k == null ? '' : ' · ' + (k < .15 ? L('al locale', 'عند المحل') : '<bdi>' + k.toFixed(1).replace('.', ',') + ' km</bdi>')) + '</b><small>' + (l.length ? l.length + ' ' + L(l.length === 1 ? 'consegna' : 'consegne', 'توصيلة') + ' · <bdi>' + E(sh(l[0].address)) + '</bdi>' : L('sta tornando', 'راجع المحل')) + '</small></span><u>' + L('Mappa', 'الخريطة') + '</u></button>'; }).join('');
  if(z.__h !== h){ z.__h = h; z.innerHTML = h; } z.dir = L('ltr', 'rtl');
 }
 D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('#bpTl [data-au]')){ e.stopPropagation(); switchTab('drivers'); } }, true);
 var op = bpCarX && bpCarX.open; if(op) bpCarX.open = function(){ var r = op.apply(this, arguments); if(id('bpCarScr')) set(true); return r; };
 new MutationObserver(function(l){ if(l.some(function(m){ return [].some.call(m.addedNodes, function(n){ return n.id === 'bpCarScr'; }) || [].some.call(m.removedNodes, function(n){ return n.id === 'bpCarScr'; }); })){ if(id('bpCarScr')) set(true); else push(); } }).observe(D.body, {childList: true});
 setInterval(function(){ if(D.hidden) return; if(app() && can()){ var n = mine().length; if(n > had && Math.min(screen.width, screen.height) < 600) set(true); had = n; push(); } cash(); }, 1500);
 if(app()) setTimeout(function(){ bpApp.send({t: 'carinfo'}); }, 3000);
 W.bpAuto = {on: on, set: set, bt: bt, app: app, push: push};
})();
