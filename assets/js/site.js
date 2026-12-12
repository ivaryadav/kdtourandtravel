/* KD Tour And Travel — site behaviour
   - contact config (phone / WhatsApp) → activates call + WhatsApp CTAs
   - intro hand-off, header state, mobile menu
   - hero video (desktop / mobile source, data-saver + reduced-motion aware)
   - GSAP + ScrollTrigger motion (progressive enhancement)
   - booking enquiry → WhatsApp (or prepared message if no number configured) */
(function () {
  'use strict';

  var root = document.documentElement;
  var cfg = window.KD_CONFIG || {};
  var digits = function (s) { return String(s || '').replace(/[^\d]/g, ''); };
  var phone = digits(cfg.phone);
  var whatsapp = digits(cfg.whatsapp || cfg.phone);
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var saveData = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');

  /* ---------- Contact wiring ---------- */
  function waLink(text) {
    return 'https://wa.me/' + whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  document.querySelectorAll('[data-call]').forEach(function (el) {
    if (phone) {
      el.setAttribute('href', 'tel:+' + (phone.length === 10 ? '91' + phone : phone));
      var label = el.querySelector('[data-call-label]');
      if (label && cfg.phoneDisplay) label.textContent = 'Call ' + cfg.phoneDisplay;
    } else {
      el.setAttribute('href', '#contact');
    }
  });
  document.querySelectorAll('[data-wa]').forEach(function (el) {
    if (whatsapp) {
      el.setAttribute('href', waLink(el.getAttribute('data-wa') || 'Hello KD Tour And Travel, I would like to enquire about a trip.'));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    } else {
      el.hidden = true;
    }
  });
  document.querySelectorAll('[data-phone-text]').forEach(function (el) {
    if (cfg.phoneDisplay || phone) el.textContent = cfg.phoneDisplay || ('+' + phone);
  });
  if (phone || whatsapp) document.querySelectorAll('[data-contact-pending]').forEach(function (el) { el.hidden = true; });
  else document.querySelectorAll('[data-contact-live]').forEach(function (el) { el.hidden = true; });

  var mobileBar = document.querySelector('.mobile-bar');
  if (mobileBar) {
    var visibleBtns = Array.prototype.filter.call(mobileBar.children, function (c) { return !c.hidden; }).length;
    mobileBar.style.setProperty('--cols', visibleBtns);
  }
  var floatBtn = document.querySelector('.float-cta');
  if (floatBtn && whatsapp) {
    floatBtn.classList.add('float-cta--wa');
    floatBtn.setAttribute('href', waLink('Hello KD Tour And Travel, I would like to enquire about a trip.'));
    floatBtn.setAttribute('target', '_blank');
    floatBtn.setAttribute('rel', 'noopener');
    floatBtn.setAttribute('aria-label', 'Chat with KD Tour And Travel on WhatsApp');
    floatBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>';
  }

  /* ---------- Missing supplied photographs → elegant fallback ---------- */
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    var mark = function () { var card = img.closest('.place, .tour'); if (card) card.classList.add('is-missing'); };
    if (img.complete && img.naturalWidth === 0) mark();
    img.addEventListener('error', mark);
  });

  /* ---------- Intro ---------- */
  var introSkipped = root.classList.contains('no-intro');
  var introDuration = introSkipped ? 0 : (reduceMotion ? 0.6 : 1.75);
  if (!introSkipped) {
    setTimeout(function () {
      var intro = document.getElementById('intro');
      if (intro) intro.remove();
    }, introDuration * 1000 + 900);
  }

  /* ---------- Header + mobile menu ---------- */
  var header = document.querySelector('.header');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    var menuOpen = root.classList.contains('menu-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 600 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove('is-hidden');
    var past = y > window.innerHeight * 0.75;
    if (floatBtn) floatBtn.classList.toggle('is-visible', past);
    if (mobileBar) mobileBar.classList.toggle('is-visible', past);
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) header.classList.remove('is-hidden');
  }
  toggle.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Active nav link
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var t = document.querySelector(l.getAttribute('href')); if (t) io.observe(t); });
  }

  /* ---------- Hero video ---------- */
  var video = document.querySelector('.hero__media video');
  if (video && !reduceMotion && !saveData) {
    var mobile = window.matchMedia('(max-width: 680px) and (orientation: portrait)').matches;
    var src = mobile ? video.getAttribute('data-src-mobile') : video.getAttribute('data-src-desktop');
    var start = function () {
      video.src = src;
      video.muted = true;
      video.addEventListener('playing', function () { video.classList.add('is-playing'); }, { once: true });
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked: poster stays */ });
    };
    // Load after first paint so the poster (LCP) is never delayed.
    if (document.readyState === 'complete') setTimeout(start, 150);
    else window.addEventListener('load', function () { setTimeout(start, 150); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) video.pause(); else if (video.src) video.play().catch(function () {});
    });
  }

  /* ---------- Booking ---------- */
  var form = document.getElementById('bookingForm');
  var status = document.getElementById('bookingStatus');
  var dateInput = form.querySelector('input[name="date"]');
  var now = new Date();
  dateInput.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];

  var vehicleSelect = form.querySelector('select[name="vehicle"]');
  var isoDay = function (offset) { var d = new Date(); d.setDate(d.getDate() + offset); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0]; };

  /* ---- Travel date: friendly label + quick chips + native picker ---- */
  var dateText = form.querySelector('[data-date-text]');
  var chips = form.querySelectorAll('.chip[data-day]');
  function syncDate() {
    var v = dateInput.value;
    chips.forEach(function (c) { c.classList.toggle('is-active', v && v === isoDay(+c.getAttribute('data-day'))); });
    dateText.parentNode.classList.toggle('has-value', !!v);
    if (!v) { dateText.textContent = 'Choose a date'; return; }
    var d = new Date(v + 'T00:00:00');
    var rel = v === isoDay(0) ? 'Today · ' : v === isoDay(1) ? 'Tomorrow · ' : '';
    var parts = [d.toLocaleDateString('en-IN', { weekday: 'short' }), d.getDate(), d.toLocaleDateString('en-IN', { month: 'short' })];
    if (d.getFullYear() !== new Date().getFullYear()) parts.push(d.getFullYear());
    dateText.textContent = rel + parts.join(' ');
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { dateInput.value = isoDay(+c.getAttribute('data-day')); syncDate(); }); });
  dateInput.addEventListener('change', syncDate);
  dateInput.addEventListener('input', syncDate);
  dateInput.addEventListener('click', function () { try { dateInput.showPicker(); } catch (e) {} });
  syncDate();

  /* ---- Pickup ⇄ drop swap ---- */
  var pickup = form.querySelector('input[name="pickup"]'), drop = form.querySelector('input[name="drop"]');
  var swapBtn = form.querySelector('.route__swap');
  if (swapBtn) swapBtn.addEventListener('click', function () {
    var t = pickup.value; pickup.value = drop.value; drop.value = t;
    swapBtn.classList.remove('is-spun'); void swapBtn.offsetWidth; swapBtn.classList.add('is-spun');
  });

  /* ---- Passenger stepper (desktop) ---- */
  var paxInput = form.querySelector('input[name="passengers"]');
  var paxNum = form.querySelector('[data-pax]'), paxWord = form.querySelector('[data-pax-word]');
  var pax = 2;
  function setPax(n) {
    pax = Math.max(1, Math.min(26, n));
    paxNum.textContent = pax; paxWord.textContent = pax === 1 ? 'Passenger' : 'Passengers';
    paxInput.value = pax + ' ' + paxWord.textContent;
    form.querySelector('[data-step="-1"]').disabled = pax <= 1;
    form.querySelector('[data-step="1"]').disabled = pax >= 26;
  }
  form.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { setPax(pax + +b.getAttribute('data-step')); }); });
  if (paxInput) setPax(2);

  /* ---- Vehicle picker: bottom sheet on phones, popover on desktop ---- */
  var vBtn = document.getElementById('f-vehicle-btn');
  var vName = form.querySelector('[data-vname]'), vSeats = form.querySelector('[data-vseats]'), vThumb = form.querySelector('[data-vthumb]');
  var thumbHTML = function (opt) {
    if (opt.dataset.img) return '<img src="assets/img/fleet/' + opt.dataset.img + '-560.webp" alt="" width="64" height="44" loading="lazy" decoding="async">';
    return '<svg aria-hidden="true"><use href="#' + (opt.hasAttribute('data-lux') ? 'i-crown' : 'i-car') + '"/></svg>';
  };
  function syncVehicle() {
    var opt = vehicleSelect.selectedOptions[0];
    vName.textContent = opt.value; vSeats.textContent = opt.dataset.seats || '';
    vThumb.innerHTML = thumbHTML(opt);
    vThumb.classList.toggle('is-lux', opt.hasAttribute('data-lux'));
  }
  var sheet = document.createElement('div');
  sheet.className = 'vsheet'; sheet.hidden = true;
  sheet.innerHTML = '<div class="vsheet__backdrop" data-close></div><div class="vsheet__panel" role="dialog" aria-modal="true" aria-labelledby="vsheet-title"><div class="vsheet__grip" aria-hidden="true"></div><div class="vsheet__head"><h3 id="vsheet-title">Choose your vehicle</h3><button type="button" class="vsheet__close" data-close aria-label="Close">×</button></div><div class="vsheet__list" role="listbox" aria-labelledby="vsheet-title" tabindex="-1"></div></div>';
  document.body.appendChild(sheet);
  var list = sheet.querySelector('.vsheet__list');
  var optEls = [];
  Array.from(vehicleSelect.children).forEach(function (node) {
    var opts = node.tagName === 'OPTGROUP' ? Array.from(node.children) : [node];
    var label = node.tagName === 'OPTGROUP' ? node.label : node.dataset.group;
    if (label) { var g = document.createElement('div'); g.className = 'vsheet__group'; g.textContent = label; list.appendChild(g); }
    opts.forEach(function (opt) {
      var el = document.createElement('div');
      el.className = 'vopt' + (opt.hasAttribute('data-lux') ? ' vopt--lux' : '');
      el.setAttribute('role', 'option'); el.tabIndex = -1; el.dataset.value = opt.value;
      el.innerHTML = '<span class="vopt__thumb">' + thumbHTML(opt) + '</span><span class="vopt__text"><b></b><small></small></span><svg class="vopt__check" aria-hidden="true"><use href="#i-check"/></svg>';
      el.querySelector('b').textContent = opt.value; el.querySelector('small').textContent = opt.dataset.seats || '';
      el.addEventListener('click', function () { choose(opt.value); });
      list.appendChild(el); optEls.push(el);
    });
  });
  var mqSheet = window.matchMedia('(max-width: 680px)');
  function openSheet() {
    optEls.forEach(function (el) { el.setAttribute('aria-selected', el.dataset.value === vehicleSelect.value); });
    sheet.hidden = false;
    sheet.classList.toggle('is-popover', !mqSheet.matches);
    if (!mqSheet.matches) {
      var r = vBtn.getBoundingClientRect();
      var panel = sheet.querySelector('.vsheet__panel');
      var below = window.innerHeight - r.bottom - 16;
      panel.style.width = Math.max(r.width, 340) + 'px';
      var pw = Math.max(r.width, 340);
      panel.style.left = Math.max(16, Math.min(r.right - pw, window.innerWidth - pw - 16)) + 'px';
      if (below > 240 || below > r.top) { panel.style.top = (r.bottom + 8) + 'px'; panel.style.bottom = 'auto'; panel.style.maxHeight = Math.min(460, below) + 'px'; }
      else { panel.style.top = 'auto'; panel.style.bottom = (window.innerHeight - r.top + 8) + 'px'; panel.style.maxHeight = Math.min(460, r.top - 16) + 'px'; }
    } else {
      sheet.querySelector('.vsheet__panel').removeAttribute('style');
      root.classList.add('sheet-open');
    }
    requestAnimationFrame(function () { sheet.classList.add('is-open'); });
    vBtn.setAttribute('aria-expanded', 'true');
    var cur = optEls.find(function (el) { return el.dataset.value === vehicleSelect.value; }) || optEls[0];
    setTimeout(function () { cur.focus({ preventScroll: true }); cur.scrollIntoView({ block: 'nearest' }); }, mqSheet.matches ? 260 : 30);
  }
  function closeSheet(refocus) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    root.classList.remove('sheet-open');
    vBtn.setAttribute('aria-expanded', 'false');
    setTimeout(function () { sheet.hidden = true; }, reduceMotion ? 0 : 280);
    if (refocus !== false) vBtn.focus({ preventScroll: true });
  }
  function choose(value) {
    vehicleSelect.value = value; syncVehicle();
    vBtn.classList.remove('is-picked'); void vBtn.offsetWidth; vBtn.classList.add('is-picked');
    closeSheet();
  }
  vBtn.addEventListener('click', function () { sheet.hidden ? openSheet() : closeSheet(); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  sheet.addEventListener('keydown', function (e) {
    var i = optEls.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = optEls[Math.max(0, Math.min(optEls.length - 1, (i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1))))]; n.focus(); n.scrollIntoView({ block: 'nearest' }); }
    else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) { e.preventDefault(); choose(optEls[i].dataset.value); }
    else if (e.key === 'Tab') { e.preventDefault(); }
  });
  window.addEventListener('resize', function () { if (!sheet.hidden && !mqSheet.matches) closeSheet(false); });
  window.addEventListener('scroll', function () { if (!sheet.hidden && !mqSheet.matches) closeSheet(false); }, { passive: true });
  // swipe down to dismiss on phones
  (function () {
    var panel = sheet.querySelector('.vsheet__panel'), y0 = null, dy = 0;
    panel.addEventListener('touchstart', function (e) { if (list.scrollTop > 0 && !e.target.closest('.vsheet__head,.vsheet__grip')) return; y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
    panel.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); panel.style.transform = 'translateY(' + dy + 'px)'; panel.style.transition = 'none'; }, { passive: true });
    panel.addEventListener('touchend', function () { if (y0 === null) return; panel.style.transition = ''; panel.style.transform = ''; if (dy > 90) closeSheet(); y0 = null; });
  })();
  vehicleSelect.addEventListener('change', syncVehicle);
  syncVehicle();

  // "Book this vehicle" buttons prefill the vehicle picker
  document.querySelectorAll('[data-vehicle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      vehicleSelect.value = btn.getAttribute('data-vehicle'); syncVehicle();
      setTimeout(function () { form.querySelector('input[name="name"]').focus({ preventScroll: true }); }, 700);
    });
  });
  document.querySelectorAll('[data-destination]').forEach(function (btn) {
    btn.addEventListener('click', function () { drop.value = btn.getAttribute('data-destination'); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var d = Object.fromEntries(new FormData(form).entries());
    var deskFields = !!form.querySelector('.field--desk').offsetParent;
    var msg = [
      'Hello KD Tour And Travel, I would like to enquire about a taxi booking.',
      'Name: ' + d.name,
      'Mobile: ' + d.phone,
      'Pickup: ' + d.pickup,
      'Drop: ' + d.drop,
      'Date: ' + new Date(d.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }),
      deskFields ? 'Time: ' + (d.time || 'Not specified') : null,
      deskFields ? 'Passengers: ' + d.passengers : null,
      'Vehicle: ' + d.vehicle
    ].filter(Boolean).join('\n');

    if (whatsapp) {
      window.open(waLink(msg), '_blank', 'noopener');
      status.innerHTML = '<h3>Opening WhatsApp…</h3><p>Your enquiry has been prepared. Send it in WhatsApp and our team will confirm your ride.</p>';
      status.classList.add('is-visible');
      return;
    }
    status.innerHTML = '';
    var h = document.createElement('h3'); h.textContent = 'Your enquiry is ready';
    var p = document.createElement('p'); p.textContent = 'Online sending is being set up. Please share these details with Arvind Singh at our Nadesar office, or copy them for later.';
    var pre = document.createElement('pre'); pre.textContent = msg;
    var actions = document.createElement('div'); actions.className = 'status-actions';
    var copy = document.createElement('button'); copy.type = 'button'; copy.className = 'btn btn--sm'; copy.textContent = 'Copy details';
    copy.addEventListener('click', function () {
      (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(function () { copy.textContent = 'Copied ✓'; }, function () { copy.textContent = 'Select & copy above'; });
    });
    var contact = document.createElement('a'); contact.href = '#contact'; contact.className = 'btn btn--sm btn--outline'; contact.textContent = 'View office address';
    actions.append(copy, contact);
    status.append(h, p, pre, actions);
    status.classList.add('is-visible');
    status.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  });

  /* ---------- Swipe rails: dots + hint for mobile carousels ---------- */
  (function () {
    var mq = window.matchMedia('(max-width: 680px)');
    document.querySelectorAll('[data-rail]').forEach(function (host) {
      var sel = host.getAttribute('data-rail');
      var track = sel ? host.querySelector(sel) : host;
      if (!track) return;
      var items = Array.from(track.children);
      if (items.length < 2) return;
      var ui = document.createElement('div'); ui.className = 'rail-ui';
      var dots = document.createElement('div'); dots.className = 'rail-ui__dots';
      items.forEach(function (item, i) {
        var d = document.createElement('button'); d.type = 'button'; d.className = 'rail-ui__dot';
        d.setAttribute('aria-label', 'Show item ' + (i + 1) + ' of ' + items.length);
        d.addEventListener('click', function () { track.scrollTo({ left: item.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0), behavior: reduceMotion ? 'auto' : 'smooth' }); });
        dots.appendChild(d);
      });
      var hint = document.createElement('span'); hint.className = 'rail-ui__hint';
      hint.innerHTML = '<span>Swipe</span><svg aria-hidden="true"><use href="#i-arrow"/></svg>';
      ui.append(dots, hint);
      host.after(ui);
      var raf = 0;
      function update() {
        raf = 0;
        if (!mq.matches) return;
        var left = track.scrollLeft, best = 0, bestD = Infinity;
        items.forEach(function (it, i) { var d = Math.abs(it.offsetLeft - track.offsetLeft - left - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0)); if (d < bestD) { bestD = d; best = i; } });
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
        dots.childNodes.forEach(function (d, i) { d.classList.toggle('is-active', i === best); });
        hint.style.opacity = best === items.length - 1 ? '0' : '';
      }
      track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
      (mq.addEventListener ? mq.addEventListener('change', update) : mq.addListener(update));
      update();
    });
  })();

  /* ---------- Typewriter headline ----------
     Reads whatever text is in the <h1> (any wording, any length, <em> kept),
     splits it into characters that already occupy their final space, so the
     layout never shifts or re-wraps while typing. Speed scales with length. */
  function typeHeadline(h1, tl, at) {
    if (!h1) return;
    var lines = h1.querySelectorAll('.line__inner');
    if (!lines.length) return;
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());

    // Optional rotating keyword: <span data-rotate="Kashi.|Ayodhya.|…">Kashi.</span>
    var rot = h1.querySelector('[data-rotate]');
    var words = rot ? rot.getAttribute('data-rotate').split('|').map(function (w) { return w.trim(); }).filter(Boolean) : [];
    var live = null;
    if (rot && words.length > 1) {
      rot.classList.add('tw-rotate');
      rot.textContent = '';
      words.forEach(function (w) { var g = document.createElement('span'); g.className = 'tw-ghost'; g.setAttribute('aria-hidden', 'true'); g.textContent = w; rot.appendChild(g); });
      live = document.createElement('span'); live.className = 'tw-live'; live.textContent = words[0]; rot.appendChild(live);
    }

    function splitInto(text, target, list) {
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { target.appendChild(document.createTextNode(' ')); return; }
        var word = document.createElement('span'); word.className = 'tw-word';
        Array.from(part).forEach(function (c) {
          var ch = document.createElement('span'); ch.className = 'tw-char'; ch.textContent = c;
          word.appendChild(ch); list.push(ch);
        });
        target.appendChild(word);
      });
    }

    var chars = [];
    lines.forEach(function (line) {
      var walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentNode.closest('.tw-ghost') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
      var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        splitInto(node.textContent, frag, chars);
        node.parentNode.replaceChild(frag, node);
      });
      chars.push(null); // line break marker -> pause
      line.setAttribute('aria-hidden', 'true');
    });

    var caret = document.createElement('span'); caret.className = 'tw-caret'; caret.setAttribute('aria-hidden', 'true');
    var IN = function () { return { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }; };
    gsap.set(lines, { opacity: 1 });
    gsap.set(chars.filter(Boolean), { opacity: 0, y: '0.14em' });

    var count = chars.filter(Boolean).length;
    var step = Math.min(0.075, Math.max(0.028, 2.1 / count)); // ~2s total, whatever the length
    var t = at;
    var place = function (el) { el.after(caret); };
    var first = chars[0];
    if (first) tl.call(function () { first.before(caret); }, null, Math.max(0, t - 0.35));
    chars.forEach(function (ch) {
      if (!ch) { t += step * 5; return; }
      tl.to(ch, IN(), t).call(place, [ch], t);
      t += step * (/[.,!?;:]/.test(ch.textContent) ? 3 : 1);
    });
    tl.call(function () { caret.classList.add('is-idle'); }, null, t)
      .set(chars.filter(Boolean), { clearProps: 'transform' }, t + 0.5);

    if (!live) {
      tl.to(caret, { opacity: 0, duration: 0.6, ease: 'power1.out', onComplete: function () { caret.remove(); } }, t + 2.4);
      return;
    }

    // Keyword loop: soft backspace, then type the next word. Paused while the hero is off-screen.
    var idx = 0, loop = null, visible = true;
    function cycle() {
      var old = Array.from(live.querySelectorAll('.tw-char'));
      var next = words[(idx = (idx + 1) % words.length)];
      loop = gsap.timeline({ delay: 2.6, onComplete: cycle });
      loop.call(function () { caret.classList.remove('is-idle'); var last = old[old.length - 1]; if (last) last.after(caret); });
      old.slice().reverse().forEach(function (ch, i) {
        loop.to(ch, { opacity: 0, y: '-0.08em', duration: 0.16, ease: 'power1.in', onComplete: function () { ch.before(caret); ch.remove(); } }, 0.12 + i * 0.045);
      });
      var tt = 0.12 + old.length * 0.045 + 0.25;
      loop.call(function () {
        live.querySelectorAll('.tw-word').forEach(function (w) { w.remove(); });
        live.textContent = '';
        var fresh = []; splitInto(next, live, fresh);
        gsap.set(fresh, { opacity: 0, y: '0.14em' });
        live.prepend(caret);
        var typeTl = gsap.timeline();
        fresh.forEach(function (ch, i) {
          var at = i * step * (i && /[.,!?;:]/.test(fresh[i - 1].textContent) ? 3 : 1);
          typeTl.to(ch, IN(), at).call(place, [ch], at);
        });
        typeTl.call(function () { caret.classList.add('is-idle'); }, null, '+=0.1');
      }, null, tt);
      loop.to({}, { duration: next.length * step + 0.5 });
      if (!visible) loop.pause();
    }
    tl.call(function () { var c = live.querySelectorAll('.tw-char'); if (c.length) c[c.length - 1].after(caret); cycle(); }, null, t + 0.2);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (loop) visible ? loop.resume() : loop.pause();
      }).observe(h1);
    }
  }


  /* ---------- Motion (GSAP) ---------- */
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  if (!gsap || !ST || reduceMotion) {
    root.classList.remove('motion');
    return;
  }
  window.__kdMotion = true;
  gsap.registerPlugin(ST);
  gsap.defaults({ ease: 'power3.out' });

  // Hero entrance — starts as the intro hands off
  var heroTl = gsap.timeline({ delay: introSkipped ? 0.1 : introDuration - 0.15 });
  heroTl
    .fromTo('.hero__media', { scale: 1.14 }, { scale: 1, duration: 2.4, ease: 'power2.out' }, 0)
    .fromTo('.hero [data-hero-fade]', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.35)
    .fromTo('.hero [data-hero-rise]', { y: 14 }, { y: 0, duration: 1.1, ease: 'power3.out' }, 0.3)
    .from('.header__inner', { y: -24, opacity: 0, duration: 0.9, clearProps: 'transform,opacity' }, 0.2)
    .from('.booking__card', { y: 50, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0.7);

  typeHeadline(document.querySelector('.hero h1'), heroTl, 0.15);

  // Hero parallax on scroll
  gsap.to('.hero__media', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content', { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });

  // Generic reveals
  ST.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.09, overwrite: true }); }
  });

  // Image curtain reveals with a gentle settle
  gsap.utils.toArray('[data-reveal-media]').forEach(function (el) {
    var img = el.querySelector('img');
    var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    tl.to(el, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'expo.inOut' });
    if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1.02, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 0.1);
  });

  // Parallax images
  gsap.utils.toArray('[data-parallax]').forEach(function (el) {
    var amt = parseFloat(el.getAttribute('data-parallax')) || 10;
    gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Recalculate after fonts/images settle
  window.addEventListener('load', function () { ST.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
