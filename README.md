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

Eight hash routes cover the dashboard, population, economy, employment, prices, trade, regions, and health and education. All topics are linked in the navigation, which collapses into a keyboard-accessible menu on phones. Topic modules load when first visited, and the site-wide search indexes 36 indicators.

| Route | What it answers |
| --- | --- |
| `#home` | The national picture, three charts and latest highlights |
| `#population` | Population growth, age structure, urbanisation and province populations |
| `#economy` | Dollar GDP, real growth, PPP and sector composition |
| `#employment` | Unemployment, labour force, informal work and employee wages |
| `#prices` | Inflation, food vs core prices, poverty and the poverty line |
| `#trade` | Exports, imports, balances, partners, products and investment |
| `#regions` | A sortable, searchable comparison of ten provinces |
| `#health` | Life expectancy, literacy, enrolment and health spending |

- Change the reference year from 2020 through 2025 on the dashboard, economy or prices page to update the relevant figures and chart range.
- Switch GDP, growth and sector tabs; explore total population, age structure and urbanisation.
- Search regional data in English or Indonesian, compare population, density or GRDP per capita, and sort in either direction. The bar chart follows the same filtered, sorted rows.
- Search the indicator index from any page. Click a result to open its topic, or use Ctrl/Cmd+K, arrow keys and Enter.
- Open chart data tables or the sources and methodology panel for definitions and dates.

## Figures and provenance

The default national reference is 2024. World Bank WDI supplies population, GDP, annual-average inflation, broad economic sectors and wellbeing measures. BPS supplies labour, poverty and regional observations. Trade partners and products use the World Bank WITS / UN Comtrade 2023 summary. Every displayed figure carries its source and observation year.

The [research register](docs/data-sources.md) records the verified sources, indicator codes, regional table and statistical definitions. Selected latest figures retain their own dates when an annual chart’s reference year changes.

The site distinguishes annual-average inflation from December-on-December inflation, current-dollar GDP from real growth, and goods/services trade from merchandise-only customs data. Population age and rural remainders, sector remainders and trade balances are explicitly marked as calculations. Provincial density is a rounded population-to-area comparison; GRDP per capita measures output, rather than employee pay.

Some indicators have older observation years: adult literacy is 2020, health spending is 2023, and trade partners/products are 2023. The food/core price comparison is an October 2026 snapshot. Regional population and GRDP figures were checked against dated reproductions of BPS tables; those references are preserved in the research register.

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
| `tools/browser-check.mjs` | Browser interaction checks and unedited viewport capture |
| `tools/verify-artifact.ts` | Local limits, source-URL and canonical-dossier verification |

## Assemble the entry artifact

```sh
MAKEFUN_OUTPUT_DIR=.verification/out1 node main.ts
MAKEFUN_OUTPUT_DIR=.verification/out2 node main.ts
diff -r .verification/out1 .verification/out2
node tools/verify-artifact.ts .verification/out1
```

Each output directory must be fresh or empty. `main.ts` validates the source tree and all four PNG captures before copying, rejects input/output overlap, and preserves the dossier library’s exact canonical bytes. The result contains only `app/`, `screenshots/` and `dossier.json`. No dependencies or network access are needed for assembly or artifact verification. The normal container destination is `/output`; `MAKEFUN_OUTPUT_DIR` provides the local equivalent.

## Browser verification and captures

The included interaction checker starts the local server and drives an existing Chromium installation through Playwright. The final run passed **126 checks** with zero browser errors, missing files, external requests or page overflow at both viewport sizes. It covers every navigation route and topic link, all year values and tabs, every indicator search result, regional search/sort/reset, data tables, source dialogs, keyboard controls, phone layouts, and direct loading of the skip-link hash. Its local report goes under ignored `.verification/`.

To rerun it, point to an **already installed** Playwright module and Chromium binary
(the checker imports `playwright-core` from the repository's `node_modules/`):

```sh
CHROMIUM_PATH=/absolute/path/to/chrome \
node tools/browser-check.mjs
```

Add `--capture` to write the four competition captures to `screenshots/`; without that flag, preview captures go under `.verification/`. The script takes real browser viewport screenshots and does not edit, composite or re-encode them.

| Capture | Viewport | PNG bytes |
| --- | --- | ---: |
| [01-cover-dashboard.png](screenshots/01-cover-dashboard.png) | 1280 × 800 | 147,131 |
| [02-economy.png](screenshots/02-economy.png) | 1280 × 800 | 123,225 |
| [03-regions.png](screenshots/03-regions.png) | 1280 × 800 | 134,866 |
| [04-phone.png](screenshots/04-phone.png) | 390 × 844 | 65,437 |

All four are below 256 KiB and meet the 360–1280 pixel dimension limits. The cover is the populated dashboard. The static app has 18 files and no external URLs, fonts, frameworks or chart libraries. Its initial load consists of ten local files; the remaining topic modules load on demand.

MIT licensed. STATISTIKA is an independent presentation of public statistics and has no affiliation with BPS or the World Bank.
