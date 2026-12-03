/* Hensley Auto Detailing */
(() => {
  const PHONE = '+18285452818';
  const PHONE_LABEL = '828-545-2818';
  const PRICES = {
    'Essential': 125, 'Premium': 220, 'Signature': 275,
    'Interior only': 70, 'Exterior only': 60
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const touch = matchMedia('(pointer: coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smsHref = body => `sms:${PHONE}${/iPhone|iPad|Mac/i.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(body)}`;

  /* plain text links get a starter message */
  $$('[data-sms]').forEach(a => a.href = smsHref("Hi! I'd like a quote for a detail."));

  /* header state */
  const top = $('.top');
  const onScroll = () => top.classList.toggle('is-scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* package picks preselect the form */
  const form = $('#qform');
  const setPkg = name => {
    const r = form.querySelector(`input[name="pkg"][value="${name}"]`);
    if (r) { r.checked = true; updateSum(); }
  };
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => {
    setPkg(a.dataset.pick);
    if (a.getAttribute('href') === '#packages') {
      const col = $(`.sheet th[data-col="${a.dataset.pick}"]`);
      if (col) { col.classList.add('is-flash'); setTimeout(() => col.classList.remove('is-flash'), 1600); }
    }
  }));

  /* quote summary */
  const sumPkg = $('#sumPkg'), sumPrice = $('#sumPrice');
  function updateSum() {
    const pkg = form.pkg.value;
    const size = form.size.value;
    const p = PRICES[pkg];
    sumPkg.textContent = pkg === 'Not sure yet' ? `Help me pick · ${size}` :
      `${pkg}${/only/.test(pkg) ? '' : ' detail'} · ${size}`;
    sumPrice.textContent = p ? `from $${p}` : 'we’ll recommend';
  }
  form.addEventListener('change', updateSum); updateSum();

  function buildMessage() {
    const f = form;
    const v = n => (f[n].value || '').trim();
    const pkg = v('pkg');
    const lines = [
      `Hi${v('name') ? `, this is ${v('name')}` : ''}. I'd like a quote from Hensley Auto Detailing.`,
      '',
      `Package: ${pkg}${PRICES[pkg] ? ` (from $${PRICES[pkg]})` : ''}`,
      `Vehicle: ${v('vehicle') || v('size')}${v('vehicle') ? ` (${v('size')})` : ''}`,
      `Condition: ${v('cond')}`
    ];
    if (v('town')) lines.push(`Location: ${v('town')}`);
    if (v('day')) {
      const d = new Date(v('day') + 'T12:00:00');
      lines.push(`Preferred day: ${d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`);
    }
    if (v('notes')) lines.push(`Notes: ${v('notes')}`);
    lines.push('', "I'll send a photo of the vehicle too.");
    return lines.join('\n');
  }

  const sent = $('#sent');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const msg = buildMessage();
    const href = smsHref(msg);
    if (touch) { location.href = href; return; }
    $('#sentMsg').textContent = msg;
    $('#smsAgain').href = href;
    sent.showModal();
  });
  $('#sentClose').addEventListener('click', () => sent.close());
  $('#copyMsg').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('#sentMsg').textContent); b.textContent = 'Copied'; }
    catch { const r = document.createRange(); r.selectNodeContents($('#sentMsg')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Selected, press ⌘C'; }
    setTimeout(() => b.textContent = 'Copy message', 2200);
  });

  /* gallery filter */
  const items = $$('#grid .g');
  $$('.chip').forEach(c => c.addEventListener('click', () => {
    $$('.chip').forEach(x => { x.classList.toggle('is-on', x === c); x.setAttribute('aria-selected', x === c); });
    const f = c.dataset.filter;
    items.forEach(it => it.hidden = f !== 'all' && it.dataset.cat !== f);
    window.ScrollTrigger && ScrollTrigger.refresh();
  }));

  /* lightbox */
  const lb = $('#lb'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let idx = 0;
  const visible = () => items.filter(i => !i.hidden);
  const show = i => {
    const list = visible(); idx = (i + list.length) % list.length;
    const it = list[idx];
    lbImg.src = $('button', it).dataset.full;
    lbImg.alt = $('img', it).alt;
    lbCap.textContent = $('p', it).textContent;
  };
  items.forEach(it => $('button', it).addEventListener('click', () => { show(visible().indexOf(it)); lb.showModal(); }));
  $('.lb__x').addEventListener('click', () => lb.close());
  $('.lb__prev').addEventListener('click', () => show(idx - 1));
  $('.lb__next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  let tx = 0;
  lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1)); });

  /* reels: load + play only while on screen */
  const reels = $$('.reel');
  const io = new IntersectionObserver(es => es.forEach(en => {
    const li = en.target, v = $('video', li);
    if (en.isIntersecting) {
      if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
      if (!li.classList.contains('is-paused') && !reduce) v.play().catch(() => {});
    } else v.pause();
  }), { threshold: .45 });
  reels.forEach(li => {
    io.observe(li);
    $('.reel__frame', li).addEventListener('click', () => {
      const v = $('video', li);
      if (!v.src) v.src = v.dataset.src;
      if (v.paused) { li.classList.remove('is-paused'); v.play().catch(() => {}); }
      else { li.classList.add('is-paused'); v.pause(); }
    });
    if (reduce) li.classList.add('is-paused');
  });

  /* sticky helpers: hide dock + card while the form or footer is on screen */
  const dock = $('.dock'), qcard = $('.qcard');
  let pastHero = false, formOn = false, footOn = false, cardDismissed = sessionStorage.getItem('hq-card') === '0';
  qcard.hidden = false;
  const paint = () => {
    dock.classList.toggle('is-hidden', formOn);
    qcard.classList.toggle('is-on', pastHero && !formOn && !footOn && !cardDismissed);
  };
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; paint(); }).observe($('.hero'));
  new IntersectionObserver(([e]) => { formOn = e.isIntersecting; paint(); }, { threshold: .15 }).observe($('#quote'));
  new IntersectionObserver(([e]) => { footOn = e.isIntersecting; paint(); }).observe($('.foot'));
  $('.qcard__x').addEventListener('click', () => { cardDismissed = true; sessionStorage.setItem('hq-card', '0'); paint(); });

  /* motion (GSAP, scroll-driven). Content is visible without it. */
  addEventListener('load', () => {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const vh = innerHeight;
    const below = el => el.getBoundingClientRect().top > vh * .92;

    // hero parallax
    gsap.to('.hero__media img', { yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.how__media img', { yPercent: -5 }, { yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: '.how__media', start: 'top bottom', end: 'bottom top', scrub: true } });

    // reveals
    const groups = ['.head', '.filters', '.g', '.ba__item', '.reel', '.sheet', '.single', '.terms > div',
      '.how__media', '.steps li', '.quote__intro', '.qform', '.faq h2', '.faq details', '.foot__in > *'];
    const els = $$(groups.join(',')).filter(below);
    gsap.set(els, { autoAlpha: 0, y: 28 });
    ScrollTrigger.batch(els, {
      start: 'top 97%', once: true,
      onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .07, overwrite: true })
    });

    // package table rows tick in
    const rows = $$('.sheet tbody tr');
    if (rows.length && below(rows[0])) {
      gsap.set(rows, { autoAlpha: 0, x: -14 });
      ScrollTrigger.create({ trigger: '.sheet', start: 'top 78%', once: true,
        onEnter: () => gsap.to(rows, { autoAlpha: 1, x: 0, duration: .6, ease: 'power2.out', stagger: .08, delay: .25 }) });
    }

    // before / after: veils slide off, "after" second
    $$('.ba__item').forEach((it, i) => {
      const veil = $('.veil', it);
      if (!below(it)) return;
      gsap.set(veil, { scaleX: 1 });
      ScrollTrigger.create({ trigger: '.ba', start: 'top 75%', once: true,
        onEnter: () => gsap.to(veil, { scaleX: 0, duration: 1.1, ease: 'power3.inOut', delay: .2 + i * .45 }) });
    });

    ScrollTrigger.refresh();
  });
})();
