// BPS 2024 mid-year estimates; density rounded to people/km².
// GRDP per capita: BPS, current prices, 2024, converted from thousand to million rupiah.
// Dated verification copies and original BPS table references: docs/data-sources.md.
export const provinceSource = 'BPS, 2024';
export const provinces = [
  { name: 'West Java', native: 'Jawa Barat', island: 'Java', population: 50.3452, density: 1359, grdp: 56.080 },
  { name: 'East Java', native: 'Jawa Timur', island: 'Java', population: 41.8145, density: 870, grdp: 75.770 },
  { name: 'Central Java', native: 'Jawa Tengah', island: 'Java', population: 37.8923, density: 1104, grdp: 47.972 },
  { name: 'North Sumatra', native: 'Sumatera Utara', island: 'Sumatra', population: 15.5885, density: 215, grdp: 73.575 },
  { name: 'Banten', native: 'Banten', island: 'Java', population: 12.4314, density: 1329, grdp: 70.275 },
  { name: 'DKI Jakarta', native: 'DKI Jakarta', island: 'Java', population: 10.6849, density: 16165, grdp: 344.349 },
  { name: 'South Sulawesi', native: 'Sulawesi Selatan', island: 'Sulawesi', population: 9.4634, density: 209, grdp: 73.573 },
  { name: 'Lampung', native: 'Lampung', island: 'Sumatra', population: 9.4196, density: 281, grdp: 51.370 },
  { name: 'South Sumatra', native: 'Sumatera Selatan', island: 'Sumatra', population: 8.8373, density: 102, grdp: 75.132 },
  { name: 'Bali', native: 'Bali', island: 'Bali & Nusa Tenggara', population: 4.4333, density: 793, grdp: 67.318 },
];
