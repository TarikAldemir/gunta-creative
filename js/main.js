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

/* ---------- Brief formu: "Brief gönder" düğmeleri açılır formu açar ---------- */
(function () {
  // Web3Forms erişim anahtarı. guntacreative@gmail.com'a gelen anahtarı tırnakların arasına yapıştırın.
  // Anahtar girilene kadar form, ziyaretçinin e-posta programında dolu bir e-posta açar.
  var W3F_KEY = '844c707b-d5f1-4d4b-8084-2483a5668473';
  var MAIL = 'guntacreative@gmail.com';

  var dlg = document.getElementById('briefDialog');
  var form = document.getElementById('briefForm');
  var done = document.getElementById('bfDone');
  var status = document.getElementById('bfStatus');
  if (!dlg || !form || typeof dlg.showModal !== 'function') return;   // çok eski tarayıcıda düğmeler e-postaya gider
  var opener = null;

  function open(e) {
    e.preventDefault();
    opener = e.currentTarget;
    form.hidden = false; done.hidden = true; status.textContent = ''; status.className = 'bf-status';
    dlg.showModal();
    document.documentElement.classList.add('bf-lock');
    setTimeout(function () { var f = form.querySelector('input[name="name"]'); if (f) f.focus(); }, 60);
  }
  function close() { dlg.close(); }
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('bf-lock');
    if (opener) opener.focus();
  });
  document.querySelectorAll('[data-brief]').forEach(function (b) { b.addEventListener('click', open); });
  dlg.querySelectorAll('[data-brief-close]').forEach(function (b) { b.addEventListener('click', close); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });   // arka plana tıklayınca kapanır

  // kullanıcı düzeltmeye başlayınca hata işaretini kaldır
  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false');
    if (status.className.indexOf('err') > -1) { status.textContent = ''; status.className = 'bf-status'; }
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'consent' && status.className.indexOf('err') > -1) { status.textContent = ''; status.className = 'bf-status'; }
  });

  function values(name) { return [].map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; }).join(', '); }

  function validate() {
    var ok = true, first = null;
    ['name', 'email', 'message'].forEach(function (n) {
      var el = form.elements[n], v = el.value.trim();
      var bad = !v || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && !first) first = el;
      if (bad) ok = false;
    });
    if (!form.elements.consent.checked) { ok = false; if (!first) first = form.elements.consent; }
    if (!ok) {
      status.className = 'bf-status err';
      status.textContent = !form.elements.consent.checked && first === form.elements.consent ? 'Devam etmek için KVKK onay kutusunu işaretle.' : 'Yıldızlı alanları doldur; e-posta adresini kontrol et.';
      first.focus();
    }
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.elements.botcheck.checked) return;
    if (!validate()) return;
    var d = {
      name: form.elements.name.value.trim(), email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(), company: form.elements.company.value.trim(),
      services: values('services'), budget: values('budget'), timing: values('timing'),
      message: form.elements.message.value.trim()
    };
    var text = 'Ad soyad: ' + d.name + '\nE-posta: ' + d.email + '\nTelefon: ' + (d.phone || '-') + '\nŞirket / marka: ' + (d.company || '-') +
      '\nİhtiyaç: ' + (d.services || '-') + '\nBütçe: ' + (d.budget || '-') + '\nZaman: ' + (d.timing || '-') + '\n\nProje:\n' + d.message;

    if (!W3F_KEY || W3F_KEY.indexOf('BURAYA') === 0) {   // anahtar yokken: e-posta programını aç
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('GUNTA Brief - ' + d.name) + '&body=' + encodeURIComponent(text);
      status.className = 'bf-status'; status.textContent = 'E-posta programın açılıyor; Gönder demeyi unutma.';
      return;
    }
    var btn = form.querySelector('.bf-submit');
    btn.disabled = true; status.className = 'bf-status'; status.textContent = 'Gönderiliyor…';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: W3F_KEY, subject: 'Yeni brief: ' + d.name + (d.company ? ' / ' + d.company : ''), from_name: 'GUNTA web sitesi',
        'Ad soyad': d.name, email: d.email, 'Telefon': d.phone || '-', 'Şirket / marka': d.company || '-',
        'İhtiyaç': d.services || '-', 'Bütçe': d.budget || '-', 'Zaman': d.timing || '-', 'Proje': d.message
      })
    }).then(function (r) { return r.json(); }).then(function (res) {
      btn.disabled = false;
      if (res && res.success) { form.reset(); form.hidden = true; done.hidden = false; done.querySelector('button').focus(); }
      else throw new Error('fail');
    }).catch(function () {
      btn.disabled = false; status.className = 'bf-status err';
      status.innerHTML = 'Gönderilemedi. Lütfen tekrar dene ya da <a href="mailto:' + MAIL + '" style="text-decoration:underline">' + MAIL + '</a> adresine yaz.';
    });
  });
})();
