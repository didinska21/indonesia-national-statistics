export const number = (value, digits = 1) => Number(value).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const escapeHTML = (value) => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export const source = (text) => `<p class="source">Source: ${text}</p>`;
export const arrow = '<span aria-hidden="true">↗</span>';

export function pageHeading(kicker, title, description, controls = '') {
  return `<div class="page-heading"><div><div class="eyebrow"><span class="small-line"></span>${kicker}</div><h1>${title}</h1><p>${description}</p></div><div class="page-actions">${controls}</div></div>`;
}

export function yearSelect(year, id = 'year-select') {
  return `<label class="year-control" for="${id}"><span>Reference year</span><select id="${id}">${[2020, 2021, 2022, 2023, 2024, 2025].map(value => `<option value="${value}" ${value === year ? 'selected' : ''}>${value}</option>`).join('')}</select></label>`;
}

export function kpi(label, value, unit, note, citation, options = {}) {
  return `<article class="kpi ${options.featured ? 'featured' : ''}" ${options.id ? `id="${options.id}"` : ''}><div class="kpi-label">${label}<span class="kpi-symbol" aria-hidden="true">${options.symbol || '↗'}</span></div><div class="kpi-value">${value}<span>${unit}</span></div><div class="kpi-note">${note}</div>${source(citation)}</article>`;
}

export function panel(title, subtitle, content, citation, options = {}) {
  return `<article class="panel ${options.className || ''}"><div class="panel-heading"><div><h2>${title}</h2><p>${subtitle}</p></div>${options.action || ''}</div>${content}${citation ? source(citation) : ''}</article>`;
}

export function tabs(group, items, selected) {
  return `<div class="tabs" role="tablist" aria-label="${group}">${items.map(([id, label]) => `<button role="tab" id="tab-${id}" aria-controls="tab-content" aria-selected="${id === selected}" tabindex="${id === selected ? 0 : -1}" data-tab="${id}">${label}</button>`).join('')}</div>`;
}

export function bindTabs(container, onChange) {
  const buttons = [...container.querySelectorAll('[role="tab"]')];
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => onChange(button.dataset.tab));
    button.addEventListener('keydown', event => {
      const moves = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: buttons.length - index - 1 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      const next = buttons[(index + moves[event.key] + buttons.length) % buttons.length];
      onChange(next.dataset.tab);
      container.querySelector(`#${next.id}`)?.focus();
    });
  });
}

export function readingNote(title, text) {
  return `<div class="reading-note"><span aria-hidden="true">↳</span><div><strong>${title}</strong><p>${text}</p></div></div>`;
}

export function seriesTable(title, years, rows) {
  return `<details class="data-details"><summary>${title}<span>View data table +</span></summary><div class="table-scroll"><table><thead><tr><th scope="col">Year</th>${rows.map(row => `<th scope="col">${row.label}</th>`).join('')}</tr></thead><tbody>${years.map((year, i) => `<tr><th scope="row">${year}</th>${rows.map(row => `<td>${number(row.values[i], row.digits ?? 2)}${row.unit || ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}
