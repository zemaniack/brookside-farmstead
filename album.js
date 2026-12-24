const photos = Array.from(document.querySelectorAll('.grid a'), link => ({
  url: link.getAttribute('href'),
  alt: link.querySelector('img').alt,
  caption: link.querySelector('span').textContent
}));
const feature = document.querySelector('.feature');
const viewer = document.querySelector('dialog');
let featured = 0;
let current = 0;
const wrap = index => (index + photos.length) % photos.length;

function showPhoto(container, index) {
  const photo = photos[index];
  const image = container.querySelector('img');
  image.alt = photo.alt;
  image.src = photo.url;
}

function changeFeature(step) {
  featured = wrap(featured + step);
  feature.setAttribute('href', photos[featured].url);
  showPhoto(feature, featured);
  document.querySelector('#caption').textContent = photos[featured].caption;
}

function changeViewer(step) {
  current = wrap(current + step);
  showPhoto(viewer, current);
  viewer.querySelector('.hand').textContent = photos[current].caption;
  viewer.querySelector('small').textContent = (current + 1) + ' of ' + photos.length;
}

function enableControls(container, change) {
  container.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => change(Number(button.dataset.step)));
  });
  container.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') change(1);
    if (event.key === 'ArrowLeft') change(-1);
  });
  let origin;
  container.addEventListener('touchstart', event => {
    origin = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  container.addEventListener('touchend', event => {
    if (!origin) return;
    const dx = event.changedTouches[0].clientX - origin.clientX;
    const dy = event.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) {
      event.preventDefault();
      change(dx < 0 ? 1 : -1);
    }
    origin = null;
  });
}

enableControls(document.querySelector('.print'), changeFeature);
document.querySelector('.print .controls').hidden = false;
if (viewer.showModal) {
  enableControls(viewer, changeViewer);
  for (const link of document.querySelectorAll('a[href^="photos/"]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      current = photos.findIndex(photo => photo.url === link.getAttribute('href'));
      changeViewer(0);
      viewer.showModal();
    });
  }
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}