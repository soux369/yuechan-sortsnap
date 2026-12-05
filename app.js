(() => {
  'use strict';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Image fade-in on load
  document.querySelectorAll('img[decoding="async"]').forEach((img) => {
    const show = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) {
      show();
    } else {
      img.addEventListener('load', show, { once: true });
      img.addEventListener('error', show, { once: true });
    }
  });

  // 2. Scroll reveal for key headings
  const reveals = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    reveals.forEach((el) => revObs.observe(el));
  }

  // 3. Sorting simulation (textContent-based, viewport & visibility aware)
  const framesEl = document.getElementById('sim-frames');
  const foldersEl = document.getElementById('sim-folders');
  const stageEl = document.getElementById('sim-stage');
  if (!framesEl || !foldersEl || !stageEl) return;

  const items = [
    { shot: '板書 10:42', subject: '民法Ⅲ' },
    { shot: 'スライド 13:15', subject: '刑法Ⅱ' },
    { shot: '板書 15:02', subject: '英語Ⅳ' }
  ];

  const cards = items.map((item) => {
    const card = document.createElement('div');
    card.className = 'sim-card';

    const label = document.createElement('span');
    label.className = 'sim-card-label';
    label.textContent = item.shot;

    const stamp = document.createElement('span');
    stamp.className = 'sim-stamp';
    stamp.textContent = item.subject;

    card.appendChild(label);
    card.appendChild(stamp);
    framesEl.appendChild(card);
    return card;
  });

  const folders = items.map((item) => {
    const folder = document.createElement('span');
    folder.className = 'sim-folder';
    folder.textContent = item.subject;
    foldersEl.appendChild(folder);
    return folder;
  });

  function showAllStatic() {
    cards.forEach((c) => c.classList.add('is-active', 'is-stamped'));
    folders.forEach((f) => f.classList.add('is-shown'));
  }

  if (reduced) {
    showAllStatic();
    return;
  }

  let step = 0;
  let timer = 0;
  let inView = false;

  function resetSim() {
    cards.forEach((c) => c.classList.remove('is-active', 'is-stamped'));
    folders.forEach((f) => f.classList.remove('is-shown'));
  }

  function tick() {
    if (!inView || document.hidden) return;
    if (step < items.length) {
      cards[step].classList.add('is-active');
      const idx = step;
      setTimeout(() => {
        if (!inView || document.hidden) return;
        cards[idx].classList.add('is-stamped');
        folders[idx].classList.add('is-shown');
      }, 260);
      step += 1;
      timer = window.setTimeout(tick, 1300);
    } else {
      step = 0;
      resetSim();
      timer = window.setTimeout(tick, 700);
    }
  }

  function startSim() {
    if (timer) return;
    tick();
  }

  function stopSim() {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
  }

  const simObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) startSim();
        else stopSim();
      });
    },
    { threshold: 0.25 }
  );
  simObs.observe(stageEl);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSim();
    else if (inView) startSim();
  });
})();
