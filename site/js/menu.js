const nav = document.getElementById('site-nav');
const open = document.querySelector('.menu-button');
const close = document.querySelector('.menu-close');

function setOpen(isOpen) {
  nav.inert = !isOpen;
  document.body.classList.toggle('menu-open', isOpen);
  open.setAttribute('aria-expanded', String(isOpen));
  (isOpen ? close : open).focus();
}

open.addEventListener('click', () => setOpen(nav.inert));
close.addEventListener('click', () => setOpen(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !nav.inert) setOpen(false);
});
