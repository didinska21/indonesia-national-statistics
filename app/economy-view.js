import { national, years, observations, sectorShares } from './data-national.js';
import { lineChart, donutChart, barChart } from './charts.js';
import { pageHeading, yearSelect, kpi, panel, number, tabs, bindTabs, readingNote, seriesTable } from './ui.js';

let selectedYear = 2024;
let selectedTab = 'gdp';

export function render(container) {
  const year = selectedYear, i = years.indexOf(year), range = years.slice(0, i + 1), sectors = sectorShares(year);
  const growthSource = year === 2025 ? 'BPS, 2025' : `World Bank, ${year}`;
  container.className = 'economy';
  container.innerHTML = pageHeading('PRODUCTION & PROSPERITY', 'The shape of the economy.', 'Track national output, its pace of growth, and the sectors behind it.', yearSelect(year)) +
    `<div class="kpi-grid">${kpi('Gross domestic product', `$${number(national.gdp[i], 2)}`, 'trillion', 'Current US dollars', `World Bank, ${year}`, { featured: true })}${kpi('GDP per capita', `$${number(national.gdpPerCapita[i], 0)}`, '', 'Current US dollars per person', `World Bank, ${year}`)}${kpi('Real GDP growth', number(national.growth[i], 2), '%', 'Annual change in real output', growthSource)}${kpi('GDP per capita · PPP', `$${number(national.gdpPPP[i], 0)}`, '', 'Current international dollars', `World Bank, ${year}`)}</div>` +
    tabs('Economic indicators', [['gdp', 'GDP'], ['growth', 'Growth'], ['sectors', 'Sectors']], selectedTab) +
    `<div id="tab-content" role="tabpanel" aria-labelledby="tab-${selectedTab}"><div class="grid-main">${tabContent(year, range, sectors)}${panel('The composition of output', `Share of GDP · current prices · ${year}`, donutChart(sectors, { year }), `World Bank, ${year} · net taxes & other calculated`)}</div></div>` +
    panel('Read the numbers in context', 'Three measures, three different questions', `<div class="stat-list economy-context"><div><span>GDP · how much is produced?</span><strong>$${number(national.gdp[i], 2)}tn<small>World Bank · ${year} · current US$</small></strong></div><div><span>Real growth · how fast is it changing?</span><strong>${number(national.growth[i], 2)}%<small>${growthSource} · annual</small></strong></div><div><span>GNI per capita · residents’ income</span><strong>$4,910<small>World Bank · 2024 · Atlas method</small></strong></div></div>`, '');
  container.querySelector('#year-select').addEventListener('change', event => {
    selectedYear = Number(event.target.value);
    render(container);
    container.querySelector('#year-select').focus();
  });
  bindTabs(container, tab => { selectedTab = tab; render(container); container.querySelector(`#tab-${tab}`).focus(); });
}

function tabContent(year, range, sectors) {
  const citation = `World Bank, 2020–${Math.min(year, 2024)}${year === 2025 ? '; BPS growth, 2025; World Bank GDP, 2025' : ''}`;
  if (selectedTab === 'sectors') return panel('The building blocks of GDP', `Value added by broad sector · % of GDP · ${year}`, barChart(sectors, { width: 540, left: 120, right: 60, rowHeight: 35, unit: '%', max: 50 }) + readingNote('An economy measured at market prices', 'The remainder includes net product taxes and statistical differences. Industry includes construction; agriculture includes forestry and fishing.'), `World Bank, ${year} · remainder calculated`, { className: 'economy-primary' });
  const isGrowth = selectedTab === 'growth';
  const indicator = isGrowth ? 'growth' : 'gdp';
  return panel(isGrowth ? 'Recovery, then a steadier rhythm' : 'National output over time', isGrowth ? `Real GDP growth · annual % · 2020–${year}` : `GDP at current prices · trillion US dollars · 2020–${year}`,
    lineChart(range, [{ name: isGrowth ? 'Real GDP growth' : 'GDP', values: observations(indicator, year) }], { width: 560, height: 180, min: isGrowth ? -3 : 0.8, max: isGrowth ? 7 : 1.65, axisDigits: isGrowth ? 0 : 1, digits: 2, labels: true, unit: isGrowth ? '%' : 'tn', area: true }) +
    seriesTable(`Annual ${isGrowth ? 'growth' : 'GDP'} data`, range, [{ label: isGrowth ? 'Real growth (%)' : 'GDP (US$ trillion)', values: observations(indicator, year), digits: isGrowth ? 2 : 3 }]), citation, { className: 'economy-primary' });
}
