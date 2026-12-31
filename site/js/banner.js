// Says the data is invented. Once closed, it stays closed for this browser session.
const KEY = 'aa-banner-closed';

function wasClosed() {
  try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; }
}

if (!wasClosed()) {
  const banner = document.createElement('aside');
  banner.className = 'demo-banner';
  banner.setAttribute('aria-label', 'Demo notice');
  const text = document.createElement('p');
  text.textContent = 'Made-up test data, for viewing only.';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '\u00d7';
  close.setAttribute('aria-label', 'Close notice');
  close.addEventListener('click', () => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked: closed until the next page load */ }
    banner.remove();
    document.querySelector('.menu-button').focus({ preventScroll: true });
  });
  banner.append(text, close);
  document.querySelector('.skip').after(banner);
}
