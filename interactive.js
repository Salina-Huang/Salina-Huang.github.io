(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const evidenceTabs = [...document.querySelectorAll('[data-evidence-tab]')];
  const evidencePanels = evidenceTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  function selectEvidence(index) {
    evidenceTabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      evidencePanels[i].hidden = i !== index;
    });
  }
  evidenceTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectEvidence(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % evidenceTabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + evidenceTabs.length) % evidenceTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = evidenceTabs.length - 1;
      else return;
      event.preventDefault();
      selectEvidence(next);
      evidenceTabs[next].focus();
    });
  });
  const progress = document.querySelector('.reading-progress');
  function updateProgress() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (distance > 0 ? scrollY / distance * 100 : 0) + '%';
  }
  addEventListener('scroll', updateProgress, { passive: true });
  addEventListener('resize', updateProgress);
  updateProgress();
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-10% 0px -65% 0px' });
  document.querySelectorAll('main section, header').forEach(section => sectionObserver.observe(section));

  const canvas = document.querySelector('#connections');
  const context = canvas.getContext('2d');
  const hero = canvas.parentElement;
  let width, height, animation, visible = true;
  const nodes = Array.from({ length: 32 }, (_, i) => ({
    x: ((i * 137.5) % 1000) / 1000,
    y: ((i * 231.7) % 1000) / 1000,
    phase: i * .7
  }));
  function resize() {
    width = hero.clientWidth; height = hero.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio; canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function draw(time) {
    animation = undefined;
    context.clearRect(0, 0, width, height);
    const t = reducedMotion.matches ? 0 : time * .0002;
    const points = nodes.map(node => ({
      x: node.x * width + Math.sin(t + node.phase) * 15,
      y: node.y * height + Math.cos(t + node.phase) * 18
    }));
    points.forEach((point, index) => {
      points.slice(index + 1).forEach(other => {
        const distance = Math.hypot(point.x - other.x, point.y - other.y);
        if (distance > 210) return;
        context.strokeStyle = 'rgba(45,133,157,' + (.22 * (1 - distance / 210)) + ')';
        context.beginPath(); context.moveTo(point.x, point.y); context.lineTo(other.x, other.y); context.stroke();
      });
      context.fillStyle = '#6dabb7';
      context.beginPath(); context.arc(point.x, point.y, 2.5, 0, Math.PI * 2); context.fill();
    });
    if (visible && !reducedMotion.matches && !document.hidden) animation = requestAnimationFrame(draw);
  }
  function start() {
    if (animation !== undefined) cancelAnimationFrame(animation);
    draw(performance.now());
  }
  new ResizeObserver(() => { resize(); start(); }).observe(hero);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; start(); }).observe(hero);
  reducedMotion.addEventListener('change', start);
  document.addEventListener('visibilitychange', start);
})();
