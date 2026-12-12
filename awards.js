(() => {
  const track = document.getElementById('award-track');
  const cards = [...track.children];
  const region = document.getElementById('awards');
  const toggle = document.getElementById('toggle-awards');
  const previous = document.getElementById('previous-award');
  const next = document.getElementById('next-award');
  const dialog = document.getElementById('award-view');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = false;
  let timer;
  let selected = 0;

  function schedule() {
    clearTimeout(timer);
    const fits = track.scrollWidth <= track.clientWidth + 1;
    for (const button of [previous, next, toggle]) button.disabled = fits;
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', toggle.textContent + ' slideshow');
    if (fits || paused || dialog.open || !visible || document.hidden ||
        track.matches(':focus-within') || (matchMedia('(hover: hover)').matches && track.matches(':hover'))) return;
    timer = setTimeout(() => move(1), 5500);
  }
  function move(direction) {
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    const end = track.scrollWidth - track.clientWidth;
    let left = track.scrollLeft + direction * stride;
    if (direction > 0 && track.scrollLeft >= end - 1) left = 0;
    if (direction < 0 && track.scrollLeft <= 1) left = end;
    track.scrollTo({left, behavior: reduced.matches ? 'instant' : 'smooth'});
    schedule();
  }
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  toggle.onclick = () => {
    paused = !paused;
    schedule();
  };
  function show(index) {
    selected = (index + cards.length) % cards.length;
    const card = cards[selected];
    const photo = card.querySelector('img');
    const large = dialog.querySelector('img');
    large.src = photo.src;
    large.alt = photo.alt;
    dialog.querySelector('h2').textContent = card.querySelector('strong').textContent;
    dialog.querySelector('#award-description').textContent = card.querySelector('p').textContent;
    if (!dialog.open) dialog.showModal();
    schedule();
  }
  cards.forEach((card, index) => {
    card.addEventListener('click', () => {
      card.querySelector('button').focus({preventScroll:true});
      show(index);
    });
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.dataset.step) show(selected + Number(button.dataset.step));
    else if (button || event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', schedule);
  for (const surface of [region, dialog]) {
    surface.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      if (dialog.open) show(selected + direction);
      else move(direction);
    });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(track);
  new ResizeObserver(schedule).observe(track);
  reduced.addEventListener('change', () => { paused = reduced.matches; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  region.addEventListener('focusin', schedule);
  region.addEventListener('focusout', () => requestAnimationFrame(schedule));
  track.addEventListener('mouseenter', schedule);
  track.addEventListener('mouseleave', schedule);
  track.addEventListener('scroll', schedule, {passive:true});
  schedule();
})();
