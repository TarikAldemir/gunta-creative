/* GUNTA Creative · ana sayfa etkileşimleri */
(function () {
  var root = document.querySelector('.site');

  /* ---------- İstanbul saati ve stüdyo durumu ---------- */
  function tick() {
    var now = new Date(), time = '--:--', hour = 12;
    try {
      time = now.toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' });
      hour = parseInt(now.toLocaleString('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', hour12: false }), 10);
    } catch (e) {}
    document.querySelectorAll('[data-time]').forEach(function (el) { el.textContent = time; });
    var open = hour >= 9 && hour < 19;
    var st = document.getElementById('status'), dot = document.getElementById('statusDot');
    if (st) st.textContent = open ? 'Stüdyo açık, kahve sıcak' : 'Stüdyo kapalı, fikirler açık';
    if (dot) dot.style.background = open ? '#3DDC84' : '#141216';
  }
  tick(); setInterval(tick, 20000);

  /* ---------- Yayın sayacı: sitenin açıldığı günden bu yana geçen süre ---------- */
  var LAUNCH = '2026-12-19';   // sitenin yayına alındığı gün (YYYY-AA-GG); yayın günü değişirse burayı güncelleyin
  function uptime() {
    var today;
    try { today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' }); }
    catch (e) { today = new Date().toISOString().slice(0, 10); }
    var days = Math.round((Date.parse(today) - Date.parse(LAUNCH)) / 86400000) + 1;  // yayın günü 1. gün
    if (!(days >= 1)) days = 1;
    var y = Math.floor(days / 365), r = days % 365, w = Math.floor(r / 7), d = r % 7, parts = [];
    // sıfır olan birim yazılmaz; son birime Türkçe ek gelir: Yıl’dır, Hafta’dır, Gün’dür
    if (y) parts.push([y + ' Yıl', '’dır']);
    if (w) parts.push([w + ' Hafta', '’dır']);
    if (d || !parts.length) parts.push([d + ' Gün', '’dür']);
    var text = parts.map(function (p, i) { return p[0] + (i === parts.length - 1 ? p[1] : ''); }).join(', ');
    document.querySelectorAll('[data-uptime]').forEach(function (el) { el.textContent = text; });
  }
  uptime(); setInterval(uptime, 60000);

  /* ---------- "Markanın ___ tasarlıyoruz" kelime döngüsü ---------- */
  var words = ['sesini', 'yüzünü', 'hareketini', 'geleceğini'], wi = 0, word = document.getElementById('word');
  if (word) setInterval(function () {
    wi = (wi + 1) % words.length;
    var n = word.cloneNode(false); n.textContent = words[wi];   // animasyonu yeniden başlatmak için yeni eleman
    word.parentNode.replaceChild(n, word); word = n;
  }, 2200);

  /* ---------- Mobil menü ---------- */
  var menuBtn = document.getElementById('menuBtn'), nav = document.getElementById('mainNav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', o ? 'true' : 'false');
      menuBtn.textContent = o ? 'Kapat' : 'Menü';
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menü'; });
    });
  }

  /* ---------- Menüde GUNTA yazısı: büyük logo ekrandan çıkınca belirir ---------- */
  var heroLogo = document.getElementById('heroLogo');
  function checkHero() {
    if (!heroLogo) return;
    root.classList.toggle('scrolled', heroLogo.getBoundingClientRect().bottom < 90);
  }

  /* ---------- Bilgilendirme: kaydırdıkça yana açılan kartlar ---------- */
  var pano = document.getElementById('bilgi');
  var slides = pano ? pano.querySelectorAll('.sl') : [];
  var texts = pano ? pano.querySelectorAll('.tb') : [];
  var n = slides.length, active = -1;
  var count = document.getElementById('count'), fill = document.getElementById('progFill'), hint = document.getElementById('hint');
  var scrollMode = true;

  function panelH() { return pano.querySelector('.pn').offsetHeight; }

  function setActive(a) {
    a = Math.max(0, Math.min(n - 1, a));
    if (a === active) return;
    active = a;
    slides.forEach(function (s, i) {
      var r = i - a;
      s.classList.toggle('on', r === 0);
      s.classList.toggle('card', r > 0);
      s.style.setProperty('--k', Math.max(0, r - 1));
    });
    texts.forEach(function (t, i) { t.classList.toggle('on', i === a); });
    if (count) count.textContent = '0' + (a + 1);
    if (fill) fill.style.width = ((a + 1) / n * 100) + '%';
    if (hint) hint.textContent = a < n - 1 ? 'Kaydırın, kartlar yana açılsın →' : 'Devam edin ↓';
  }

  function fromScroll() {
    if (!pano || !scrollMode) return;
    var r = pano.getBoundingClientRect(), total = r.height - panelH();
    if (total <= 0) return;
    var p = Math.min(1, Math.max(0, -r.top / total));
    setActive(Math.min(n - 1, Math.floor(p * n)));
  }

  function go(i) {
    i = Math.max(0, Math.min(n - 1, i));
    if (scrollMode) {
      var r = pano.getBoundingClientRect(), total = r.height - panelH();
      window.scrollTo({ top: window.scrollY + r.top + (i + 0.5) / n * total, behavior: 'smooth' });
    } else setActive(i);
  }

  if (pano) {
    pano.classList.add('scroll');
    slides.forEach(function (s, i) { s.addEventListener('click', function () { if (s.classList.contains('card')) go(i); }); });
    pano.querySelectorAll('.arw').forEach(function (b) {
      b.addEventListener('click', function () { go(active + parseInt(b.getAttribute('data-dir'), 10)); });
    });
    // yana kaydırma (swipe) sadece belirgin yatay harekette çalışır; dikey kaydırma kartları atlatmaz
    var tx = null, ty = null;
    pano.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    pano.addEventListener('touchend', function (e) {
      if (tx == null) return;
      var dx = tx - e.changedTouches[0].clientX, dy = ty - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(active + (dx > 0 ? 1 : -1));
      tx = ty = null;
    }, { passive: true });
    setActive(0);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; checkHero(); fromScroll(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
