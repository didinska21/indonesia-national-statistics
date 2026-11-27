import { provinces, provinceSource } from './data-provinces.js';
import { barChart } from './charts.js';
import { pageHeading, panel, number, readingNote, escapeHTML } from './ui.js';

const state = { query: '', metric: 'population', direction: -1 };
const metrics = {
  population: { label: 'Population', unit: 'million people', digits: 2, format: value => `${number(value, 2)}m` },
  density: { label: 'Density', unit: 'people per km²', digits: 0, format: value => number(value, 0) },
  grdp: { label: 'GRDP per capita', unit: 'million rupiah · current prices', digits: 1, format: value => `${number(value, 1)}` },
};

export function render(container) {
  container.className = 'regions';
  container.innerHTML = pageHeading('PLACE MATTERS', 'Different places. Shared potential.', 'Compare population, density and economic output across ten provinces.', '<span class="snapshot-tag">BPS · 2024</span>') +
    `<div class="region-toolbar"><label class="region-search" for="province-search"><span class="search-icon" aria-hidden="true"></span><span class="sr-only">Search provinces</span><input id="province-search" type="search" placeholder="Find a province or island…" value="${escapeHTML(state.query)}" autocomplete="off"></label><label for="region-sort">Compare by <select id="region-sort">${Object.entries(metrics).map(([key, metric]) => `<option value="${key}" ${key === state.metric ? 'selected' : ''}>${metric.label}</option>`).join('')}</select></label><button id="sort-direction" class="small-button"></button><button id="reset-regions" class="small-button">Reset</button></div><div id="region-output"></div>`;
  updateComparison(container);
  container.querySelector('#province-search').addEventListener('input', event => { state.query = event.target.value; updateComparison(container); });
  container.querySelector('#region-sort').addEventListener('change', event => { state.metric = event.target.value; updateComparison(container); });
  container.querySelector('#sort-direction').addEventListener('click', () => { state.direction *= -1; updateComparison(container); });
  container.querySelector('#reset-regions').addEventListener('click', () => {
    Object.assign(state, { query: '', metric: 'population', direction: -1 });
    container.querySelector('#province-search').value = '';
    container.querySelector('#region-sort').value = 'population';
    updateComparison(container);
  });
}

function updateComparison(container) {
  const query = state.query.trim().toLocaleLowerCase('en');
  const rows = provinces.filter(province => `${province.name} ${province.native} ${province.island}`.toLocaleLowerCase('en').includes(query))
    .sort((a, b) => state.direction * (a[state.metric] - b[state.metric]) || a.name.localeCompare(b.name, 'en'));
  const metric = metrics[state.metric];
  const population = rows.reduce((sum, province) => sum + province.population, 0);
  const leading = rows[0];
  container.querySelector('#sort-direction').textContent = state.direction === -1 ? 'Largest first ↓' : 'Smallest first ↑';
  const columns = [['population', 'Population', 'million'], ['density', 'Density', '/ km²'], ['grdp', 'GRDP / capita', 'Rp million']];
  const table = `<div class="table-scroll"><table id="province-table"><thead><tr><th scope="col">Province</th>${columns.map(([key, name, unit]) => `<th scope="col" aria-sort="${state.metric === key ? (state.direction === -1 ? 'descending' : 'ascending') : 'none'}"><button data-sort="${key}" aria-label="Sort by ${metrics[key].label}">${name} ${state.metric === key ? (state.direction === -1 ? '↓' : '↑') : '↕'}<br><span class="province-native">${unit}</span></button></th>`).join('')}</tr></thead><tbody>${rows.map(province => `<tr><th scope="row"><span class="province-name">${province.name}</span><span class="province-native">${province.native}</span></th><td>${number(province.population, 2)}<span class="cell-source">BPS · 2024</span></td><td>${number(province.density, 0)}<span class="cell-source">BPS · 2024¹</span></td><td>${number(province.grdp, 1)}<span class="cell-source">BPS · 2024</span></td></tr>`).join('')}</tbody></table></div>`;
  container.querySelector('#region-output').innerHTML =
    `<div class="region-summary" aria-live="polite"><div class="summary-card"><small>PROVINCES IN VIEW</small><strong>${rows.length}<span style="font-size:12px;font-weight:400"> / 10</span></strong><p>Selected regional sample · 2024</p></div><div class="summary-card"><small>COMBINED POPULATION</small><strong>${number(population)}<span style="font-size:12px;font-weight:400"> m</span></strong><p>BPS, 2024 · calculated sum</p></div><div class="summary-card"><small>${state.direction === -1 ? 'HIGHEST' : 'LOWEST'} ${metric.label.toUpperCase()}</small><strong>${leading ? metric.format(leading[state.metric]) : 'No match'}</strong><p>${leading ? `${leading.name} · BPS, 2024` : 'Try a different province name'}</p></div></div>` +
    (rows.length ? `<div class="region-layout">${panel('The regional comparison', 'Click a column heading to change the order.', table, 'BPS, 2024 · population and regional accounts', { className: 'region-table-panel' })}<div>${panel(`${metric.label}, side by side`, `${metric.unit} · 2024 · follows your filters`, barChart(rows.map(province => ({ label: province.name, value: province[state.metric] })), { width: 415, left: 104, right: 55, rowHeight: 31, format: metric.format, title: `Province ${metric.label.toLowerCase()}` }), `${provinceSource} · ${state.metric === 'density' ? 'density rounded¹' : 'selected provinces'}`)}${readingNote('Output is not household income', 'GRDP per capita divides regional production by population. It includes business activity and commuters’ output, so it does not measure the average resident’s salary.')}</div></div>` : `<div class="panel empty-results" role="status"><strong>No provinces match “${escapeHTML(state.query.trim())}”.</strong>Try an English or Indonesian province name, or an island such as Java. Reset restores the full comparison.</div>`) +
    `<p class="methodology-note">A curated comparison of ten provinces, rather than a complete national ranking. All observations refer to 2024. Population: BPS mid-year estimates. ¹ Density: rounded people per km² from the published BPS population and area comparison. GRDP: current prices, including oil and gas. Values are rounded for readability.</p>`;
  container.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.sort;
    state.direction = state.metric === key ? -state.direction : -1;
    state.metric = key;
    container.querySelector('#region-sort').value = key;
    updateComparison(container);
    container.querySelector(`[data-sort="${key}"]`).focus();
  }));
}
