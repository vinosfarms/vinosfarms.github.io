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
  // One accessible viewer for both farm photographs and awards.
  const stage = dialog.querySelector('.stage');
  const large = stage.querySelector('img');
  const photos = [...document.querySelectorAll('main section:not(.awards) img')];
  const gallery = photos.filter(photo => !photo.closest('[data-group]'));
  const awardPhotos = cards.map(card => card.querySelector('img'));
  let group, trigger, scale, start;
  function zoom(level) {
    scale = Math.max(1, Math.min(4, level));
    large.style.width = large.style.height = scale * 100 + '%';
    stage.classList.toggle('enlarged', scale > 1);
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
    dialog.querySelector('[data-zoom="-1"]').disabled = scale === 1;
    dialog.querySelector('[data-zoom="1"]').disabled = scale === 4;
  }
  function show(index) {
    selected = (index + group.length) % group.length;
    const photo = group[selected];
    const award = group === awardPhotos;
    const section = photo.closest('article,section');
    large.src = photo.dataset.full || photo.src;
    large.alt = photo.alt;
    dialog.querySelector('.eyebrow').textContent =
      (award ? 'Achievements & awards' : 'Vinos Farms') + ' · ' + (selected + 1) + ' / ' + group.length;
    dialog.querySelector('h2').textContent = award ? cards[selected].querySelector('strong').textContent :
      section.querySelector('h3,h2,h1').textContent;
    dialog.querySelector('#award-description').textContent = award ? cards[selected].querySelector('p').textContent : photo.alt;
    dialog.querySelector('.back').textContent = award ? 'Back to awards' : 'Back to farm';
    dialog.querySelector('.caption').scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    zoom(1);
    schedule();
  }
  function openPhoto(list, index, button) {
    trigger = button;
    group = list;
    show(index);
  }
  photos.forEach(photo => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label','Enlarge photo: ' + photo.alt);
    const source = photo.src.replace('-480.webp','.jpg');
    const index = gallery.findIndex(item => item.src === source);
    photo.replaceWith(button);
    button.append(photo);
    button.onclick = () => openPhoto(gallery, index, button);
  });
  cards.forEach((card, index) => {
    card.onclick = () => openPhoto(awardPhotos, index, card.querySelector('button'));
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.dataset.step) show(selected + Number(button.dataset.step));
    else if (button?.dataset.zoom) zoom(scale + Number(button.dataset.zoom));
    else if (button || event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    trigger?.focus({preventScroll:true});
    schedule();
  });
  stage.addEventListener('touchstart', event => {
    start = scale === 1 && event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) show(selected - Math.sign(dx));
    start = null;
  });
  stage.addEventListener('touchcancel', () => { start = null; });
  for (const surface of [region, dialog]) {
    surface.addEventListener('keydown', event => {
      if (dialog.open && event.target === stage && scale > 1) return;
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
