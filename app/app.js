import { routes, initializeRouter } from './router.js';
import { initializeSearch } from './search.js';
import { sourceNotes } from './data-national.js';

const navigation = document.querySelector('#navigation');
navigation.innerHTML = routes.map(([id, label, path]) => `<a href="#${id}"><svg class="nav-icon" viewBox="0 0 22 22" aria-hidden="true"><path d="${path}"/></svg><span>${label}</span></a>`).join('');

const sidebar = document.querySelector('#sidebar');
const menuButton = document.querySelector('#menu-toggle');
const backdrop = document.querySelector('#nav-backdrop');
const narrow = matchMedia('(max-width: 800px)');
function setNavigation(open, returnFocus = false) {
  sidebar.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  backdrop.hidden = !open;
  sidebar.inert = narrow.matches && !open;
  if (open) sidebar.querySelector('[aria-current="page"]')?.focus();
  else if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => setNavigation(!sidebar.classList.contains('open')));
navigation.addEventListener('click', event => { if (event.target.closest('a')) setNavigation(false); });
backdrop.addEventListener('click', () => setNavigation(false, true));
narrow.addEventListener('change', () => setNavigation(false));
document.addEventListener('keydown', event => {
  if (!sidebar.classList.contains('open')) return;
  if (event.key === 'Escape') { setNavigation(false, true); return; }
  if (event.key !== 'Tab') return;
  const links = [...sidebar.querySelectorAll('a,button')];
  if (event.shiftKey && document.activeElement === links[0]) { event.preventDefault(); links.at(-1).focus(); }
  if (!event.shiftKey && document.activeElement === links.at(-1)) { event.preventDefault(); links[0].focus(); }
});

const dialog = document.querySelector('#sources-dialog');
document.querySelector('#sources-content').innerHTML = sourceNotes.map(([title, description, codes]) => `<section class="source-entry"><h3>${title}</h3><p>${description}</p><p><code>${codes}</code></p></section>`).join('') + '<p class="dialog-note">STATISTIKA is an independent data atlas. Figures are a curated, frozen selection, not a live feed. Percentages may not sum exactly because of rounding. Dates identify observations, not the publication date. All charts and text are original presentations.</p>';
document.querySelectorAll('[data-open-sources]').forEach(button => button.addEventListener('click', () => { setNavigation(false); dialog.showModal(); }));
document.querySelector('#close-sources').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});

setNavigation(false);
initializeSearch();
initializeRouter(() => setNavigation(false));
