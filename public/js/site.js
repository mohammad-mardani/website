/* mmardani.ir — progressive enhancement only. Every page works without JS. */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ theme */
  function setTheme(mode) {
    root.setAttribute('data-theme', mode);
    try { localStorage.setItem('mm-theme', mode); } catch (e) {}
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'light' ? '#f6f8fc' : '#070b14');
  }
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });

  /* -------------------------------------------------------------- mobile nav */
  var toggle = doc.querySelector('[data-nav-toggle]');
  var panel = doc.getElementById('mobile-nav');
  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        panel.hidden = true;
      }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) {
        toggle.setAttribute('aria-expanded', 'false');
        panel.hidden = true;
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------- sticky header */
  var header = doc.getElementById('site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------- parallax */
  var parallaxRoot = doc.querySelector('[data-parallax-root]');
  if (parallaxRoot && !reduce && window.matchMedia('(pointer:fine)').matches) {
    var items = [].slice.call(parallaxRoot.querySelectorAll('[data-parallax]'));
    var raf = null, tx = 0, ty = 0;
    parallaxRoot.addEventListener('pointermove', function (e) {
      var r = parallaxRoot.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) / r.width;
      ty = (e.clientY - (r.top + r.height / 2)) / r.height;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    parallaxRoot.addEventListener('pointerleave', function () {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    function apply() {
      raf = null;
      items.forEach(function (el) {
        var f = parseFloat(el.getAttribute('data-parallax')) || 6;
        el.style.transform = 'translate3d(' + (-tx * f).toFixed(2) + 'px,' + (-ty * f).toFixed(2) + 'px,0)';
      });
    }
  }

  /* ------------------------------------------------------------------ reveal */
  var reveals = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && reveals.length) {
    if (reduce) {
      [].forEach.call(reveals, function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      [].forEach.call(reveals, function (el) { io.observe(el); });
    }
  } else {
    [].forEach.call(reveals, function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------- form submission */
  function setStatus(form, message, kind) {
    var el = form.querySelector('.form-status');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', kind === 'error');
    el.classList.toggle('is-success', kind === 'success');
  }
  function busy(btn, on) {
    if (!btn) return;
    if (on) {
      btn.dataset.label = btn.innerHTML;
      btn.classList.add('is-loading');
      btn.innerHTML = '<span>…</span>';
    } else {
      btn.classList.remove('is-loading');
      if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
    }
  }

  function attach(form, endpoint, successMessage) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var email = form.querySelector('input[type="email"]');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
        setStatus(form, form.dataset.invalidEmail || successMessage.invalid, 'error');
        email.focus();
        return;
      }
      busy(btn, true);
      fetch(endpoint, {
        method: 'POST',
        headers: { 'X-Requested-With': 'fetch' },
        body: new FormData(form)
      })
        .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); })
        .then(function (data) {
          busy(btn, false);
          if (data && data.ok) {
            setStatus(form, data.message || successMessage.ok, 'success');
            form.reset();
            if (data.redirect) window.location.href = data.redirect;
          } else {
            setStatus(form, (data && data.message) || successMessage.error, 'error');
          }
        })
        .catch(function () {
          busy(btn, false);
          setStatus(form, successMessage.error, 'error');
        });
    });
  }

  [].forEach.call(doc.querySelectorAll('[data-newsletter-form]'), function (form) {
    attach(form, '/api/newsletter/subscribe', {
      ok: form.dataset.lang === 'fa' ? 'ایمیل تأیید برای شما ارسال شد. صندوق خود را ببینید.' : 'Check your inbox — a confirmation email is on its way.',
      invalid: form.dataset.lang === 'fa' ? 'نشانی ایمیل درست نیست.' : 'That email address does not look right.',
      error: form.dataset.lang === 'fa' ? 'ثبت نشد. لطفاً بعداً تلاش کنید.' : 'Could not subscribe. Please try again.'
    });
  });

  [].forEach.call(doc.querySelectorAll('[data-contact-form]'), function (form) {
    attach(form, '/api/contact', {
      ok: form.dataset.lang === 'fa' ? 'پیام شما ارسال شد. سپاسگزارم.' : 'Message sent. Thank you.',
      invalid: form.dataset.lang === 'fa' ? 'نشانی ایمیل درست نیست.' : 'That email address does not look right.',
      error: form.dataset.lang === 'fa' ? 'ارسال نشد. لطفاً بعداً تلاش کنید.' : 'Could not send. Please try again.'
    });
  });

  /* --------------------------------------------------------------- copy link */
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy-link]');
    if (!btn) return;
    var label = btn.querySelector('span');
    var original = label ? label.textContent : '';
    var url = window.location.href;
    var done = function () {
      if (label) label.textContent = btn.getAttribute('data-copied-label') || 'Copied';
      setTimeout(function () { if (label) label.textContent = original; }, 1800);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(done, done);
    } else {
      var ta = doc.createElement('textarea');
      ta.value = url; doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy'); } catch (err) {}
      doc.body.removeChild(ta);
      done();
    }
  });

  /* ------------------------------------------------------------ toc scrollspy */
  var tocLinks = [].slice.call(doc.querySelectorAll('.toc a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    var headings = tocLinks.map(function (a) {
      var id = decodeURIComponent(a.getAttribute('href').slice(1));
      var el = doc.getElementById(id);
      if (el) map[id] = a;
      return el;
    }).filter(Boolean);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = map[entry.target.id];
        if (!a) return;
        if (entry.isIntersecting) {
          tocLinks.forEach(function (l) { l.classList.remove('is-active'); });
          a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-90px 0px -70% 0px' });
    headings.forEach(function (h) { spy.observe(h); });
  }
})();
