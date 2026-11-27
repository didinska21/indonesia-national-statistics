import { indicators } from './indicator-catalog.js';
import { escapeHTML } from './ui.js';

export function initializeSearch() {
  const input = document.querySelector('#indicator-search');
  const results = document.querySelector('#search-results');
  const wrap = document.querySelector('#search-wrap');
  const topicNames = { population: 'Population', economy: 'Economy', employment: 'Employment', prices: 'Prices', trade: 'Trade', regions: 'Regions', health: 'Health & education' };
  function close() { results.hidden = true; input.setAttribute('aria-expanded', 'false'); }
  function update() {
    const query = input.value.trim().toLocaleLowerCase('en');
    const words = query.split(/\s+/).filter(Boolean);
    const matches = indicators.filter(([label, topic, keywords]) => words.every(word => `${label} ${topic} ${keywords}`.toLocaleLowerCase('en').includes(word)));
    results.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    results.innerHTML = `<p class="search-count" role="status">${query ? `${matches.length} matching indicators` : 'Browse all indicators'}</p>` + (matches.length ? matches.map(([label, topic]) => `<a href="#${topic}"><span>${escapeHTML(label)}</span><small>${topicNames[topic]} ↗</small></a>`).join('') : '<p>No indicators found. Try “population”, “GDP” or “wages”.</p>');
  }
  input.addEventListener('input', update);
  input.addEventListener('focus', update);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); input.blur(); }
    if (event.key === 'ArrowDown') { event.preventDefault(); results.querySelector('a')?.focus(); }
    if (event.key === 'Enter') { event.preventDefault(); results.querySelector('a')?.click(); }
  });
  results.addEventListener('click', event => {
    if (event.target.closest('a')) {
      close(); input.value = ''; input.blur();
      if (event.target.closest('a').hash === location.hash) {
        window.scrollTo(0, 0);
        document.querySelector('main').focus({ preventScroll: true });
      }
    }
  });
  results.addEventListener('keydown', event => {
    if (event.key === 'Escape') { input.focus(); close(); return; }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const links = [...results.querySelectorAll('a')], index = links.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
    if (next < 0) input.focus(); else links[next % links.length]?.focus();
  });
  document.addEventListener('click', event => { if (!wrap.contains(event.target)) close(); });
  document.addEventListener('focusin', event => { if (!wrap.contains(event.target)) close(); });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); input.focus(); input.select(); }
    if (event.key === 'Escape') close();
  });
}
