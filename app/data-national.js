// Frozen observations; research references and retrieval details are in docs/data-sources.md.
// Monetary GDP is current US dollars; growth is real annual growth, not the change in dollar GDP.
export const years = [2020, 2021, 2022, 2023, 2024, 2025];
export const national = {
  population: [274.814866, 276.758053, 278.830529, 281.190067, 283.487931, 285.721236],
  gdp: [1.059054842699, 1.186509691087, 1.319101183380, 1.371166925750, 1.396301788462, 1.445642584164],
  gdpPerCapita: [3853.70, 4287.17, 4730.83, 4876.30, 4925.44, 5059.63],
  gdpPPP: [11729.37, 12757.07, 14282.67, 15428.39, 16472.48, 17659.79],
  growth: [-2.07, 3.70, 5.31, 5.05, 5.03, 5.11],
  inflation: [1.92, 1.56, 4.21, 3.67, 2.18, 1.91],
  urban: [56.28, 56.88, 57.49, 58.12, 58.8, 59.39],
  agriculture: [13.6984, 13.2802, 12.3997, 12.5294, 12.6097, 13.0995],
  industry: [38.2384, 39.8448, 41.4293, 40.2158, 39.3184, 38.7077],
  services: [44.4134, 42.8228, 41.7909, 42.8793, 43.7709, 43.9417],
};

export function observations(indicator, endYear = 2024) {
  return national[indicator].slice(0, years.indexOf(endYear) + 1);
}

export function sectorShares(year = 2024) {
  const i = years.indexOf(year);
  const items = [
    { label: 'Services', value: national.services[i] },
    { label: 'Industry', value: national.industry[i] },
    { label: 'Agriculture', value: national.agriculture[i] },
  ];
  return [...items, { label: 'Net taxes & other', value: 100 - items.reduce((sum, item) => sum + item.value, 0) }];
}

export const latest = {
  populationGrowth: 0.8, density: 149, ages: [{ label: '0–14 years', value: 24.6 }, { label: '15–64 years', value: 68.1 }, { label: '65+ years', value: 7.3 }],
  unemployment: [{ year: 2024, value: 4.9 }, { year: 2025, value: 4.85 }],
  labourForce: 155, informal: 57.8, wage: 3.33,
  poverty: [{ label: 'Sep 2024', value: 8.57 }, { label: 'Mar 2025', value: 8.47 }, { label: 'Mar 2026', value: 8.07 }],
  povertyPeople: 22.93, gini: 0.368, povertyLine: 669235,
  foodInflation: 4.82, coreInflation: 2.56,
  exports: 22.2, imports: 20.4, fdi: 24.2, gni: 4910,
  life: 71.3, lifeWomen: 73.4, lifeMen: 69.2, fertility: 2.1, internet: 72.8,
  literacy: 96, primary: 100.0, secondary: 98.8, healthSpending: 2.70,
};

export const exportPartners = [
  { label: 'China', value: 25.09 }, { label: 'United States', value: 9.00 },
  { label: 'Japan', value: 8.03 }, { label: 'India', value: 7.84 }, { label: 'Singapore', value: 4.87 },
];
export const exportProducts = [
  { label: 'Other coal', value: 24.695 }, { label: 'Refined palm oil', value: 19.630 },
  { label: 'Ferro-nickel', value: 15.290 }, { label: 'Bituminous coal', value: 9.687 }, { label: 'Copper ores', value: 8.326 },
];

export const sourceNotes = [
  ['World Bank · World Development Indicators', 'Population, urban share, GDP, GDP per capita, PPP, annual-average consumer inflation and sector value added: 2020–2025. National profile figures: 2024 unless labelled otherwise. The year selector ends each annual series at the selected year.', 'SP.POP.TOTL · NY.GDP.MKTP.CD · NY.GDP.PCAP.CD · FP.CPI.TOTL.ZG'],
  ['BPS · Statistics Indonesia', 'GDP growth: 2025. Open unemployment: 2024 and August 2025. Labour force, informal employment and employee wages: August 2025. Poverty: September 2024, March 2025 and March 2026. Gini ratio and national poverty line: March 2026. Rounded profile figures follow the supplied statistical snapshot.', 'Sakernas · Susenas · National accounts'],
  ['BPS · Regional accounts and population estimates', 'Ten selected provinces, all 2024. Population is the mid-year estimate. Density is people per square kilometre, rounded, from the published population and area table. GRDP per capita is annual output at current prices in million rupiah, including oil and gas. Regional figures were cross-checked against dated reproductions of BPS tables.', 'Population: BPS 2024 · Regional accounts: 2010 series, 2024'],
  ['World Bank · WITS / UN Comtrade', 'Export partners and five leading HS6 products: 2023 merchandise trade. The export and import headline shares: World Bank, 2024, goods and services. These are different coverage definitions and should not be compared as identical series.', 'WITS Indonesia Trade Summary, 2023'],
  ['Health & education · World Bank / UNESCO / WHO', 'Life expectancy and school enrolment: 2024. Fertility and current health spending: 2023. Adult literacy (ages 15+): 2020, the most recent available WDI observation checked. Gross enrolment can reach or exceed 100% because pupils may be outside the official school age.', 'SP.DYN.LE00.IN · SE.ADT.LITR.ZS · SE.PRM.ENRR · SH.XPD.CHEX.GD.ZS'],
  ['Price snapshots · BPS, via published reporting', 'Food inflation 4.82% and core inflation 2.56%: October 2026, year on year, as reported by Trading Economics from BPS. Poverty line Rp669,235 per person per month: March 2026, BPS release reported by ANTARA. These dated snapshots remain independent of the annual chart selector.', 'October 2026 CPI · March 2026 poverty release'],
];
