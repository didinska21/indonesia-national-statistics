import { render as renderHome } from './home-view.js';

export const routes = [
  ['home', 'Dashboard', 'M3 3h6v6H3zM13 3h6v6h-6zM3 13h6v6H3zM13 13h6v6h-6z'],
  ['population', 'Population', 'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2 19v-2a6 6 0 0 1 12 0v2M15 4a3 3 0 0 1 0 6M17 13a5 5 0 0 1 3 5v1'],
  ['economy', 'Economy', 'M3 19V11M9 19V7M15 19V3M2 20h18'],
  ['employment', 'Employment', 'M3 7h16v12H3zM7 7V4h8v3M3 12a21 21 0 0 0 16 0M9 12v3h4v-3'],
  ['prices', 'Prices', 'm3 3 9 0 8 8-9 9-8-8zM7 7h.1'],
  ['trade', 'Trade', 'M3 7h15l-4-4M19 15H4l4 4M18 7v1M4 15v-1'],
  ['regions', 'Regions', 'm3 5 5-2 6 2 5-2v14l-5 2-6-2-5 2zM8 3v14M14 5v14'],
  ['health', 'Health & education', 'M3 5c3-2 5-2 8 0 3-2 5-2 8 0v14c-3-2-5-2-8 0-3-2-5-2-8 0zM11 5v14M5 9h3M14 9h3'],
];

const loaders = {
  population: () => import('./population-view.js'),
  economy: () => import('./economy-view.js'),
  employment: () => import('./employment-view.js'),
  prices: () => import('./prices-view.js'),
  trade: () => import('./trade-view.js'),
  regions: () => import('./regions-view.js'),
  health: () => import('./health-view.js'),
};

export function initializeRouter(onNavigate) {
  const main = document.querySelector('main');
  let revision = 0;
  async function navigate() {
    if (location.hash === '#main' && main.dataset.route) { main.focus(); return; }
    let route = location.hash === '#main' ? 'home' : location.hash.slice(1).split('?')[0] || 'home';
    if (!routes.some(([id]) => route === id)) { route = 'home'; history.replaceState(null, '', '#home'); }
    const request = ++revision;
    const module = route === 'home' ? { render: renderHome } : await loaders[route]();
    if (request !== revision) return;
    module.render(main);
    main.dataset.route = route;
    document.querySelectorAll('#navigation a').forEach(link => {
      if (link.hash === `#${route}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.title = `${routes.find(([id]) => id === route)[1]} — STATISTIKA`;
    onNavigate();
    window.scrollTo(0, 0);
    if (location.hash) main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', navigate);
  navigate();
}
