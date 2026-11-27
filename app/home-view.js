import { national, years, observations, sectorShares, latest } from './data-national.js';
import { lineChart, donutChart, barChart } from './charts.js';
import { pageHeading, yearSelect, kpi, panel, number, arrow, source } from './ui.js';

let selectedYear = 2024;

export function render(container) {
  const year = selectedYear, i = years.indexOf(year), range = years.slice(0, i + 1);
  const growth = national.growth[i];
  const growthSource = year === 2025 ? 'BPS, 2025' : `World Bank, ${year}`;
  container.className = 'home';
  container.innerHTML = pageHeading('THE BIG PICTURE', 'Indonesia, in numbers.', 'Understand the country. Explore the stories behind the statistics.', yearSelect(year)) +
    `<div class="kpi-grid" aria-label="National headline indicators">${
      kpi('Total population', number(national.population[i]), 'million', 'People who call Indonesia home', `World Bank, ${year}`, { featured: true, symbol: '◉' }) +
      kpi('Gross domestic product', `$${number(national.gdp[i], 2)}`, 'trillion', 'At current US dollar prices', `World Bank, ${year}`, { symbol: '↗' }) +
      kpi('Real GDP growth', number(growth), '%', 'Annual change in real output', growthSource, { symbol: '⌁' }) +
      kpi('Consumer inflation', number(national.inflation[i], 2), '%', 'Annual average · consumer prices', `World Bank, ${year}`, { symbol: '◎' })
    }</div>` +
    `<div class="grid-main">${panel('An economy moving forward', `Real GDP growth · annual % · 2020–${year}`,
      lineChart(range, [{ name: 'Real GDP growth', values: observations('growth', year) }], { min: -3, max: 7, height: 159, unit: '%', labels: true, area: true, digits: 2 }),
      `World Bank, 2020–${Math.min(2024, year)}${year === 2025 ? '; BPS, 2025' : ''}`, { action: `<a class="text-link" href="#economy">Explore economy ${arrow}</a>` })}
    ${panel('What drives the economy?', `Value added and net taxes · share of GDP · ${year}`, donutChart(sectorShares(year), { year }), `World Bank, ${year} · remainder calculated`, { action: `<span class="snapshot-tag">${year}</span>` })}</div>` +
    `<div class="lower-grid">${panel('People & progress', 'A closer look at everyday life',
      `<div class="highlights"><div class="highlight"><div class="category">LIVING STANDARDS</div><a href="#prices" aria-label="Explore poverty and living costs"><strong>8.07<span>%</span></strong></a><p>below the national poverty line</p>${source('BPS, March 2026')}</div><div class="highlight"><div class="category">HEALTH & WELLBEING</div><a href="#health" aria-label="Explore life expectancy and wellbeing"><strong>71.3 <span>years</span></strong></a><p>life expectancy at birth</p>${source('World Bank, 2024')}</div></div>`, '')}
      ${panel('A nation of urban communities', `Urban share of population · % · 2020–${year}`,
        lineChart(range, [{ name: 'Urban population', values: observations('urban', year), color: '#bf9951' }], { min: 54, max: 62, height: 138, digits: 1, unit: '%', area: true }), `World Bank, 2020–${year}`, { action: `<a class="text-link" href="#population">Population ${arrow}</a>` })}</div>` +
    `<div class="insight-strip"><span class="insight-symbol" aria-hidden="true">✳</span><p><strong>One country. Many perspectives.</strong> Compare people, density and economic output across ten provinces, with a consistent 2024 reference year.</p><a class="text-link" href="#regions">Compare regions ${arrow}</a></div>` +
    `<div class="overview-lower"><div class="section-divider"><h2>Latest statistical highlights</h2><span>Observation dates shown individually</span></div><div class="grid-equal">${panel('The labour market', 'BPS · August 2025', `<div class="stat-list"><div><span>Open unemployment</span><strong>${latest.unemployment[1].value}%<small>BPS · August 2025</small></strong></div><div><span>Informal share of workers</span><strong>${latest.informal}%<small>BPS · August 2025</small></strong></div></div>`, '', { action: `<a class="text-link" href="#employment">Employment ${arrow}</a>` })}${panel('Connected to the world', 'Goods and services as a share of GDP', barChart([{ label: 'Exports', value: 22.2 }, { label: 'Imports', value: 20.4, color: '#dfb765' }], { unit: '%', max: 30, rowHeight: 42 }), 'World Bank, 2024', { action: `<a class="text-link" href="#trade">Trade ${arrow}</a>` })}</div></div>`;
  container.querySelector('#year-select').addEventListener('change', event => {
    selectedYear = Number(event.target.value);
    render(container);
    container.querySelector('#year-select').focus();
  });
}
