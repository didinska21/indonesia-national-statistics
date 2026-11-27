# STATISTIKA — Indonesia in Numbers

[![make.fun competition](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Live rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/didinska21/indonesia-national-statistics/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Live reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/didinska21/indonesia-national-statistics/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

An independent, original data atlas of Indonesia. A warm paper background, a deep teal navigation rail, and amber accents bring sourced statistics into a compact, readable dashboard. Built with HTML, CSS and small JavaScript modules, without a chart library or a build step.

![STATISTIKA dashboard](screenshots/01-cover-dashboard.png)

## Run locally

Requires Node.js 22.18 or newer:

```sh
node serve.ts
```

Open `http://127.0.0.1:8080`. Any static server serving `app/` at its root also works. The application loads its own files only; the three live competition badges above belong to this README.

## Explore

Eight hash routes cover the dashboard, population, economy, employment, prices, trade, regions, and health and education. All topics are linked in the navigation, which collapses into a keyboard-accessible menu on phones.

- Change the reference year from 2020 through 2025 on the dashboard, economy or prices page to update the relevant figures and chart range.
- Switch GDP, growth and sector tabs; explore total population, age structure and urbanisation.
- Search regional data in English or Indonesian, compare population, density or GRDP per capita, and sort in either direction. The bar chart follows the same filtered, sorted rows.
- Search the indicator index from any page. Click a result to open its topic, or use Ctrl/Cmd+K, arrow keys and Enter.
- Open chart data tables or the sources and methodology panel for definitions and dates.

## Figures and provenance

The default national reference is 2024. World Bank WDI supplies population, GDP, annual-average inflation, broad economic sectors and wellbeing measures. BPS supplies labour, poverty and regional observations. Trade partners and products use the World Bank WITS / UN Comtrade 2023 summary. Every displayed figure carries its source and observation year.

The [research register](docs/data-sources.md) records the verified sources, indicator codes, regional table and statistical definitions. Selected latest figures retain their own dates when an annual chart’s reference year changes.

## Repository structure

| Path | Purpose |
| --- | --- |
| `app/` | Entire static application; serve at the website root |
| `app/data-national.js` | Frozen national observations and definitions |
| `app/data-provinces.js` | Ten provinces, sourced to BPS 2024 |
| `app/charts.js` | Original SVG line, bar, donut and stacked charts |
| `app/*-view.js` | One topic per module |
| `app/router.js`, `app/search.js` | Hash navigation and indicator lookup |
| `main.ts` | Copies the site and captures, then builds the dossier |
| `vendor/makefun-frontend.ts` | Unmodified competition library |
| `screenshots/` | Four real Chromium renders |

## Assemble the entry artifact

```sh
MAKEFUN_OUTPUT_DIR=.verification/out1 node main.ts
```

The output contains `app/`, `screenshots/` and `dossier.json`. The assembler uses the standard Node library and the vendored competition library. No dependencies or network access are needed.

MIT licensed. STATISTIKA is an independent presentation of public statistics and has no affiliation with BPS or the World Bank.
