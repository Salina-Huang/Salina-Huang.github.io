(() => {
  const links = [...document.querySelectorAll('.enlarge-image')];
  const dialog = document.getElementById('photo-viewer');
  const image = dialog.querySelector('img');
  const caption = document.getElementById('photo-caption');
  const count = document.getElementById('photo-count');
  let current = 0;
  let opener;
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
    count.textContent = (current + 1) + ' / ' + links.length;
  }
  links.forEach((link, index) => {
    link.addEventListener('click', event => {
      event.preventDefault();
      opener = link;
      show(index);
      dialog.showModal();
    });
  });
  dialog.querySelector('[data-photo-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-photo-prev]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-photo-next]').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('close', () => opener?.focus());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
  });
})();
