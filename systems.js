/* Small product films built from real DOM elements; no video downloads or libraries. */
(() => {
  const panel = document.getElementById('workflow-panel');
  const scenes = [...panel.querySelectorAll('[data-scene]')];
  const tabs = [...document.querySelectorAll('[data-step]')];
  const motionButton = document.getElementById('motion-toggle');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const systems = [
    {
      label: 'Speed 2 Lead',
      description: 'Keith submits a preapproval question. Mia texts him 34 seconds later, asks about his plans and books a 4 PM call.',
      chapters: [0, 4300, 7750, 14200],
      captions: ['Website enquiry', 'First text · 34 seconds later', 'Finding a time', 'Call booked · Today at 4 PM'],
      duration: 18800
    },
    {
      label: 'Lead Reactivation',
      description: 'Nina asked for a follow-up in December. Six weeks later she gets a personal text and books a call for Friday.',
      chapters: [0, 4000, 7750, 14800],
      captions: ['A reminder comes due', 'Six weeks later', 'Nina replies', 'Call booked · Friday at 11 AM'],
      duration: 19300
    },
    {
      label: 'AEO',
      description: 'A simulated AI search for first-time buyer help in Chicago surfaces a fictional local broker and cites its preapproval guide.',
      chapters: [0, 3900, 8900, 10600],
      captions: ['Local search', 'Generating an answer', 'Business found', 'Guide cited in the answer'],
      duration: 15400
    }
  ];
  let selected = 0;
  let elapsed = 0;
  let lastTick = performance.now();
  let demoVisible = true;
  let userPaused = false;
  const chapters = [...panel.querySelectorAll('.chapters i')];
  const tracks = scenes.map(scene => ({
    cues: [...scene.querySelectorAll('[data-at], [data-until]')],
    fields: [...scene.querySelectorAll('[data-type]')]
  }));
  try { userPaused = localStorage.getItem('zorax-motion') === 'paused'; } catch {}
  const motionActive = () => !media.matches && !userPaused;

  function drawDemo() {
    const system = systems[selected];
    const time = media.matches ? system.duration : elapsed;
    const track = tracks[selected];
    for (const cue of track.cues) {
      const hidden = time < Number(cue.dataset.at || 0) || time >= Number(cue.dataset.until || Infinity);
      if (cue.hidden !== hidden) cue.hidden = hidden;
    }
    for (const field of track.fields) {
      const { type, start, length = 620 } = field.dataset;
      const progress = Math.max(0, Math.min(1, (time - Number(start)) / Number(length)));
      const text = type.slice(0, Math.floor(type.length * progress));
      if (field.textContent !== text) field.textContent = text;
      field.classList.toggle('typing', progress > 0 && progress < 1);
    }
    const chapter = system.chapters.filter(start => time >= start).length - 1;
    const status = document.getElementById('demo-status');
    if (status.textContent !== system.captions[chapter]) status.textContent = system.captions[chapter];
    chapters.forEach((dot, i) => dot.classList.toggle('current', i === chapter));
    panel.classList.toggle('pressing', selected === 0 && time >= 3700 && time < 4300);
    panel.classList.toggle('answered', selected === 2 && chapter > 0);
  }

  function updateMotion() {
    const paused = !motionActive();
    document.documentElement.dataset.motion = paused ? 'paused' : 'running';
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', media.matches ? 'Animations off: reduced motion preference' : paused ? 'Play animations' : 'Pause animations');
    motionButton.title = motionButton.getAttribute('aria-label');
    motionButton.textContent = paused ? '▷' : 'Ⅱ';
    motionButton.disabled = media.matches;
    document.getElementById('replay').disabled = media.matches;
    if (paused) document.getElementById('telemetry').style.transform = '';
    drawDemo();
  }

  function selectSystem(index, focus = false) {
    if (!Number.isInteger(index) || !systems[index]) return;
    selected = index;
    elapsed = 0;
    lastTick = performance.now();
    tabs.forEach((tab, i) => {
      tab.classList.toggle('selected', i === index);
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      if (focus && i === index) tab.focus();
    });
    scenes.forEach((scene, i) => { scene.hidden = i !== index; });
    panel.dataset.system = String(index);
    panel.setAttribute('aria-labelledby', `tab-${index}`);
    document.getElementById('demo-system-label').textContent = systems[index].label;
    document.getElementById('demo-description').textContent = systems[index].description;
    drawDemo();
  }

  tabs.forEach(tab => tab.addEventListener('click', () => selectSystem(Number(tab.dataset.step))));
  document.querySelector('.workflow-steps').addEventListener('keydown', event => {
    let next;
    if (['ArrowDown', 'ArrowRight'].includes(event.key)) next = (selected + 1) % 3;
    if (['ArrowUp', 'ArrowLeft'].includes(event.key)) next = (selected + 2) % 3;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = 2;
    if (next !== undefined) { event.preventDefault(); selectSystem(next, true); }
  });
  document.querySelectorAll('[data-select-step]').forEach(link => {
    link.addEventListener('click', () => {
      selectSystem(Number(link.dataset.selectStep));
      // Anchor scrolling works as usual; focus follows the chosen system for keyboard visitors.
      if (link.matches(':focus-visible')) tabs[selected].focus({ preventScroll: true });
    });
  });
  document.getElementById('replay').addEventListener('click', () => {
    if (userPaused) motionButton.click();
    selectSystem(selected);
  });
  motionButton.addEventListener('click', () => {
    userPaused = !userPaused;
    try { localStorage.setItem('zorax-motion', userPaused ? 'paused' : 'running'); } catch {}
    lastTick = performance.now();
    updateMotion();
  });
  media.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', () => {
    document.documentElement.dataset.sleep = String(document.hidden);
    lastTick = performance.now();
  });

  if ('IntersectionObserver' in window) {
    // Pause the demonstration clock outside the viewport. No timer jump on return.
    const visibility = new IntersectionObserver(entries => {
      demoVisible = entries[0].isIntersecting;
      lastTick = performance.now();
    }, { threshold: .15 });
    visibility.observe(panel);

    // Progressive enhancement: all content remains readable if JS or observers are unavailable.
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        reveal.unobserve(entry.target);
      });
    }, { threshold: .08 });
    document.querySelectorAll('.section-heading, .service-card, .roi-layout, .closing-card').forEach((element, i) => {
      element.classList.add('will-reveal');
      if (element.matches('.service-card')) element.style.setProperty('--reveal-delay', `${(i % 3) * 85}ms`);
      reveal.observe(element);
    });
  }

  updateMotion();
  selectSystem(0);
  ZoraxMotion.every(panel, () => {
    const now = performance.now();
    const delta = Math.min(now - lastTick, 300);
    lastTick = now;
    if (!motionActive() || document.hidden || !demoVisible) return;
    elapsed = (elapsed + delta) % systems[selected].duration;
    drawDemo();
  }, 100);
})();
