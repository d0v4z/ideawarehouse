/* IDEA Wearhouse: language, bag, shop, one piece, size help. The catalog lives in data.js and /admin. */
(function () {
  var BASE = document.currentScript.dataset.base, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var H = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)').matches, D = window.IDEA;
  var ar = function () { return H.lang === 'ar'; }, tr = function (e, a) { return ar() ? a : e; }, tx = function (o) { return (o && (ar() ? o.ar || o.en : o.en)) || ''; };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var get = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var track = function (n, p) { if (window.va) window.va('event', { name: n, data: p }); };
  var has = function (n) { return n != null && n !== '' && !isNaN(n); }, money = function (n) { return '\u2066$' + (n % 1 ? (+n).toFixed(2) : +n) + '\u2069'; };
  if (window.LIVE) window.LIVE.money = money;
  var src = function (m) { return /^(https?:|data:)/.test(m.img) ? m.img : BASE + m.img; };
  var item = function (id) { return D.menu.find(function (m) { return m.id === id; }); }, shown = function () { return D.menu.filter(function (m) { return !m.hidden && m.img; }); };
  var price = function (m) { var p = m.opts && m.opts.length ? Math.min.apply(0, m.opts.map(function (o) { return +o.price; })) : m.price; return m.soldout ? tr('Sold out', 'خلص') : has(p) ? money(p) : tr('Ask for the price', 'اسأل عن السعر'); };
  var split = function (s) { return String(s || '').split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean); };
  var sizes = function (m) { return split(m.sizes); }, colors = function (m) { return split(m.colors).map(function (c) { var p = c.split('/'); return { en: p[0].trim(), ar: (p[1] || p[0]).trim() }; }); };
  var wa = function (t) { var w = String(D.info.wa || '').replace(/\D/g, ''); if (w.length <= 8) w = '961' + w.replace(/^0/, ''); return 'https://wa.me/' + w + '?text=' + encodeURIComponent(t); };
  var hi = function () { return tr('Hi IDEA! ', 'مرحبا IDEA! '); };

  var card = function (m, i, w) { return '<a class="pc rv' + (w ? ' w' : '') + (m.soldout ? ' so' : '') + '" style="--i:' + i % 3 + '" href="' + BASE + 'item.html?id=' + encodeURIComponent(m.id) + '"><div class="ph"><img src="' + esc(src(m)) + '" alt="' + esc(tx(m.name)) + '" loading="lazy" width="800" height="1000"></div><h3>' + esc(tx(m.name)) + '</h3><span>' + price(m) + '</span></a>'; };

  /* bag: a list of { id, s: size, c: colour } */
  var bag = get('id-bag', []);
  function count(b) { var c = $('#cn'); c.textContent = bag.length; if (b) { var g = c.parentNode; g.classList.remove('bump'); g.offsetWidth; g.classList.add('bump'); } }
  var tt; function toast(h) { var t = $('#toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 4200); }
  var says = function (l) { var m = item(l.id), x = []; if (l.c != null && colors(m)[l.c]) x.push(tx(colors(m)[l.c])); if (l.s) x.push(l.s === '?' ? tr('size: not sure', 'القياس: مش أكيد') : tr('size ', 'قياس ') + l.s); return x.join(tr(', ', '، ')); };

  function home() {
    var P = $('#picks'); if (!P) return; var g = shown().filter(function (m) { return m.best && !m.soldout; }); if (g.length < 3) g = shown(); P.className = 'rail home'; P.innerHTML = g.slice(0, 6).map(function (m, i) { return card(m, i, i === 0); }).join('') ; if (g.slice(0, 6).length % 2 === 0) P.lastElementChild.classList.add('w2');
  }
  var cat = (new URLSearchParams(location.search)).get('c') || '';
  function shop() {
    var L = $('#list'); if (!L) return;
    var C = D.cats.filter(function (c) { return shown().some(function (m) { return m.cat === c.id; }); }); if (!C.some(function (c) { return c.id === cat; })) cat = '';
    $('#fil').innerHTML = [{ id: '', en: 'Everything', ar: 'كل شي' }].concat(C).map(function (c) { return '<button type="button" data-c="' + esc(c.id) + '" aria-pressed="' + (c.id === cat) + '">' + esc(tx(c)) + '</button>'; }).join('');
    L.innerHTML = shown().filter(function (m) { return !cat || m.cat === cat; }).map(function (m, i) { return card(m, i); }).join('');
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-c]'); if (f && $('#list')) { if (f.dataset.c === cat) return; cat = f.dataset.c; $$('#fil button').forEach(function (b) { b.setAttribute('aria-pressed', b === f); }); var L = $('#list'); L.classList.add('sw', 'off'); setTimeout(function () { shop(); $('#fil [data-c="' + cat + '"]').focus({ preventScroll: true }); watch(); L.classList.remove('off'); }, RM ? 0 : 200); return; }
    var p = e.target.closest('.pc'); if (p && !RM) { $$('.itm .ph').forEach(function (x) { x.style.viewTransitionName = 'none'; }); $('.ph', p).style.viewTransitionName = 'piece'; }
  });
  addEventListener('pageshow', function () { $$('.pc .ph').forEach(function (x) { x.style.viewTransitionName = ''; }); });

  /* one piece */
  var pick = { s: '', c: null };
  function piece() {
    var E = $('#itm'); if (!E) return; var m = item((new URLSearchParams(location.search)).get('id')) || shown()[0]; if (!m) return; document.title = tx(m.name) + ' | IDEA Wearhouse';
    var S = sizes(m), C = colors(m); if (C.length === 1) pick.c = 0; var Y = me.on ? mine(m) : null; if (Y && Y.ok && !pick.s) pick.s = Y.size;
    E.innerHTML = '<div class="ph"><img src="' + esc(src(m)) + '" alt="' + esc(tx(m.name)) + '" width="900" height="1100"></div><div class="ix"><h1>' + esc(tx(m.name)) + '</h1><p>' + esc(tx(m.desc)) + '</p><p class="pr">' + price(m) + '</p>' +
      (C.length > 1 ? '<div class="op" data-op="c"><b>' + tr('Colour', 'اللون') + '</b><div role="radiogroup">' + C.map(function (c, i) { return '<button type="button" role="radio" data-v="' + i + '" aria-checked="' + (pick.c === i) + '">' + esc(tx(c)) + '</button>'; }).join('') + '</div></div>' : '') +
      (S.length ? '<div class="op" data-op="s"><div class="oh"><b>' + tr('What size do you wear?', 'أي قياس بتلبس؟') + '</b><button type="button" class="tl" data-find="' + esc(m.id) + '">' + tr('Find my size', 'لاقي قياسي') + '</button></div><div role="radiogroup">' + S.concat('?').map(function (s) { return '<button type="button" role="radio" data-v="' + esc(s) + '" class="' + (Y && Y.ok && Y.size === s ? 'you' : '') + '" aria-checked="' + (pick.s === s) + '">' + (s === '?' ? tr('Not sure', 'مش أكيد') : esc(s)) + '</button>'; }).join('') + '</div>' + (Y && Y.ok ? '<small class="yn"><i></i>' + tr('Your size', 'قياسك') + '</small>' : '') + '</div>' : '') +
      '<p class="err" role="alert"></p>' + (m.soldout ? '' : '<button type="button" class="btn" id="add"><span>' + tr('Add to bag', 'زيدها عالسلة') + '</span></button>') + '<a class="tl" id="ask" target="_blank" rel="noopener">' + tr('Ask about it on WhatsApp', 'اسأل عنها عالواتساب') + '</a></div>';
    var ask = function () { var x = says({ id: m.id, s: pick.s, c: pick.c }); $('#ask').href = wa(hi() + tr('Do you have this? ', 'عندكن هاي؟ ') + tx(m.name) + (x ? ' (' + x + ')' : '') + (has(m.price) ? '' : tr('. How much is it?', '. قدّيش سعرها؟'))); }; ask();
    E.onclick = function (e) {
      var b = e.target.closest('[data-v]'); if (b) { var o = b.closest('.op'), k = o.dataset.op; pick[k] = k === 'c' ? +b.dataset.v : b.dataset.v; $$('[data-v]', o).forEach(function (x) { x.setAttribute('aria-checked', x === b); }); o.classList.remove('bad'); $('.err', E).textContent = ''; return ask(); }
      var a = e.target.closest('#add'); if (!a) return; var need = C.length > 1 && pick.c == null ? 'c' : S.length && !pick.s ? 's' : '';
      if (need) { $('[data-op=' + need + ']', E).classList.add('bad'); $('.err', E).textContent = need === 'c' ? tr('Pick a colour first.', 'نقّي اللون أول شي.') : tr('Pick your size, or “Not sure”.', 'نقّي قياسك، أو «مش أكيد».'); return; }
      bag.push({ id: m.id, s: pick.s, c: pick.c }); put('id-bag', bag); count(1); track('add_to_bag', { item: m.name.en }); var t = $('span', a); a.classList.add('ok'); t.textContent = tr('In your bag', 'صارت بالسلة'); setTimeout(function () { a.classList.remove('ok'); t.textContent = tr('Add to bag', 'زيدها عالسلة'); }, 1800);
      toast('<span>' + esc(tx(m.name)) + '</span><a href="' + BASE + 'bag.html">' + tr('Open bag', 'افتح السلة') + '</a>');
    };
    var R = $('#more'), g = shown().filter(function (x) { return x.id !== m.id && !x.soldout && x.cat !== m.cat; }).slice(0, 3); R.innerHTML = g.map(function (x, i) { return card(x, i, i === 0 && g.length % 2); }).join(''); R.closest('.more').hidden = !g.length;
  }

  /* bag page */
  function lines() {
    var F = $('#bform'); if (!F) return; bag = bag.filter(function (l) { var m = item(l.id); return m && !m.hidden; }); F.hidden = !bag.length; $('#empty').hidden = !!bag.length; count();
    $('#lines').innerHTML = bag.map(function (l, i) { var m = item(l.id); return '<div class="ln"><img src="' + esc(src(m)) + '" alt="" width="86" height="104"><div><h3>' + esc(tx(m.name)) + '</h3><small>' + esc(says(l)) + '</small><br><small>' + price(m) + '</small></div><button type="button" data-rm="' + i + '">' + tr('Remove', 'شيلها') + '</button></div>'; }).join('');
    var P = bag.map(function (l) { return item(l.id).price; }), all = P.length && P.every(has); $('#tot').hidden = !all; if (all) $('#tot').innerHTML = tr('Total ', 'المجموع ') + money(P.reduce(function (a, b) { return a + +b; }, 0)); $('#af').hidden = F.t.value !== 'del';
  }
  function form() {
    var F = $('#bform'); if (!F) return; var me = get('id-me', {}); if (me.n) F.n.value = me.n; if (me.a) F.a.value = me.a;
    $$('[name=t]', F).forEach(function (r) { r.onchange = lines; });
    $('#lines').onclick = function (e) { var b = e.target.closest('[data-rm]'); if (!b) return; b.closest('.ln').classList.add('go'); setTimeout(function () { bag.splice(+b.dataset.rm, 1); put('id-bag', bag); lines(); }, RM ? 0 : 240); };
    F.onsubmit = function (e) {
      e.preventDefault(); var n = F.n.value.trim(), a = F.a.value.trim(), del = F.t.value === 'del', er = $('#err'); er.textContent = '';
      if (!n) { er.textContent = tr('Write your name first.', 'اكتب اسمك أول شي.'); return F.n.focus(); } if (del && !a) { er.textContent = tr('Write your area so we can check delivery.', 'اكتب منطقتك لنشوف التوصيل.'); return F.a.focus(); }
      put('id-me', { n: n, a: a }); var u = function (s) { return s.replace(/[\u2066\u2069]/g, ''); };
      var t = [hi() + tr('Do you have these?', 'عندكن هول؟'), ''].concat(bag.map(function (l) { var m = item(l.id), x = says(l); return '- ' + tx(m.name) + (x ? ' (' + x + ')' : '') + (has(m.price) ? ': ' + u(money(m.price)) : ''); }), ['', del ? tr('Can you deliver to ', 'فيكن توصّلوا لـ ') + a + tr('?', '؟') : tr('I’ll pass by the shop.', 'بمرق عالمحل.'), tr('Name: ', 'الاسم: ') + n], F.o.value.trim() ? [F.o.value.trim()] : []).join('\n');
      track('send_bag', { items: bag.length }); var b = $('.btn span', F), o = b.textContent; b.textContent = tr('Opening WhatsApp...', 'عم يفتح الواتساب...'); var U = wa(t); window.open(U, '_blank') || (location.href = U); setTimeout(function () { b.textContent = o; }, 2400);
    };
  }

  /* size helper: height, weight and how he likes it to sit. One answer for tops, one for jeans, remembered on this phone */
  var me = Object.assign({ h: 176, w: 76, f: 0, on: 0 }, get('id-size', {}));
  var TOP = ['S', 'M', 'L', 'XL', 'XXL', '3XL'], WAIST = [28, 30, 32, 34, 36, 38, 40];
  function best(kind) {
    var c = kind === 'waist' ? [58, 63, 74, 86, 95, 108] : [62, 72, 83, 95, 112], i = c.findIndex(function (x) { return me.w < x; }); if (i < 0) i = c.length;
    if (kind !== 'waist') { if (me.h >= 186 && i < 2) i++; if (me.h >= 193 && i < 3) i++; if (me.h <= 165 && i > 0 && me.w < c[i - 1] + 4) i--; }
    var L = kind === 'waist' ? WAIST : TOP; return String(L[Math.max(0, Math.min(L.length - 1, i + me.f))]);
  }
  /* his size for one piece: "ok" is false when the piece isn't made in it */
  function mine(m) { var S = sizes(m); if (!S.length) return null; var n = S.every(function (x) { return /^\d+$/.test(x); }), b = best(n ? 'waist' : 'top'), hit = S.find(function (x) { return x.toUpperCase() === b; }); return { size: hit || b, ok: !!hit }; }
  var FIT = [[-1, 'Closer', 'أضيق'], [0, 'Normal', 'عادي'], [1, 'Loose', 'واسع']];
  function helper(el, m) {
    var r = function (k, en, a, lo, hi, u) { return '<div class="rg"><label for="' + el.dataset.sz + k + '">' + tr(en, a) + '</label><output data-o="' + k + '"></output><input type="range" id="' + el.dataset.sz + k + '" data-k="' + k + '" min="' + lo + '" max="' + hi + '" value="' + me[k] + '"></div>'; };
    el.innerHTML = r('h', 'Height', 'الطول', 150, 205) + r('w', 'Weight', 'الوزن', 45, 140) + '<div class="ft"><b>' + tr('How do you like it?', 'كيف بتحبها؟') + '</b><div role="radiogroup">' + FIT.map(function (f) { return '<button type="button" role="radio" data-f="' + f[0] + '">' + tr(f[1], f[2]) + '</button>'; }).join('') + '</div></div><div class="res" aria-live="polite"></div>' +
      (m ? '<button type="button" class="btn lt" data-use><span></span></button>' : '<a class="btn lt" data-keep href="' + BASE + 'shop.html"><span>' + tr('See the clothes', 'شوف التشكيلة') + '</span></a>') + '<p class="gd">' + tr('A guide: some pieces run bigger or smaller. ', 'هيدا دليل: في قطع بتطلع أكبر أو أصغر. ') + '<a class="tl" data-askz target="_blank" rel="noopener">' + tr('Check with us on WhatsApp', 'تأكّد معنا عالواتساب') + '</a></p>';
    var last = ''; function show() {
      $('[data-o=h]', el).textContent = me.h + tr(' cm', ' سم'); $('[data-o=w]', el).textContent = me.w + tr(' kg', ' كغ'); $$('[data-f]', el).forEach(function (b) { b.setAttribute('aria-checked', +b.dataset.f === me.f); });
      var x = m && mine(m), t = best('top'), w = best('waist'), sig = m ? x.size + x.ok : t + w; 
      if (sig !== last) { last = sig; $('.res', el).innerHTML = m ? '<div><span>' + tr('Your size in this', 'قياسك بهيدي') + '</span><strong>' + esc(x.size) + '</strong></div>' + (x.ok ? '' : '<p>' + tr('We don’t list this one in ' + esc(x.size) + '. Ask us, we’ll check.', 'هيدي مش موجودة عنا بـ ' + esc(x.size) + '. اسألنا ومنشوف.') + '</p>') : '<div><span>' + tr('Tops and jackets', 'فوق وجاكيتات') + '</span><strong>' + t + '</strong></div><div><span>' + tr('Jeans', 'جينز') + '</span><strong>' + w + '</strong></div>'; }
      if (m) { $('[data-use] span', el).textContent = x.ok ? tr('Take ' + x.size, 'اختار ' + x.size) : tr('Choose “Not sure”', 'اختار «مش أكيد»'); }
      $('[data-askz]', el).href = wa(hi() + tr('I’m ' + me.h + ' cm and ' + me.w + ' kg. ', 'طولي ' + me.h + ' سم ووزني ' + me.w + ' كغ. ') + (m ? tr('Is ' + x.size + ' right for me in: ', 'بيلبقلي ' + x.size + ' بـ: ') + tx(m.name) + tr('?', '؟') : tr('Am I ' + t + ' in tops and ' + w + ' in jeans?', 'قياسي ' + t + ' فوق و' + w + ' بالجينز؟')));
    }
    var keep = function () { me.on = 1; put('id-size', me); };
    el.oninput = function (e) { var k = e.target.dataset.k; if (k) { me[k] = +e.target.value; keep(); show(); } };
    el.onclick = function (e) {
      var f = e.target.closest('[data-f]'); if (f) { me.f = +f.dataset.f; keep(); show(); }
      if (e.target.closest('[data-keep]')) { keep(); track('size_found'); } if (e.target.closest('[data-askz]')) track('ask_size');
      if (e.target.closest('[data-use]')) { keep(); track('size_found'); var x = mine(m); pick.s = x.ok ? x.size : '?'; shut(); piece(); }
    }; show();
  }
  var SH = $('#sh');
  function shut() { if (!SH.open) return; SH.classList.add('bye'); setTimeout(function () { SH.close(); SH.classList.remove('bye'); document.body.style.overflow = ''; }, RM ? 0 : 240); }
  function sizer(m) {
    SH.innerHTML = '<div class="shh"><h2 id="sht">' + tr('Find your size', 'لاقي قياسك') + '</h2><button type="button" class="tl" data-x>' + tr('Close', 'سكّر') + '</button></div><div class="sz" data-sz="pop"></div>'; helper($('.sz', SH), m); SH.showModal(); document.body.style.overflow = 'hidden';
  }
  SH.addEventListener('cancel', function (e) { e.preventDefault(); shut(); }); SH.addEventListener('click', function (e) { if (e.target === SH || e.target.closest('[data-x]')) { shut(); mybar(); } });
  function mybar() { var b = $('#mys'); if (!b) return; b.innerHTML = me.on ? '<span>' + tr('Your size: <b>' + best('top') + '</b> in tops, <b>' + best('waist') + '</b> in jeans', 'قياسك: <b>' + best('top') + '</b> فوق، <b>' + best('waist') + '</b> بالجينز') + '</span><button type="button" class="tl" data-find>' + tr('Change', 'غيّر') + '</button>' : '<span>' + tr('Not sure about your size?', 'مش أكيد من قياسك؟') + '</span><button type="button" class="tl" data-find>' + tr('Find my size', 'لاقي قياسي') + '</button>'; }
  document.addEventListener('click', function (e) { var f = e.target.closest('[data-find]'); if (f) sizer(f.dataset.find ? item(f.dataset.find) : null); if (e.target.closest('#sh [data-keep]') && $('#list')) { e.preventDefault(); shut(); mybar(); } }, true);
  function fit() { var h = $('#size .sz'); if (h) helper(h); mybar(); }

  function paint() {
    var k = ar() ? 'ar' : 'en', I = D.info; $$('[data-en]').forEach(function (e) { e.textContent = e.dataset[k]; }); $('#lang').textContent = ar() ? 'EN' : 'عربي';
    $$('[data-wa]').forEach(function (a) { a.href = wa(hi()); }); $$('[data-ig]').forEach(function (a) { a.href = 'https://www.instagram.com/' + I.insta + '/'; }); $$('[data-igt]').forEach(function (e) { e.textContent = '@' + I.insta; });
    $$('[data-ph]').forEach(function (e) { e.textContent = I.phone; }); $$('[data-tel]').forEach(function (a) { a.href = 'tel:+961' + String(I.phone).replace(/\D/g, '').replace(/^(961|0)/, ''); if (!a.children.length) a.textContent = I.phone; });
    home(); shop(); piece(); lines(); fit(); count(); watch();
  }
  $('#lang').onclick = function () { var f = function () { var a = !ar(); H.lang = a ? 'ar' : 'en'; H.dir = a ? 'rtl' : 'ltr'; try { localStorage.setItem('id-lang', H.lang); } catch (e) {} paint(); $$('.rv').forEach(function (e) { e.classList.add('on'); }); }; document.startViewTransition && !RM ? document.startViewTransition(f) : f(); };
  $$('[data-wa]').forEach(function (a) { a.addEventListener('click', function () { track('whatsapp_click'); }); });

  var hero = $('.hero'), hd = $('#hd');
  function bar() { var y = scrollY; if (hero) hd.classList.toggle('on', y > innerHeight * .7); $('#wa').classList.toggle('on', !$('#bform') && !$('#itm') && y > (hero ? innerHeight * .8 : 200)); }
  addEventListener('scroll', bar, { passive: true });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .08 });
  function watch() { $$('.rv:not(.on)').forEach(function (e) { io.observe(e); }); }
  addEventListener('lv:data', function () { D = window.IDEA; paint(); }); form(); paint(); bar();
})();
