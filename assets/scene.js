const gallery = document.querySelector('.gallery');
if (gallery) installGallery(gallery);

function openLinkedProgram() {
  const program = document.getElementById(location.hash.slice(1));
  if (program instanceof HTMLDetailsElement) program.open = true;
}
openLinkedProgram();
addEventListener('hashchange', openLinkedProgram);

function installGallery(gallery) {
  const showcase = gallery.querySelector('.showcase');
  const cards = Array.from(showcase.querySelectorAll('.ritual-card'));
  const switches = gallery.querySelector('.switches');
  const description = gallery.querySelector('#ritual-description');
  const detailsLink = gallery.querySelector('.ritual-more');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let pointerStart = null;
  let suppressSwipeClick = false;

  function select(index) {
    const next = (index + cards.length) % cards.length;
    if (active === next) return;
    active = next;
    cards.forEach((card, i) => {
      const offset = (i - next + cards.length) % cards.length;
      card.dataset.slot = ['front', 'right', 'left'][offset];
      card.style.removeProperty('--ry');
      card.style.removeProperty('--rx');
    });
    const card = cards[next];
    gallery.dataset.active = card.hash.slice(1);
    detailsLink.href = card.href;
    description.textContent = card.dataset.description;
    if (!reduced.matches) description.animate(
      [{opacity:0, transform:'translateY(5px)'}, {opacity:1, transform:'translateY(0)'}],
      {duration:240, easing:'ease-out'}
    );
  }

  switches.hidden = false;
  switches.firstElementChild.addEventListener('click', () => select(active - 1));
  switches.lastElementChild.addEventListener('click', () => select(active + 1));

  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(active + (event.key === 'ArrowRight' ? 1 : -1));
    cards[active].focus({preventScroll:true});
  });

  cards.forEach((card, index) => {
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (suppressSwipeClick && event.detail > 0) {
        event.preventDefault();
        suppressSwipeClick = false;
      } else if (index !== active) {
        event.preventDefault();
        select(index);
      }
    });
  });

  showcase.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressSwipeClick = false;
    pointerStart = {id: event.pointerId, x: event.clientX, y: event.clientY};
  });
  showcase.addEventListener('dragstart', event => event.preventDefault());
  window.addEventListener('pointercancel', event => {
    if (pointerStart?.id === event.pointerId) pointerStart = null;
  });
  window.addEventListener('pointerup', event => {
    if (pointerStart?.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) > 38 && Math.abs(dx) > 1.35 * Math.abs(dy)) {
      suppressSwipeClick = true;
      select(active + (dx < 0 ? 1 : -1));
    }
  });
  showcase.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse' || pointerStart) return;
    const rect = showcase.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    cards[active].style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
    cards[active].style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
  });
  showcase.addEventListener('pointerleave', () => {
    cards[active].style.removeProperty('--ry');
    cards[active].style.removeProperty('--rx');
  });
}
