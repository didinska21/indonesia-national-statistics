# Statistical research register

Checked 27 November 2026. Application values are frozen in local modules. References below document the research; the application itself displays plain source names and observation years and does not fetch these addresses. Text, charts, layout and identity were written for STATISTIKA.

## National series

World Bank API, World Development Indicators, country `IDN`, source 2. Dates 2020–2025; the API reported an update of 11 November 2026. The supplied brief’s rounded 2024 snapshot is retained for profile cards (including GNI per capita US$4,910). The API’s current GNI revision was US$4,920 and is not silently substituted for that supplied snapshot.

| Series | WDI code | Stored values, 2020 through 2025 |
| --- | --- | --- |
| Population, million | SP.POP.TOTL | 274.814866; 276.758053; 278.830529; 281.190067; 283.487931; 285.721236 |
| GDP, current US$ trillion | NY.GDP.MKTP.CD | 1.059055; 1.186510; 1.319101; 1.371167; 1.396302; 1.445643 |
| GDP per capita, current US$ | NY.GDP.PCAP.CD | 3,853.70; 4,287.17; 4,730.83; 4,876.30; 4,925.44; 5,059.63 |
| GDP per capita, current international dollars | NY.GDP.PCAP.PP.CD | 11,729.37; 12,757.07; 14,282.67; 15,428.39; 16,472.48; 17,659.79 |
| Real GDP growth, % | NY.GDP.MKTP.KD.ZG | −2.07; 3.70; 5.31; 5.05; 5.03; **5.11 (BPS, supplied brief)** |
| CPI inflation, annual average % | FP.CPI.TOTL.ZG | 1.92; 1.56; 4.21; 3.67; 2.18; 1.91 |
| Urban population, % | SP.URB.TOTL.IN.ZS | 56.28; 56.88; 57.49; 58.12; 58.8 (brief rounding); 59.39 |
| Agriculture value added, % GDP | NV.AGR.TOTL.ZS | 13.6984; 13.2802; 12.3997; 12.5294; 12.6097; 13.0995 |
| Industry incl. construction, % GDP | NV.IND.TOTL.ZS | 38.2384; 39.8448; 41.4293; 40.2158; 39.3184; 38.7077 |
| Services value added, % GDP | NV.SRV.TOTL.ZS | 44.4134; 42.8228; 41.7909; 42.8793; 43.7709; 43.9417 |

Verification queries:

- https://api.worldbank.org/v2/country/IDN/indicator/NY.GDP.MKTP.KD.ZG?format=json&date=2020:2024
- https://api.worldbank.org/v2/country/IDN/indicator/NY.GDP.MKTP.CD;FP.CPI.TOTL.ZG;SP.POP.TOTL;SP.URB.TOTL.IN.ZS?source=2&format=json&date=2020:2025&per_page=100
- https://api.worldbank.org/v2/country/IDN/indicator/NY.GDP.PCAP.CD;NY.GDP.PCAP.PP.CD;NY.GNP.PCAP.CD?source=2&format=json&date=2020:2025&per_page=100
- https://api.worldbank.org/v2/country/IDN/indicator/NV.AGR.TOTL.ZS;NV.IND.TOTL.ZS;NV.SRV.TOTL.ZS?source=2&format=json&date=2020:2025&per_page=100

Donut shares include a remainder calculated as 100 less the three value-added shares. This remainder is labelled “Net taxes & other” and is not presented as a separately observed sector. Real growth and current-dollar GDP are distinct measures.

## Provincial sample, all 2024

The original BPS tables were behind a browser verification page. Their values were verified using dated public reproductions, with the original BPS reference followed where available. No BPS layout, text, branding, insignia or images have been reused.

- Population and density: *Provinces of Indonesia*, revision dated 31 May 2025. Table explicitly states **mid-2024**, cites Badan Pusat Statistik, Jakarta, 2025. Density is the rounded population-to-area comparison (not additional precision invented from rounded input areas): https://en.wikipedia.org/wiki/Provinces_of_Indonesia?oldid=1293207762
- GRDP per capita: *List of Indonesian provinces by GDP per capita*, revision dated 19 July 2025. Table explicitly states **2024**; original BPS table **[2010 Series] Gross Regional Domestic Product Per Capita (Thousand Rupiah)**: https://en.wikipedia.org/w/index.php?title=List_of_Indonesian_provinces_by_GDP_per_capita&oldid=1301444335
- Original BPS population table: https://www.bps.go.id/id/statistics-table/2/MTk3NSMy/jumlah-penduduk-pertengahan-tahun--ribu-jiwa-.html
- Original BPS regional accounts table: https://www.bps.go.id/id/statistics-table/2/Mjg4IzI=/-seri-2010--produk-domestik-regional-bruto-per-kapita--ribu-rupiah-.html

| Province | Mid-year population, million | Density, people/km² | GRDP per capita, Rp million, current prices |
| --- | ---: | ---: | ---: |
| West Java | 50.3452 | 1,359 | 56.080 |
| East Java | 41.8145 | 870 | 75.770 |
| Central Java | 37.8923 | 1,104 | 47.972 |
| North Sumatra | 15.5885 | 215 | 73.575 |
| Banten | 12.4314 | 1,329 | 70.275 |
| DKI Jakarta | 10.6849 | 16,165 | 344.349 |
| South Sulawesi | 9.4634 | 209 | 73.573 |
| Lampung | 9.4196 | 281 | 51.370 |
| South Sumatra | 8.8373 | 102 | 75.132 |
| Bali | 4.4333 | 793 | 67.318 |

The brief’s approximate 50.5 million for West Java is refined to the verified BPS 50.3452 million. This is a selected sample, not a ranking of all Indonesian provinces. National population cards use World Bank estimates; province figures use BPS estimates and should not be forced to sum to the World Bank total.

## Labour and poverty

From the supplied verified brief: BPS open unemployment 4.9% (2024), 4.85% (August 2025); labour force approximately 155 million, informal employment 57.8%, average employee wage approximately Rp3.33 million/month (August 2025). Only these two verified unemployment observations are plotted; no intervening points are invented.

BPS poverty rate 8.57% (September 2024), 8.47% (March 2025), 8.07%, or 22.93 million people (March 2026); Gini ratio 0.368 (March 2026), from the supplied verified brief.

The national poverty line **Rp669,235 per person per month, March 2026** was additionally checked in ANTARA’s reporting of the BPS release on 5 August 2026:

https://en.antaranews.com/news/425647/indonesias-poverty-rate-falls-to-807-pct-lowest-in-recent-years

Formal employment share (42.2%) is calculated as the remainder of the informal share. It has the same employed-person denominator. It does not share unemployment’s labour-force denominator.

## Price comparison

The supplied brief provides World Bank annual-average CPI 2.18% (2024) and BPS December-on-December CPI 1.57% (2024). Their time bases are explicitly distinguished.

Food inflation **4.82%** and core inflation **2.56%**, both year-on-year in **October 2026**, checked in the current Statistics Indonesia series as reported by Trading Economics. The food/core snapshot retains its date while the annual CPI chart’s year changes.

- https://tradingeconomics.com/indonesia/food-inflation
- https://tradingeconomics.com/indonesia/core-inflation-rate

## Trade

World Bank WDI 2024: exports 22.2% of GDP, imports 20.4%, FDI US$24.2 billion, supplied verified brief. The net export share of +1.8 percentage points of GDP is calculated from those rounded shares.

World Bank WITS / UN Comtrade, **2023 merchandise trade**, verified at:

https://wits.worldbank.org/CountryProfile/en/Country/IDN/Year/2023/Summarytext

- Exports (FOB): US$258.774 billion; imports (CIF): US$221.886 billion. Difference calculated: +US$36.888 billion.
- Top export partners, shares of goods exports: China 25.09%; United States 9.00%; Japan 8.03%; India 7.84%; Singapore 4.87%.
- Top five HS6 exports, US$ billion: other coal 24.695; refined palm oil and liquid fractions 19.630; ferro-nickel 15.290; bituminous coal 9.687; copper ores and concentrates 8.326.

Product labels are shortened, original descriptions are recorded here. The goods/services GDP shares differ in coverage and year from merchandise trade and are labelled accordingly.

## Health and education

Supplied verified World Bank snapshot: life expectancy at birth 71.3 years (women 73.4; men 69.2), internet users 72.8% (2024); fertility 2.1 births per woman (2023).

Additional API verification:

- Adult literacy **96% (2020)**, the most recent nonempty observation returned: https://api.worldbank.org/v2/country/IDN/indicator/SE.ADT.LITR.ZS?format=json&mrnev=1
- Primary gross enrolment **100.0363% (2024)**, displayed approximately 100%; secondary gross enrolment **98.8364% (2024)**, displayed 98.8%.
- Current health expenditure **2.70239949% of GDP (2023)**, displayed 2.70%.
- https://api.worldbank.org/v2/country/IDN/indicator/SE.ADT.LITR.ZS;SE.PRM.ENRR;SE.SEC.ENRR;SH.XPD.CHEX.GD.ZS?source=2&format=json&date=2023:2024&per_page=100

Age 15–64 share is calculated as 100 − 24.6 − 7.3 = 68.1%; rural share as 100 − 58.8 = 41.2%. The displayed source notes identify both derivations.
