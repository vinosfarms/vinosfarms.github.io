(() => {
  const header = document.querySelector('.site-header');
  const menu = header.querySelector('nav');
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = null;
  let frame = 0;
  let animations = [];

  // Measure the real header height, including wrapped menus and enlarged text.
  function measureHeader() {
    document.documentElement.style.setProperty('--menu-offset', header.offsetHeight + 24 + 'px');
  }
  new ResizeObserver(measureHeader).observe(header);
  measureHeader();

  function updateActive() {
    frame = 0;
    const line = header.getBoundingClientRect().bottom + 80;
    let current = null;
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= line) current = section;
    });
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1];
    }
    links.forEach((link, index) => {
      const active = sections[index] === current;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateActive);
  }, { passive: true });
  window.addEventListener('resize', updateActive);
  updateActive();

  function arrive(section) {
    animations.forEach(animation => animation.cancel());
    animations = [];
    if (motion.matches) return;
    // Adjust 700ms and 18px here for a slower or more subtle arrival.
    const heading = section.querySelector('h2');
    if (heading && heading.animate) {
      animations.push(heading.animate([
        { opacity: .45, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }));
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.target === pending) {
        arrive(pending);
        pending = null;
      }
    }
  }, { threshold: 0, rootMargin: '-20% 0px -30% 0px' });
  sections.forEach(section => observer.observe(section));

  menu.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    pending = document.getElementById(link.hash.slice(1));
    if (!pending) return;
    // Preserve native anchor navigation, keyboard access and browser history.
    const rect = pending.getBoundingClientRect();
    if (rect.top < window.innerHeight * .7 && rect.bottom > window.innerHeight * .2) {
      arrive(pending);
      pending = null;
    }
    link.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: motion.matches ? 'instant' : 'smooth' });
  });
  motion.addEventListener('change', () => {
    animations.forEach(animation => animation.cancel());
    pending = null;
  });
})();
