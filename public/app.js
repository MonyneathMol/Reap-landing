// Scroll-driven window demo, and the email + download form.
(() => {
  const track = document.getElementById('demo');
  const stage = track.querySelector('[data-stage]');
  const marks = [...track.querySelectorAll('[data-marks] i')];
  const buttons = [...track.querySelectorAll('.step')];
  const $ = (s) => track.querySelector(s);

  const steps = [
    { a: 'Too many', b: 'windows.', tilt: 'rotate(-4deg)', line: 'They pile up, and the one you need is always underneath.', keys: [] },
    { a: 'One thing,', b: 'front and center.', line: 'Your window fills nearly the whole screen, with a slim gap all round.', keys: ['⌃', '⌥', '↩'] },
    { a: 'Two things,', b: 'side by side.', line: 'Write on one side and read on the other.', keys: ['⌃', '⇧', '←', 'or', '→'] },
    { a: 'More room for', b: 'the main thing.', line: 'Big window on the left, small one on the right.', keys: ['⌃', '⌥', '←', 'then', '⌃', '⌥', '⇧', '→'] },
    { a: 'Every bit', b: 'of space.', line: 'Press it twice to fill the screen. Your menu bar and Dock stay.', keys: ['⌃', '⌥', '↩', 'twice'] },
    { a: 'At home in', b: 'Stage Manager.', line: 'Your window fills the space beside your recent apps, never on top of them.', keys: ['⌃', '⌥', '↩'] },
  ];
  // Each window's [left, top, width, height] in %, one entry per step.
  const layouts = {
    a: [[29, 30, 48, 66], [1, 1.8, 98, 96.4], [1, 1.8, 48.5, 96.4], [1, 1.8, 68.5, 96.4], [0, 0, 100, 100], [13.5, 1.8, 85.5, 96.4]],
    b: [[5, 6, 46, 62], [9, 10, 46, 62], [50.5, 1.8, 48.5, 96.4], [70.5, 1.8, 28.5, 96.4], [70.5, 1.8, 28.5, 96.4], [68, 4, 28.5, 90]],
    c: [[56, 4, 38, 52], [52, 10, 38, 52], [55, 12, 38, 52], [20, 12, 38, 52], [20, 12, 38, 52], [20, 12, 38, 52]],
    s: [[-16, 0, 10.5, 100], [-16, 0, 10.5, 100], [-16, 0, 10.5, 100], [-16, 0, 10.5, 100], [-16, 0, 10.5, 100], [1.5, 0, 10.5, 100]],
  };
  const wins = Object.fromEntries(Object.keys(layouts).map((k) => [k, $(`[data-win="${k}"]`)]));
  const last = steps.length - 1;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, run = 1, raf = 0, calm = null, width = 0, height = 0;

  function caption(i) {
    if (i === current) return;
    current = i;
    const s = steps[i];
    $('[data-a]').textContent = s.a;
    $('[data-b]').textContent = s.b;
    $('[data-b]').style.transform = s.tilt || 'none';
    $('[data-line]').textContent = s.line;
    $('[data-keys]').replaceChildren(...s.keys.map((k) => Object.assign(document.createElement(k.length > 1 ? 'span' : 'kbd'), { textContent: k })));
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  }

  function place(p) {
    const from = Math.min(last - 1, Math.floor(p));
    const f = Math.min(1, Math.max(0, (p - from - 0.2) / 0.6));
    const t = f * f * (3 - 2 * f);
    for (const k in layouts) {
      const x = layouts[k][from], y = layouts[k][from + 1];
      ['left', 'top', 'width', 'height'].forEach((prop, n) => { wins[k].style[prop] = x[n] + (y[n] - x[n]) * t + '%'; });
    }
  }

  function sync() {
    raf = 0;
    if (calm) return;
    const p = Math.min(last, Math.max(0, (-track.getBoundingClientRect().top / run) * last));
    place(p);
    caption(Math.round(p));
  }

  function measure() {
    width = innerWidth; height = innerHeight;
    const wasCalm = calm;
    calm = mq.matches;
    const h = Math.max(520, height);
    stage.style.height = h + 'px';
    if (calm) { // Reduced motion: no scroll animation, the buttons switch layouts.
      track.style.height = 'auto';
      stage.style.position = 'relative';
      if (!wasCalm) { place(2); caption(2); }
      return;
    }
    run = height * 0.9 * last;
    stage.style.position = 'sticky';
    track.style.height = h + run + 'px';
    marks.forEach((m, n) => { m.style.top = (run * n) / last + 'px'; });
    sync();
  }

  buttons.forEach((b, i) => b.addEventListener('click', () => {
    if (calm) { place(i); caption(i); }
    else marks[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(sync); }, { passive: true });
  addEventListener('resize', () => {
    // Phone address bars change the height a little while scrolling; ignore that.
    if (innerWidth === width && Math.abs(innerHeight - height) < 120) return;
    measure();
  });
  mq.addEventListener('change', measure);
  measure();
  // The demo just grew, so a link straight to a section has to be followed again.
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();

(() => {
  const form = document.getElementById('get');
  const email = form.elements.email;
  const button = form.querySelector('.btn');
  const status = document.getElementById('status');
  const skip = document.getElementById('skip');
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && navigator.maxTouchPoints < 2;
  const phone = !onMac && navigator.maxTouchPoints > 0 && /iPhone|iPad|Android|Mac/.test(navigator.userAgent);

  const say = (text, bad) => { status.textContent = text; status.classList.toggle('bad', !!bad); };
  const label = phone ? 'Keep me posted' : button.textContent;
  button.textContent = label;
  if (phone) {
    skip.textContent = 'Send this page to my Mac';
    skip.removeAttribute('download');
    skip.href = 'mailto:?subject=Reap%20for%20Mac&body=' + encodeURIComponent(location.origin);
    skip.addEventListener('click', (e) => {
      if (!navigator.share) return;
      e.preventDefault();
      navigator.share({ title: 'Reap for Mac', url: location.origin }).catch(() => {});
    });
  }

  function source() {
    const utm = new URLSearchParams(location.search).get('utm_source');
    if (utm) return utm;
    try { const h = new URL(document.referrer).hostname; return h === location.hostname ? '' : h; } catch { return ''; }
  }

  email.addEventListener('input', () => { email.removeAttribute('aria-invalid'); if (status.classList.contains('bad')) say(''); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!email.value.trim() || !email.checkValidity()) {
      email.setAttribute('aria-invalid', 'true');
      say('Enter an email like you@example.com.', true);
      email.focus();
      return;
    }
    button.disabled = true;
    say('One moment…');
    let saved = false;
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ email: email.value, company: form.elements.company.value, source: source() }),
        signal: AbortSignal.timeout(6000),
      });
      saved = res.ok;
    } catch {}
    button.disabled = false;
    if (phone) {
      say(saved ? 'You’re on the list. Open this page on your Mac to download Reap.' : 'We couldn’t save your email. Try again in a moment.', !saved);
      return;
    }
    // A failed save never blocks the download.
    location.href = '/download/Reap-1.2.dmg';
    say(saved ? 'Your download has started. Next, drag Reap into Applications.' : 'Your download has started, but we couldn’t save your email.');
  });
})();
