(() => {
  const section = document.querySelector('.broker-audience');
  const toggle = section.querySelector('.rail-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  for (const list of section.querySelectorAll('ul')) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    list.after(copy);
  }
  function updateMotion() {
    toggle.hidden = reduced.matches;
    section.classList.toggle('moving', !reduced.matches);
  }
  updateMotion();
  reduced.addEventListener('change', updateMotion);
  toggle.addEventListener('click', () => {
    const paused = section.classList.toggle('still');
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', paused ? 'Resume scrolling' : 'Pause scrolling');
  });

  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.25});
  document.querySelectorAll('.broker-row').forEach(row => observer.observe(row));
})();
