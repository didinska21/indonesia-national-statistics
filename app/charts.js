import { escapeHTML, number } from './ui.js';

const colors = ['#23796e', '#e5b45c', '#83a79b', '#d8dfd3'];
let chartId = 0;

function svgFrame(content, width, height, title, description, className = '') {
  return `<svg class="chart ${className}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHTML(title)}"><title>${escapeHTML(title)}</title><desc>${escapeHTML(description)}</desc>${content}</svg>`;
}

export function lineChart(years, series, options = {}) {
  const width = options.width || 600, height = options.height || 210;
  const left = 36, right = 24, top = 28, bottom = 30;
  const values = series.flatMap(item => item.values);
  let min = options.min ?? Math.min(0, ...values);
  let max = options.max ?? Math.max(...values) * 1.13;
  if (max === min) max = min + 1;
  const x = i => left + i * (width - left - right) / Math.max(years.length - 1, 1);
  const y = value => top + (max - value) / (max - min) * (height - top - bottom);
  const label = value => number(value, options.digits ?? 1) + (options.unit || '');
  let content = '';
  for (let i = 0; i < 4; i++) {
    const value = min + (max - min) * i / 3;
    content += `<line class="grid-line" x1="${left}" y1="${y(value)}" x2="${width - right}" y2="${y(value)}"/><text class="axis-label" x="${left - 8}" y="${y(value) + 4}" text-anchor="end">${number(value, options.axisDigits ?? 0)}</text>`;
  }
  if (min < 0) content += `<line class="zero-line" x1="${left}" y1="${y(0)}" x2="${width - right}" y2="${y(0)}"/>`;
  years.forEach((year, i) => { content += `<text class="axis-label" x="${x(i)}" y="${height - 8}" text-anchor="middle">${year}</text>`; });
  series.forEach((item, si) => {
    const color = item.color || colors[si], id = `fill-${++chartId}`;
    const points = item.values.map((value, i) => `${x(i)},${y(value)}`).join(' ');
    if (options.area && si === 0) content += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".18"/><stop offset="100%" stop-color="${color}" stop-opacity=".015"/></linearGradient></defs><polygon points="${x(0)},${height - bottom} ${points} ${x(years.length - 1)},${height - bottom}" fill="url(#${id})"/>`;
    content += `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    item.values.forEach((value, i) => {
      const last = i === item.values.length - 1;
      content += `<g class="chart-point" tabindex="0" role="img" aria-label="${escapeHTML(item.name)} ${years[i]}: ${label(value)}"><circle cx="${x(i)}" cy="${y(value)}" r="${last ? 5 : 3.6}" fill="${color}" stroke="white" stroke-width="2"/><title>${escapeHTML(item.name)} · ${years[i]}: ${label(value)}</title></g>`;
      if (options.labels || last) content += `<text class="point-label" fill="${color}" x="${x(i)}" y="${y(value) - 12}" text-anchor="${last ? 'end' : 'middle'}">${label(value)}</text>`;
    });
  });
  return svgFrame(content, width, height, options.title || series.map(item => item.name).join(' and '), series.map(item => `${item.name}: ${years.map((year, i) => `${year} ${label(item.values[i])}`).join(', ')}`).join('. '));
}

export function barChart(items, options = {}) {
  const width = options.width || 460, rowHeight = options.rowHeight || 32;
  const left = options.left || 113, right = options.right || 62, top = 6;
  const height = items.length * rowHeight + 12;
  const max = options.max || Math.max(...items.map(item => item.value), 1);
  const content = items.map((item, i) => {
    const y = top + i * rowHeight;
    const value = options.format ? options.format(item.value) : `${number(item.value, options.digits ?? 1)}${options.unit || ''}`;
    return `<g><text class="bar-label" x="0" y="${y + 17}">${escapeHTML(item.label)}</text><rect x="${left}" y="${y + 5}" width="${width - left - right}" height="14" rx="3" fill="#edf0e9"/><rect x="${left}" y="${y + 5}" width="${(width - left - right) * item.value / max}" height="14" rx="3" fill="${item.color || (i === 0 ? colors[0] : '#80a69a')}"/><text class="bar-value" x="${width - 1}" y="${y + 17}" text-anchor="end">${value}</text><title>${escapeHTML(item.label)}: ${value}</title></g>`;
  }).join('');
  return svgFrame(content, width, height, options.title || 'Comparison', items.map(item => `${item.label}: ${item.value}`).join('; '));
}

export function donutChart(items, options = {}) {
  const radius = 62, circumference = 2 * Math.PI * radius;
  let offset = 0;
  const rings = items.map((item, i) => {
    const length = circumference * item.value / 100;
    const ring = `<circle cx="94" cy="94" r="${radius}" fill="none" stroke="${item.color || colors[i]}" stroke-width="24" stroke-dasharray="${Math.max(0, length - 2)} ${circumference}" stroke-dashoffset="${-offset}" transform="rotate(-90 94 94)"><title>${escapeHTML(item.label)}: ${number(item.value, 1)}%</title></circle>`;
    offset += length;
    return ring;
  }).join('');
  const graphic = svgFrame(`${rings}<text class="donut-value" x="94" y="91" text-anchor="middle">${options.center || 'GDP'}</text><text class="donut-label" x="94" y="113" text-anchor="middle">${options.year || 2024} COMPOSITION</text>`, 188, 188, 'GDP sector shares', items.map(item => `${item.label} ${number(item.value, 1)} percent`).join(', '), 'donut');
  return `<div class="donut-layout">${graphic}<div class="chart-legend">${items.map((item, i) => `<div><span class="legend-dot" style="background:${item.color || colors[i]}"></span><span>${item.label}</span><strong>${number(item.value, 1)}<small>%</small></strong></div>`).join('')}</div></div>`;
}

export function stackedBar(items) {
  return `<div class="stacked-bar" role="img" aria-label="${items.map(item => `${item.label} ${item.value}%`).join(', ')}">${items.map((item, i) => `<div style="width:${item.value}%;background:${colors[i]}" title="${escapeHTML(item.label)}: ${item.value}%"></div>`).join('')}</div><div class="stacked-legend">${items.map((item, i) => `<div><span class="legend-dot" style="background:${colors[i]}"></span><span>${item.label}</span><strong>${number(item.value)}%</strong></div>`).join('')}</div>`;
}
