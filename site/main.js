/* Star Fencing & Landscaping
   Interaction layer. Reveal behaviour ported from the Harmone teardown:
   per-character / per-word split, then opacity .001 -> 1 with a blur burn-off. */

// Paste the Apps Script URL here after running Skill 03 (Form Backend Setup)
const ENDPOINT = '';

(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------- Split text for reveals */

  function split(el) {
    const mode = el.dataset.split;
    const text = el.textContent;
    el.textContent = '';

    if (mode === 'chars') {
      // Wrap each word so lines never break mid-word, then each character inside it.
      text.split(' ').forEach(function (word, wi, all) {
        const holder = document.createElement('span');
        holder.className = 'word';
        holder.style.whiteSpace = 'nowrap';
        word.split('').forEach(function (ch) {
          const s = document.createElement('span');
          s.className = 'word';
          s.textContent = ch;
          holder.appendChild(s);
        });
        el.appendChild(holder);
        if (wi < all.length - 1) el.appendChild(document.createTextNode(' '));
      });
    } else {
      text.split(' ').forEach(function (word, wi, all) {
        const s = document.createElement('span');
        s.className = 'word';
        s.textContent = word;
        el.appendChild(s);
        if (wi < all.length - 1) el.appendChild(document.createTextNode(' '));
      });
    }

    // Stagger index drives transition-delay in CSS
    Array.prototype.forEach.call(el.querySelectorAll('.word'), function (s, i) {
      if (!s.querySelector('.word')) s.style.setProperty('--i', i);
    });
  }

  document.querySelectorAll('[data-split]').forEach(split);

  /* ------------------------------------------------- Reveal on scroll */

  const targets = document.querySelectorAll('.reveal, .up, .pop, .frame');

  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    // Give grouped siblings an increasing stagger index
    document.querySelectorAll('.grid, .stats, .hero__actions').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty('--i', i);
      });
    });

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });

    targets.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------- Header entry */

  // setTimeout rather than rAF: rAF is throttled off in a background tab,
  // which would leave the header parked off-screen until the tab is focused.
  const header = document.querySelector('.header');
  if (header) window.setTimeout(function () { header.classList.add('is-in'); }, 60);

  // Safety net: if the observer has not reported anything shortly after load
  // (background tab, no compositing), reveal whatever is already in view.
  window.addEventListener('load', function () {
    window.setTimeout(function () {
      let anyRevealed = false;
      targets.forEach(function (el) { if (el.classList.contains('is-in')) anyRevealed = true; });
      if (anyRevealed) return;
      targets.forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
      });
    }, 400);
  });

  /* ------------------------------------------------- Mobile nav */

  const burger = document.querySelector('.burger');
  const mobilenav = document.getElementById('mobilenav');

  if (burger && mobilenav) {
    function setMenu(open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobilenav.classList.toggle('is-open', open);
      // The overlay is full screen, so stop the page scrolling behind it
      document.body.classList.toggle('nav-open', open);
    }

    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    mobilenav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobilenav.classList.contains('is-open')) {
        setMenu(false);
        burger.focus();
      }
    });

    // Leaving the mobile breakpoint with the menu open would lock scrolling
    window.addEventListener('resize', function () {
      if (window.innerWidth > 999 && mobilenav.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ------------------------------------------------- Slider
     Scroll-snap track plus arrows and pointer drag, the same behaviour as
     Harmone's slideshow without pulling in a carousel library. */

  document.querySelectorAll('[data-slider]').forEach(function (root) {
    const track = root.querySelector('[data-slider-track]');
    const prev  = root.querySelector('[data-slider-prev]');
    const next  = root.querySelector('[data-slider-next]');
    if (!track) return;

    function step() {
      const slide = track.querySelector('.slide');
      if (!slide) return track.clientWidth;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 20;
      return slide.getBoundingClientRect().width + gap;
    }

    function sync() {
      const max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    }

    function nudge(dir) {
      track.scrollBy({ left: dir * step(), behavior: 'smooth' });
      // Do not rely solely on the scroll event to refresh the arrows
      window.setTimeout(sync, 60);
      window.setTimeout(sync, 500);
    }
    if (prev) prev.addEventListener('click', function () { nudge(-1); });
    if (next) next.addEventListener('click', function () { nudge(1); });

    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();

    // Pointer drag
    let down = false, startX = 0, startScroll = 0, moved = 0;

    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return; // native touch scrolling is better
      down = true; moved = 0;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      track.setPointerCapture(e.pointerId);
    });

    track.addEventListener('pointermove', function (e) {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !track.classList.contains('is-dragging')) track.classList.add('is-dragging');
      moved = Math.abs(dx);
      track.scrollLeft = startScroll - dx;
    });

    function release(e) {
      if (!down) return;
      down = false;
      track.classList.remove('is-dragging');
      if (e && e.pointerId != null && track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
      sync();
    }
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);
    track.addEventListener('lostpointercapture', release);

    // Swallow the click that ends a drag so cards do not fire links
    track.addEventListener('click', function (e) {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; }
    }, true);
  });

  /* ------------------------------------------------- Before / after */

  document.querySelectorAll('.ba__frame').forEach(function (frame) {
    const range = frame.querySelector('.ba__range');
    if (!range) return;
    const paint = function () { frame.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', paint);
    paint();
  });

  /* ------------------------------------------------- Wizard form */

  const form = document.getElementById('quoteForm');
  if (!form) return;

  const panels    = Array.from(form.querySelectorAll('.step-panel'));
  const bars      = Array.from(form.querySelectorAll('.wizard__bar span'));
  const countEl   = document.getElementById('stepCount');
  const backBtn   = document.getElementById('backBtn');
  const nextBtn   = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');
  const errorEl   = document.getElementById('formError');
  const okEl      = document.getElementById('formOk');
  const badEl     = document.getElementById('formBad');

  const answers = { service: '', area: '', timing: '' };
  let current = 0;

  function render() {
    panels.forEach(function (p, i) { p.classList.toggle('is-active', i === current); });
    bars.forEach(function (b, i) {
      b.classList.toggle('is-done', i < current);
      b.classList.toggle('is-now', i === current);
    });
    countEl.textContent = 'Step ' + (current + 1) + ' of ' + panels.length;
    backBtn.hidden = current === 0;
    const last = current === panels.length - 1;
    nextBtn.hidden = last;
    submitBtn.hidden = !last;
    errorEl.textContent = '';
  }

  form.querySelectorAll('.choice').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const field = btn.dataset.field;
      const value = btn.dataset.value;

      form.querySelectorAll('.choice[data-field="' + field + '"]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      answers[field] = value;

      if (field === 'area') {
        const areaInput = document.getElementById('area');
        if (areaInput) areaInput.value = value;
      }

      if (current < panels.length - 1) {
        window.setTimeout(function () {
          current += 1;
          render();
          panels[current].querySelector('h2').scrollIntoView({ block: 'nearest' });
        }, 180);
      }
    });
  });

  const areaInput = document.getElementById('area');
  if (areaInput) {
    areaInput.addEventListener('input', function () {
      answers.area = areaInput.value.trim();
      form.querySelectorAll('.choice[data-field="area"]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.value === areaInput.value.trim()));
      });
    });
  }

  function validateStep() {
    if (current === 0 && !answers.service) return 'Please choose what you need help with.';
    if (current === 1 && !answers.area)    return 'Please tell us the town, village or postcode.';
    if (current === 2 && !answers.timing)  return 'Please choose roughly when you would like the work done.';
    return '';
  }

  nextBtn.addEventListener('click', function () {
    const problem = validateStep();
    if (problem) { errorEl.textContent = problem; return; }
    current = Math.min(current + 1, panels.length - 1);
    render();
  });

  backBtn.addEventListener('click', function () {
    current = Math.max(current - 1, 0);
    render();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name  = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();

    if (!name)  { errorEl.textContent = 'Please tell us your name.';  return; }
    if (!phone) { errorEl.textContent = 'Please add a phone number.'; return; }
    if (!email || email.indexOf('@') < 1) {
      errorEl.textContent = 'Please add a valid email address.';
      return;
    }

    const payload = {
      service: answers.service,
      area:    answers.area,
      timing:  answers.timing,
      name:    name,
      phone:   phone,
      email:   email,
      message: document.getElementById('message').value.trim(),
      page:    window.location.href
    };

    errorEl.textContent = '';
    submitBtn.disabled = true;
    submitBtn.querySelectorAll('.btn__labels span').forEach(function (s) { s.textContent = 'Sending...'; });

    if (!ENDPOINT) {
      // No backend wired up yet. Skill 03 fills in ENDPOINT above.
      submitBtn.disabled = false;
      submitBtn.querySelectorAll('.btn__labels span').forEach(function (s) { s.textContent = 'Send my details'; });
      errorEl.textContent = 'The form is not connected yet. Please call 07767 464 143 for now.';
      console.warn('Star Fencing: ENDPOINT is empty. Run Skill 03 to wire up the form.', payload);
      return;
    }

    fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(payload) })
      .then(function (res) {
        if (!res.ok) throw new Error('Bad response');
        form.style.display = 'none';
        okEl.classList.add('is-shown');
        okEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function () {
        form.style.display = 'none';
        badEl.classList.add('is-shown');
        badEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
  });

  render();
})();
