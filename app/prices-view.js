import { national, years, observations, latest } from './data-national.js';
import { lineChart, barChart } from './charts.js';
import { pageHeading, yearSelect, kpi, panel, number, readingNote, seriesTable } from './ui.js';

let selectedYear = 2024;

export function render(container) {
  const year = selectedYear, i = years.indexOf(year), range = years.slice(0, i + 1);
  container.className = 'prices';
  container.innerHTML = pageHeading('PRICES & LIVING STANDARDS', 'The cost of everyday life.', 'Follow consumer prices and the thresholds used to measure poverty.', yearSelect(year)) +
    `<div class="kpi-grid">${kpi(`CPI inflation · ${year}`, number(national.inflation[i], 2), '%', 'Annual average · selected year', `World Bank, ${year}`, { featured: true })}${kpi('CPI inflation · December', '1.57', '%', 'December-on-December change', 'BPS, December 2024')}${kpi('National poverty rate', '8.07', '%', '22.93 million people', 'BPS, March 2026')}${kpi('Gini ratio', '0.368', '', 'Household expenditure inequality', 'BPS, March 2026')}</div>` +
    `<div class="grid-main">${panel('The path of consumer prices', `Annual-average inflation · % · 2020–${year}`, lineChart(range, [{ name: 'CPI inflation', values: observations('inflation', year), color: '#b88c3f' }], { width: 600, height: 215, max: 6, min: 0, labels: true, unit: '%', digits: 2, area: true }) + seriesTable('Annual CPI observations · World Bank', range, [{ label: 'Annual average (%)', values: observations('inflation', year) }]), `World Bank, 2020–${year}`)}${panel('Food and underlying prices', 'Year-on-year inflation · October 2026 snapshot', barChart([{ label: 'Food', value: latest.foodInflation, color: '#d8af60' }, { label: 'Core', value: latest.coreInflation }], { width: 390, left: 55, right: 55, rowHeight: 49, unit: '%', digits: 2, max: 6 }) + readingNote('A separate, dated snapshot', 'Food prices and core prices can move at different speeds. Core inflation excludes selected volatile and administered prices. This comparison is independent of the annual chart’s year.'), 'BPS via Trading Economics, October 2026')}</div>` +
    `<div class="grid-equal">${panel('Understanding the poverty line', 'National average · per person per month', `<div class="comparison-large"><div><span>March 2026</span><strong>Rp669,235</strong></div></div>` + readingNote('A threshold for essential expenditure', 'The national poverty line reflects basic food and non-food needs. It varies by province and urban or rural location. Shared household costs mean a person’s threshold should be read in its household context.'), 'BPS, March 2026 · reported by ANTARA, 5 August 2026')}${panel('Poverty has declined', 'People below the national poverty line · %', barChart(latest.poverty, { width: 440, left: 85, right: 50, rowHeight: 41, digits: 2, unit: '%', max: 10 }) + `<p class="methodology-note">These are dated survey observations. The national poverty line changes as prices and essential expenditure change.</p>`, 'BPS, September 2024; March 2025; March 2026')}</div>` +
    readingNote('Why do two inflation figures differ?', 'The World Bank’s 2024 figure, 2.18%, averages the full year. BPS’s 1.57% compares December 2024 with December 2023. Different time windows answer different questions.');
  container.querySelector('#year-select').addEventListener('change', event => {
    selectedYear = Number(event.target.value);
    render(container);
    container.querySelector('#year-select').focus();
  });
}
