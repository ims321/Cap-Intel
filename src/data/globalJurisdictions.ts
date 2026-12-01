import type {
  CoverageLevel,
  DeliveryModelKey,
  JurisdictionLegalProfile,
  LegalRule,
  LegalRuleStatus,
} from '../types/capital';

export const LEGAL_REVIEWED_DATE = '2026-11-24';
export const PROTO_LEGAL_NOTICE = 'Prototype — verify with counsel';

export interface CoverageSpec {
  label: string;
  desc: string;
}

export const COVERAGE: Record<CoverageLevel, CoverageSpec> = {
  mapped: {
    label: 'Mapped',
    desc: 'Rule set mapped with statutory citations. Decision support only — verify with counsel.',
  },
  partial: {
    label: 'Partial',
    desc: 'Core national/sub-national statutes cited; specific ceilings or procedures marked "Unsettled — to be mapped". Verify with counsel.',
  },
  template: {
    label: 'Template only',
    desc: 'Template only — verify every point with counsel before relying on matching or financing structures.',
  },
};

export const REGIONS = [
  'North Africa',
  'West Africa',
  'Central Africa',
  'East Africa',
  'Southern Africa',
  'South Asia',
  'Asia-Pacific',
  'Middle East',
  'Europe',
  'Americas',
] as const;

export type GlobalRegion = (typeof REGIONS)[number];

export type TierKey = 'nat' | 'prov' | 'metro' | 'muni' | 'soe' | 'spv';

export interface CountryInfo {
  cc: string;
  name: string;
  region: GlobalRegion;
  ccy: string;
  blocs: string[];
  africa: boolean;
  atlas: string;
  ll: [number, number];
}

export interface PppFrameworkMeta {
  law: string;
  unit: string;
  unsolicited: 'restricted' | 'permitted-with-rules' | 'unclear';
  note: string;
}

export interface JurisdictionSpec {
  key: string;
  canonicalKey: string;
  cc: string;
  country: string;
  region: GlobalRegion | 'Continental';
  tier: TierKey;
  tierLabel: string;
  label: string;
  level: string;
  ccy: string;
  fx: 'prohibited' | 'approval' | 'allowed' | 'unsettled';
  fxCite: string;
  sovereign: boolean;
  owner: string;
  ppp: PppFrameworkMeta;
  coverage: CoverageLevel;
  closeExtra: string;
  blocs: string[];
  aliasOf?: string;
}

type CountryTuple = [
  string, // cc
  string, // name
  GlobalRegion,
  string, // currency
  string[], // blocs
  string | null, // atlas name
  [number, number], // [lat, lon]
];

/**
 * 54 African Union states + India + Nepal + Major Global Infrastructure Markets.
 */
export const COUNTRY_ROWS: CountryTuple[] = [
  // North Africa
  ['dz', 'Algeria', 'North Africa', 'DZD', ['AMU'], null, [28, 2.6]],
  ['eg', 'Egypt', 'North Africa', 'EGP', ['COMESA'], null, [26.8, 30.8]],
  ['ly', 'Libya', 'North Africa', 'LYD', ['AMU', 'COMESA'], null, [26.3, 17.2]],
  ['mr', 'Mauritania', 'North Africa', 'MRU', ['AMU'], null, [20.3, -10.3]],
  ['ma', 'Morocco', 'North Africa', 'MAD', ['AMU'], null, [31.8, -7.1]],
  ['tn', 'Tunisia', 'North Africa', 'TND', ['AMU', 'COMESA'], null, [34, 9.5]],
  // West Africa
  ['bj', 'Benin', 'West Africa', 'XOF', ['ECOWAS', 'WAEMU'], null, [9.3, 2.3]],
  ['bf', 'Burkina Faso', 'West Africa', 'XOF', ['WAEMU', 'AES'], null, [12.3, -1.6]],
  ['cv', 'Cabo Verde', 'West Africa', 'CVE', ['ECOWAS'], null, [15.1, -23.6]],
  ['ci', "Côte d'Ivoire", 'West Africa', 'XOF', ['ECOWAS', 'WAEMU'], null, [7.5, -5.5]],
  ['gm', 'Gambia', 'West Africa', 'GMD', ['ECOWAS'], null, [13.4, -15.4]],
  ['gh', 'Ghana', 'West Africa', 'GHS', ['ECOWAS'], null, [7.9, -1]],
  ['gn', 'Guinea', 'West Africa', 'GNF', ['ECOWAS'], null, [10.4, -10.9]],
  ['gw', 'Guinea-Bissau', 'West Africa', 'XOF', ['ECOWAS', 'WAEMU'], null, [12, -15]],
  ['lr', 'Liberia', 'West Africa', 'LRD', ['ECOWAS'], null, [6.4, -9.4]],
  ['ml', 'Mali', 'West Africa', 'XOF', ['WAEMU', 'AES'], null, [17.6, -3.9]],
  ['ne', 'Niger', 'West Africa', 'XOF', ['WAEMU', 'AES'], null, [17.6, 8.1]],
  ['ng', 'Nigeria', 'West Africa', 'NGN', ['ECOWAS'], null, [9.1, 8.7]],
  ['sn', 'Senegal', 'West Africa', 'XOF', ['ECOWAS', 'WAEMU'], null, [14.5, -14.5]],
  ['sl', 'Sierra Leone', 'West Africa', 'SLE', ['ECOWAS'], null, [8.5, -11.8]],
  ['tg', 'Togo', 'West Africa', 'XOF', ['ECOWAS', 'WAEMU'], null, [8.6, 0.8]],
  // Central Africa
  ['bi', 'Burundi', 'Central Africa', 'BIF', ['EAC', 'COMESA'], null, [-3.4, 29.9]],
  ['cm', 'Cameroon', 'Central Africa', 'XAF', ['CEMAC'], null, [7.4, 12.4]],
  ['cf', 'Central African Republic', 'Central Africa', 'XAF', ['CEMAC'], 'Central African Rep.', [6.6, 20.9]],
  ['td', 'Chad', 'Central Africa', 'XAF', ['CEMAC'], null, [15.5, 18.7]],
  ['cg', 'Congo', 'Central Africa', 'XAF', ['CEMAC'], null, [-0.7, 15.2]],
  ['cd', 'DR Congo', 'Central Africa', 'CDF', ['SADC', 'EAC', 'COMESA'], 'Dem. Rep. Congo', [-4, 21.8]],
  ['gq', 'Equatorial Guinea', 'Central Africa', 'XAF', ['CEMAC'], 'Eq. Guinea', [1.6, 10.3]],
  ['ga', 'Gabon', 'Central Africa', 'XAF', ['CEMAC'], null, [-0.8, 11.6]],
  ['st', 'São Tomé and Príncipe', 'Central Africa', 'STN', [], null, [0.2, 6.6]],
  // East Africa
  ['km', 'Comoros', 'East Africa', 'KMF', ['SADC', 'COMESA'], null, [-11.7, 43.3]],
  ['dj', 'Djibouti', 'East Africa', 'DJF', ['COMESA'], null, [11.8, 42.6]],
  ['er', 'Eritrea', 'East Africa', 'ERN', ['COMESA'], null, [15.2, 39.8]],
  ['et', 'Ethiopia', 'East Africa', 'ETB', ['COMESA'], null, [9.1, 40.5]],
  ['ke', 'Kenya', 'East Africa', 'KES', ['EAC', 'COMESA'], null, [0, 37.9]],
  ['mg', 'Madagascar', 'East Africa', 'MGA', ['SADC', 'COMESA'], null, [-19, 46.9]],
  ['mu', 'Mauritius', 'East Africa', 'MUR', ['SADC', 'COMESA'], null, [-20.3, 57.6]],
  ['rw', 'Rwanda', 'East Africa', 'RWF', ['EAC', 'COMESA'], null, [-1.9, 29.9]],
  ['sc', 'Seychelles', 'East Africa', 'SCR', ['SADC', 'COMESA'], null, [-4.7, 55.5]],
  ['so', 'Somalia', 'East Africa', 'SOS', ['EAC', 'COMESA'], null, [5.2, 46.2]],
  ['ss', 'South Sudan', 'East Africa', 'SSP', ['EAC'], 'S. Sudan', [7.3, 30.3]],
  ['sd', 'Sudan', 'East Africa', 'SDG', ['COMESA'], null, [15.6, 30.2]],
  ['tz', 'Tanzania', 'East Africa', 'TZS', ['EAC', 'SADC'], null, [-6.4, 34.9]],
  ['ug', 'Uganda', 'East Africa', 'UGX', ['EAC', 'COMESA'], null, [1.4, 32.3]],
  // Southern Africa
  ['ao', 'Angola', 'Southern Africa', 'AOA', ['SADC'], null, [-11.2, 17.9]],
  ['bw', 'Botswana', 'Southern Africa', 'BWP', ['SADC', 'SACU'], null, [-22.3, 24.7]],
  ['sz', 'Eswatini', 'Southern Africa', 'SZL', ['SADC', 'SACU', 'COMESA'], 'eSwatini', [-26.5, 31.5]],
  ['ls', 'Lesotho', 'Southern Africa', 'LSL', ['SADC', 'SACU'], null, [-29.6, 28.2]],
  ['mw', 'Malawi', 'Southern Africa', 'MWK', ['SADC', 'COMESA'], null, [-13.3, 34.3]],
  ['mz', 'Mozambique', 'Southern Africa', 'MZN', ['SADC'], null, [-18.7, 35.5]],
  ['na', 'Namibia', 'Southern Africa', 'NAD', ['SADC', 'SACU'], null, [-22.6, 17.1]],
  ['za', 'South Africa', 'Southern Africa', 'ZAR', ['SADC', 'SACU'], null, [-29, 24]],
  ['zm', 'Zambia', 'Southern Africa', 'ZMW', ['SADC', 'COMESA'], null, [-13.1, 27.8]],
  ['zw', 'Zimbabwe', 'Southern Africa', 'ZWG', ['SADC', 'COMESA'], null, [-19, 29.2]],
  // South Asia (India + Nepal + neighbours)
  ['in', 'India', 'South Asia', 'INR', ['SAARC'], null, [21, 78]],
  ['np', 'Nepal', 'South Asia', 'NPR', ['SAARC'], null, [28.39, 84.12]],
  ['bd', 'Bangladesh', 'South Asia', 'BDT', ['SAARC'], null, [23.7, 90.4]],
  ['pk', 'Pakistan', 'South Asia', 'PKR', ['SAARC'], null, [30.4, 69.3]],
  ['lk', 'Sri Lanka', 'South Asia', 'LKR', ['SAARC'], null, [7.9, 80.7]],
  // Asia-Pacific
  ['id', 'Indonesia', 'Asia-Pacific', 'IDR', ['ASEAN'], null, [-2.5, 118.0]],
  ['vn', 'Vietnam', 'Asia-Pacific', 'VND', ['ASEAN'], null, [14.1, 108.3]],
  ['ph', 'Philippines', 'Asia-Pacific', 'PHP', ['ASEAN'], null, [12.9, 121.8]],
  ['th', 'Thailand', 'Asia-Pacific', 'THB', ['ASEAN'], null, [15.9, 100.9]],
  ['jp', 'Japan', 'Asia-Pacific', 'JPY', ['OECD'], null, [36.2, 138.3]],
  ['kr', 'South Korea', 'Asia-Pacific', 'KRW', ['OECD'], 'South Korea', [35.9, 127.8]],
  ['cn', 'China', 'Asia-Pacific', 'CNY', ['BRICS'], null, [35.9, 104.2]],
  ['au', 'Australia', 'Asia-Pacific', 'AUD', ['OECD'], null, [-25.3, 133.8]],
  // Middle East
  ['ae', 'United Arab Emirates', 'Middle East', 'AED', ['GCC'], 'United Arab Emirates', [23.4, 53.8]],
  ['sa', 'Saudi Arabia', 'Middle East', 'SAR', ['GCC'], null, [23.9, 45.1]],
  ['jo', 'Jordan', 'Middle East', 'JOD', [], null, [30.6, 36.2]],
  ['om', 'Oman', 'Middle East', 'OMR', ['GCC'], null, [21.5, 55.9]],
  // Europe
  ['gb', 'United Kingdom', 'Europe', 'GBP', ['OECD'], 'United Kingdom', [55.4, -3.4]],
  ['de', 'Germany', 'Europe', 'EUR', ['EU', 'OECD'], null, [51.2, 10.5]],
  ['fr', 'France', 'Europe', 'EUR', ['EU', 'OECD'], null, [46.2, 2.2]],
  ['es', 'Spain', 'Europe', 'EUR', ['EU', 'OECD'], null, [40.5, -3.7]],
  ['it', 'Italy', 'Europe', 'EUR', ['EU', 'OECD'], null, [41.9, 12.6]],
  ['nl', 'Netherlands', 'Europe', 'EUR', ['EU', 'OECD'], null, [52.1, 5.3]],
  ['pl', 'Poland', 'Europe', 'PLN', ['EU', 'OECD'], null, [51.9, 19.1]],
  ['tr', 'Turkey', 'Europe', 'TRY', ['OECD'], null, [39.0, 35.2]],
  // Americas
  ['us', 'United States', 'Americas', 'USD', ['OECD'], 'United States of America', [39.8, -98.6]],
  ['ca', 'Canada', 'Americas', 'CAD', ['OECD'], null, [56.1, -106.3]],
  ['br', 'Brazil', 'Americas', 'BRL', ['BRICS', 'Mercosur'], null, [-14.2, -51.9]],
  ['mx', 'Mexico', 'Americas', 'MXN', ['OECD', 'USMCA'], null, [23.6, -102.5]],
  ['co', 'Colombia', 'Americas', 'COP', ['OECD', 'Pacific Alliance'], null, [4.6, -74.3]],
  ['cl', 'Chile', 'Americas', 'CLP', ['OECD', 'Pacific Alliance'], null, [-35.7, -71.5]],
  ['pe', 'Peru', 'Americas', 'PEN', ['Pacific Alliance'], null, [-9.2, -75.0]],
];

export const COUNTRIES: Record<string, CountryInfo> = {};
export const COUNTRY_BY_NAME: Record<string, CountryInfo> = {};
export const ATLAS_TO_CANON: Record<string, string> = {};

COUNTRY_ROWS.forEach(([cc, name, region, ccy, blocs, atlas, ll]) => {
  const africa = [
    'North Africa',
    'West Africa',
    'Central Africa',
    'East Africa',
    'Southern Africa',
  ].includes(region);
  const entry: CountryInfo = {
    cc,
    name,
    region,
    ccy,
    blocs,
    africa,
    atlas: atlas || name,
    ll,
  };
  COUNTRIES[cc] = entry;
  COUNTRY_BY_NAME[name] = entry;
  ATLAS_TO_CANON[atlas || name] = name;
});

export const COUNTRIES_LIST: CountryInfo[] = Object.values(COUNTRIES);

export const GEO_ALIAS: Record<string, string> = {
  DRC: 'DR Congo',
  'Democratic Republic of the Congo': 'DR Congo',
  'Dem. Rep. Congo': 'DR Congo',
  'Congo-Kinshasa': 'DR Congo',
  "Côte d’Ivoire": "Côte d'Ivoire",
  "Cote d'Ivoire": "Côte d'Ivoire",
  'Ivory Coast': "Côte d'Ivoire",
  'Republic of the Congo': 'Congo',
  'Congo-Brazzaville': 'Congo',
  eSwatini: 'Eswatini',
  Swaziland: 'Eswatini',
  'S. Sudan': 'South Sudan',
  'Central African Rep.': 'Central African Republic',
  'Eq. Guinea': 'Equatorial Guinea',
  'Cape Verde': 'Cabo Verde',
  Somaliland: 'Somalia',
  'The Gambia': 'Gambia',
  UEMOA: 'WAEMU',
  'EAC region': 'EAC',
  MENA: 'North Africa',
  'Pan-African': 'Africa',
  'Sub-Saharan Africa': 'Africa',
  'United States of America': 'United States',
  USA: 'United States',
  UK: 'United Kingdom',
  UAE: 'United Arab Emirates',
  Korea: 'South Korea',
  'Emerging markets': 'Global',
};

export function canonGeo(g: string): string {
  const s = String(g || '').trim();
  return GEO_ALIAS[s] || s;
}

export function countryInfo(name: string): CountryInfo | null {
  return COUNTRY_BY_NAME[canonGeo(name)] || null;
}

export const TIERS: Record<
  TierKey,
  { label: string; short: string; level: string; sovereign: boolean; owner: string }
> = {
  nat: {
    label: 'National government',
    short: 'National',
    level: 'National',
    sovereign: true,
    owner: 'Ministry of Finance / line ministry',
  },
  prov: {
    label: 'Provincial / state / regional government',
    short: 'Provincial / state',
    level: 'Provincial / state',
    sovereign: false,
    owner: 'Provincial / state government (treasury or finance department)',
  },
  metro: {
    label: 'Metro / city government',
    short: 'Metro / city',
    level: 'Metro / city',
    sovereign: false,
    owner: 'City government (city manager / treasurer)',
  },
  muni: {
    label: 'Municipal / local / county government',
    short: 'Municipal / local',
    level: 'Municipal / local',
    sovereign: false,
    owner: 'Local government (accounting officer / treasurer)',
  },
  soe: {
    label: 'SOE / utility / parastatal',
    short: 'SOE / utility',
    level: 'SOE / utility',
    sovereign: false,
    owner: 'State-owned entity or utility (board / accounting authority)',
  },
  spv: {
    label: 'Special-purpose vehicle (public or PPP)',
    short: 'SPV',
    level: 'SPV',
    sovereign: false,
    owner: 'Special-purpose vehicle (company board)',
  },
};

export const TIER_ORDER: TierKey[] = ['nat', 'prov', 'metro', 'muni', 'soe', 'spv'];

export const COUNTRY_TIERS: Record<string, Partial<Record<TierKey, string>>> = {
  za: {
    nat: 'National government',
    prov: 'Provincial government',
    metro: 'Metropolitan municipality (e.g. Johannesburg, Tshwane, Cape Town, eThekwini)',
    muni: 'Local municipality',
    soe: 'SOE / PPP (PFMA, TR16)',
    spv: 'Municipal entity / PPP SPV',
  },
  ke: {
    nat: 'National government',
    muni: 'County government (e.g. Nairobi City County, Mombasa)',
    soe: 'State corporation',
    spv: 'PPP project company (SPV)',
  },
  ng: {
    nat: 'Federal government',
    prov: 'State government (e.g. Lagos State, Kano State)',
    muni: 'Local government area (LGA)',
    soe: 'Federal / state SOE or agency',
    spv: 'PPP SPV / concessionaire',
  },
  gh: {
    nat: 'National government',
    muni: 'MMDA (Metropolitan, Municipal or District Assembly — e.g. Accra)',
    soe: 'State-owned enterprise',
    spv: 'PPP SPV',
  },
  in: {
    nat: 'Union (Government of India)',
    prov: 'State government (e.g. Maharashtra, Gujarat)',
    muni: 'Urban Local Body (Municipal Corporation / Council)',
    soe: 'State parastatal / PSU / development authority',
    spv: 'SPV (state SPV or Smart City SPV)',
  },
  np: {
    nat: 'Federal government (Government of Nepal)',
    prov: 'Provincial government (7 Provinces — e.g. Bagmati, Gandaki)',
    muni: 'Metropolitan / Sub-Metropolitan / Rural Municipality (Palika)',
    soe: 'Public enterprise / utility (e.g. NEA, KUKL)',
    spv: 'Hydro / PPP project company (SPV)',
  },
  et: {
    nat: 'Federal government',
    prov: 'Regional state',
    metro: 'Chartered city (Addis Ababa / Dire Dawa)',
    soe: 'Public enterprise',
    spv: 'PPP SPV',
  },
  rw: {
    nat: 'National government',
    metro: 'City of Kigali',
    muni: 'District',
    soe: 'Public enterprise / utility',
    spv: 'PPP SPV',
  },
  sn: {
    nat: 'National government',
    muni: 'Collectivité territoriale (commune / ville — e.g. Dakar)',
    soe: 'Public enterprise / utility',
    spv: 'PPP SPV',
  },
  ma: {
    nat: 'National government',
    prov: 'Région',
    muni: 'Commune (e.g. Casablanca)',
    soe: 'Public establishment / utility',
    spv: 'SDL (société de développement local) / PPP SPV',
  },
  cd: {
    nat: 'National government',
    prov: 'Province (incl. Kinshasa city-province)',
    muni: 'ETD (ville / commune)',
    soe: 'Public enterprise',
    spv: 'PPP SPV',
  },
  tz: {
    nat: 'Union government',
    muni: 'Local government authority (city / municipal / district council — e.g. Dar es Salaam)',
    soe: 'Public corporation / utility',
    spv: 'PPP SPV',
  },
  zm: {
    nat: 'National government',
    muni: 'Local authority (city / municipal / town council — e.g. Lusaka)',
    soe: 'State-owned enterprise',
    spv: 'PPP SPV',
  },
  ug: {
    nat: 'National government',
    muni: 'Local government (KCCA / city / district)',
    soe: 'Public corporation / utility',
    spv: 'PPP SPV',
  },
  eg: {
    nat: 'National government',
    prov: 'Governorate',
    soe: 'Public authority / utility',
    spv: 'PPP SPV',
  },
  ci: {
    nat: 'National government',
    muni: 'Collectivité (district autonome / région / commune — e.g. Abidjan)',
    soe: 'Public enterprise',
    spv: 'PPP SPV',
  },
  us: {
    nat: 'Federal government / agency',
    prov: 'State government',
    muni: 'City / County / Municipal Revenue Authority',
    soe: 'Public utility / port / transit authority',
    spv: 'P3 Project Company (SPV)',
  },
  gb: {
    nat: 'UK Central Government (HM Treasury / Departments)',
    metro: 'Combined / Mayoral Authority (e.g. Greater London)',
    muni: 'Local authority (Council)',
    soe: 'Public corporation / regulated utility',
    spv: 'Project SPV',
  },
  br: {
    nat: 'Federal Union (Governo Federal)',
    prov: 'State government (Estado)',
    muni: 'Municipality (Município — e.g. São Paulo)',
    soe: 'Mixed-capital / state enterprise (e.g. Sabesp model)',
    spv: 'SPE / Concessionaire SPV',
  },
  id: {
    nat: 'Central Government (Kementerian Keuangan / Bappenas)',
    prov: 'Provincial government (Provinsi)',
    muni: 'Regency / City government (Kabupaten / Kota)',
    soe: 'BUMN / BUMD (SOE)',
    spv: 'KPBU / PPP Executing Business Entity (BUP)',
  },
  ae: {
    nat: 'Federal Government',
    prov: 'Emirate government (e.g. Abu Dhabi, Dubai)',
    soe: 'Emirate-owned enterprise / utility (EWEC, DEWA)',
    spv: 'IPP / IWP / PPP SPV',
  },
  sa: {
    nat: 'Kingdom Central Government',
    muni: 'Amanah / Regional Municipality',
    soe: 'Public authority / SWPC / PIF portfolio entity',
    spv: 'PPP Project SPV (NCP)',
  },
};

export const CITY_HINTS: Array<[string, string]> = [
  ['Johannesburg', 'za-metro'],
  ['Tshwane', 'za-metro'],
  ['Cape Town', 'za-metro'],
  ['Ekurhuleni', 'za-metro'],
  ['eThekwini', 'za-metro'],
  ['Gauteng', 'za-prov'],
  ['Nairobi', 'ke-muni'],
  ['Mombasa', 'ke-muni'],
  ['Lagos', 'ng-prov'],
  ['Kano', 'ng-prov'],
  ['Accra', 'gh-muni'],
  ['Kumasi', 'gh-muni'],
  ['Addis Ababa', 'et-metro'],
  ['Kigali', 'rw-metro'],
  ['Dakar', 'sn-muni'],
  ['Casablanca', 'ma-muni'],
  ['Rabat', 'ma-muni'],
  ['Kinshasa', 'cd-prov'],
  ['Dar es Salaam', 'tz-muni'],
  ['Lusaka', 'zm-muni'],
  ['Kampala', 'ug-muni'],
  ['Abidjan', 'ci-muni'],
  ['Cairo', 'eg-prov'],
  ['Alexandria', 'eg-prov'],
  ['Pune', 'in-muni'],
  ['Indore', 'in-muni'],
  ['Mumbai', 'in-muni'],
  ['Bengaluru', 'in-muni'],
  ['Ahmedabad', 'in-muni'],
  ['Maharashtra', 'in-prov'],
  ['Gujarat', 'in-prov'],
  ['Madhya Pradesh', 'in-prov'],
  ['Smart City', 'in-spv'],
  ['Kathmandu', 'np-muni'],
  ['Lalitpur', 'np-muni'],
  ['Pokhara', 'np-muni'],
  ['Bharatpur', 'np-muni'],
  ['Biratnagar', 'np-muni'],
  ['Bagmati', 'np-prov'],
  ['Gandaki', 'np-prov'],
  ['New York', 'us-muni'],
  ['London', 'gb-metro'],
  ['São Paulo', 'br-muni'],
  ['Jakarta', 'id-prov'],
  ['Dubai', 'ae-prov'],
  ['Abu Dhabi', 'ae-prov'],
  ['Riyadh', 'sa-nat'],
];

export const COUNTRY_LAW: Record<string, { ppp: string; pppUnit?: string }> = {
  tn: { ppp: 'Loi n° 2015-49 du 27 novembre 2015 relative aux contrats de partenariat public-privé' },
  eg: { ppp: 'Law No. 67 of 2010 (PPP Law)', pppUnit: 'PPP Central Unit, Ministry of Finance' },
  mz: { ppp: 'Lei n.º 15/2011 (PPP, large-scale projects and business concessions)' },
  mw: { ppp: 'Public-Private Partnership Act 2011', pppUnit: 'Public Private Partnership Commission' },
  mu: { ppp: 'Public-Private Partnership Act 2004' },
  na: { ppp: 'Public-Private Partnership Act 2017 (Act No. 4 of 2017)' },
  zw: { ppp: 'Joint Ventures Act 2015 [Chapter 22:22]' },
  cm: { ppp: 'Loi n° 2006/012 du 29 décembre 2006 (contrats de partenariat)' },
  tz: { ppp: 'Public Private Partnership Act (Cap. 103)', pppUnit: 'PPP Centre' },
  ug: { ppp: 'Public Private Partnerships Act 2015', pppUnit: 'PPP Unit, Ministry of Finance' },
  rw: {
    ppp: 'Law N° 14/2016 governing public-private partnerships (verify whether amended or replaced)',
    pppUnit: 'Rwanda Development Board (PPP)',
  },
  et: {
    ppp: 'Public Private Partnership Proclamation No. 1076/2018',
    pppUnit: 'PPP Directorate General / PPP Board, Ministry of Finance',
  },
  ma: {
    ppp: 'Loi n° 86-12 relative aux contrats de PPP, as amended by Loi n° 46-18',
    pppUnit: 'Ministère de l’Économie et des Finances (PPP)',
  },
  cd: { ppp: 'Loi n° 18/016 du 9 juillet 2018 relative au partenariat public-privé', pppUnit: 'To be mapped' },
  zm: {
    ppp: 'Public-Private Partnership Act (2023 Act replacing the 2009 Act — verify current text)',
    pppUnit: 'PPP Office / Ministry of Finance (verify)',
  },
  ci: {
    ppp: 'National PPP framework under the Comité National de Pilotage des PPP (CNP-PPP) — decree-based; verify current text',
    pppUnit: 'CNP-PPP',
  },
  sn: { ppp: 'Loi n° 2021-23 du 2 mars 2021 (contrats de partenariat public-privé)', pppUnit: 'UNOCAPPP' },
  ke: { ppp: 'Public Private Partnerships Act 2021', pppUnit: 'PPP Directorate / PPP Committee' },
  gh: { ppp: 'Public Private Partnership Act 2020 (Act 1039)', pppUnit: 'PPP Office, Ministry of Finance' },
  ng: {
    ppp: 'ICRC (Establishment, etc.) Act 2005 (federal); state PPP laws where enacted (e.g. Lagos State PPP Law 2011)',
    pppUnit: 'ICRC (federal) / state PPP offices',
  },
  za: {
    ppp: 'PFMA & Treasury Regulation 16 (national/provincial); MFMA s 120 & Municipal PPP Regulations 2005 (municipal)',
    pppUnit: 'National Treasury PPP Unit / GTAC',
  },
  in: {
    ppp: 'No single PPP statute: PPPAC appraisal (central projects), state infrastructure acts, VGF Scheme (DEA)',
    pppUnit: 'Department of Economic Affairs (PPP cell) / state PPP cells',
  },
  np: {
    ppp: 'Public-Private Partnership and Investment Act 2075 (2019); Local Government Operation Act 2074 (2017)',
    pppUnit: 'Investment Board Nepal (IBN) / Ministry of Finance / Local PPP Units',
  },
};

export interface ExtendedLegalRule extends LegalRule {
  authority: string;
}

const JR = (
  q: string,
  status: LegalRuleStatus,
  authority: string,
  cite: string,
  note: string,
): ExtendedLegalRule => ({
  q,
  status,
  authority,
  cite,
  note,
  reviewed: LEGAL_REVIEWED_DATE,
});

const JU = (q: string, cite?: string, note?: string): ExtendedLegalRule =>
  JR(
    q,
    'unsettled',
    'To be mapped with local counsel',
    cite || 'Unsettled — to be mapped',
    note || 'Unsettled — to be mapped with local counsel before relying on structure.',
  );

export const REGIONAL_NOTE: Record<string, ExtendedLegalRule> = {
  WAEMU: JR(
    'Regional fiscal & monetary framework (WAEMU / UEMOA)',
    'conditional',
    'Ministry of Finance within WAEMU surveillance; BCEAO',
    'WAEMU convergence & public-debt framework (verify current regulation); AMF-UMOA regional market',
    'XOF is pegged to the euro. Public debt is subject to regional convergence criteria and national debt-committee review; sub-national borrowing typically needs central-government authorisation (tutelle). Regional bond issuance runs through the AMF-UMOA market.',
  ),
  CEMAC: JR(
    'Regional fiscal & monetary framework (CEMAC)',
    'conditional',
    'Ministry of Finance within CEMAC surveillance; BEAC',
    'CEMAC convergence framework; BEAC; COSUMAF regional market (verify)',
    'XAF is pegged to the euro. Borrowing is subject to regional convergence criteria; sub-national borrowing rules to be mapped.',
  ),
};

const ZA_MUNI_RULES: ExtendedLegalRule[] = [
  JR(
    'Borrowing for capital expenditure',
    'conditional',
    'Municipal council',
    'MFMA 56 of 2003, s 46(1)',
    'Long-term debt only for capital expenditure on property, plant or equipment, or to refinance existing long-term debt.',
  ),
  JR(
    'Council resolution & public notice',
    'approval',
    'Municipal council (resolution signed by the mayor); accounting officer signs the agreement',
    'MFMA s 46(2)–(3)',
    'At least 21 days before the council meeting, the accounting officer must publish an information statement and invite comment from National Treasury and the provincial treasury. Add 21 days to every time-to-close estimate.',
  ),
  JR(
    'Foreign-currency borrowing',
    'prohibition',
    'Prohibited',
    'MFMA s 47(a)',
    'Municipal debt must be denominated in Rand and not indexed to or affected by Rand exchange-rate movements. USD/EUR ECA or DFI loans to the municipality are not permitted.',
  ),
  JR(
    'Public-private partnerships',
    'conditional',
    'Municipal council, after National Treasury and provincial treasury views',
    'MFMA s 120; Municipal PPP Regulations (GN R309, 2005); MFMA s 33',
    'A s 120 feasibility study must show value for money, affordability and substantial risk transfer. Contracts beyond three years also trigger s 33 (public participation and treasury views). TR16 does not apply to municipalities.',
  ),
  JR(
    'Guarantees by municipality',
    'conditional',
    'Council; National Treasury approval for entities not under sole control',
    'MFMA s 50',
    'Guarantees must be within limits in the approved budget. Debt of a municipal entity under sole control may be guaranteed on the same conditions as municipal debt; other guarantees need National Treasury approval.',
  ),
  JR(
    'Guarantee of municipal debt by national / provincial government',
    'prohibition',
    'Prohibited',
    'MFMA s 51; PFMA Chapter 8',
    'Neither national nor provincial government may guarantee municipal debt except as provided in PFMA Chapter 8.',
  ),
  JR(
    'Pledging project revenue / security',
    'conditional',
    'Municipal council',
    'MFMA s 48',
    'Security may be given (e.g. cession of revenue, pledge of assets) subject to s 48 limits; assets needed for minimum basic services are protected.',
  ),
  JR(
    'Debt affordability',
    'approval',
    'Municipal council, informed by NT and provincial treasury comment',
    'MFMA s 46(3); MFMA Circular 71 (financial ratios)',
    'Circular 71 ratios (e.g. debt to revenue, debt-service cover) inform the council decision and treasury comment.',
  ),
];

interface LegalSetEntry {
  cov: CoverageLevel;
  fx: 'prohibited' | 'approval' | 'allowed' | 'unsettled';
  fxCite: string;
  closeExtra?: string;
  owner: string;
  ppp?: PppFrameworkMeta;
  summary: string;
  rules: ExtendedLegalRule[];
}

export const LEGAL_SETS: Record<string, LegalSetEntry> = {
  'za-muni': {
    cov: 'mapped',
    fx: 'prohibited',
    fxCite: 'MFMA s 47(a)',
    closeExtra: ' + 21 days (MFMA s 46(3) notice)',
    owner: 'Municipality (accounting officer: municipal manager)',
    ppp: {
      law: 'MFMA s 120; Municipal PPP Regulations (GN R309, 2005)',
      unit: 'National Treasury (views) + council',
      unsolicited: 'restricted',
      note: 'Municipal PPPs must pass the s 120 feasibility study and obtain National Treasury and provincial treasury views before council decides. Unsolicited bids cannot bypass MFMA s 110–120 competitive procurement.',
    },
    summary:
      'Long-term borrowing for capital expenditure is conditionally permitted under MFMA s 46. Foreign-currency debt is prohibited (s 47(a)). Municipal PPPs fall under MFMA s 120 and the Municipal PPP Regulations — not TR16.',
    rules: ZA_MUNI_RULES,
  },
  'za-metro': {
    cov: 'mapped',
    fx: 'prohibited',
    fxCite: 'MFMA s 47(a)',
    closeExtra: ' + 21 days (MFMA s 46(3) notice)',
    owner: 'Metropolitan municipality (city manager)',
    ppp: {
      law: 'MFMA s 120; Municipal PPP Regulations (GN R309, 2005)',
      unit: 'National Treasury (views) + council',
      unsolicited: 'restricted',
      note: 'Same MFMA framework as local municipalities.',
    },
    summary:
      'Metros (e.g. Johannesburg, Tshwane, Cape Town, eThekwini, Ekurhuleni) follow the MFMA framework (ss 46–51, 120). Stronger bond-market histories do not change the Rand-only rule in s 47(a).',
    rules: ZA_MUNI_RULES.map((r) => ({
      ...r,
      authority: r.authority.replace('Municipal council', 'Metro council'),
    })),
  },
  'za-prov': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'Borrowing Powers of Provincial Governments Act 48 of 1996',
    owner: 'Provincial department / provincial treasury',
    ppp: {
      law: 'PFMA; Treasury Regulation 16',
      unit: 'National Treasury PPP Unit / GTAC',
      unsolicited: 'restricted',
      note: 'Provincial PPPs follow TR16 Treasury approvals I, IIA, IIB and III.',
    },
    summary:
      `Provincial borrowing is governed by the Borrowing Powers of Provincial Governments Act 48 of 1996 and PFMA. Provincial PPPs follow Treasury Regulation 16. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR(
        'Provincial borrowing',
        'conditional',
        'MEC for Finance within Minister of Finance framework (Loan Coordinating Committee)',
        'Constitution s 230; Act 48 of 1996',
        'Borrowing for capital or bridging purposes only, on terms the Act sets.',
      ),
      JR(
        'Foreign-currency borrowing',
        'approval',
        'National Minister of Finance',
        'Act 48 of 1996',
        'Foreign-currency borrowing requires national ministerial approval.',
      ),
      JR(
        'Public-private partnerships',
        'approval',
        'National Treasury (TR16 approvals I, IIA, IIB, III)',
        'PFMA; Treasury Regulation 16',
        'Feasibility study followed by procurement stage approvals.',
      ),
    ],
  },
  'za-nat': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'PFMA ss 66, 71',
    owner: 'National department / National Treasury',
    ppp: {
      law: 'PFMA; Treasury Regulation 16',
      unit: 'National Treasury PPP Unit / GTAC',
      unsolicited: 'restricted',
      note: 'TR16 approvals I, IIA, IIB, III apply.',
    },
    summary:
      `National borrowing is governed by PFMA ss 66 & 71; national PPPs follow Treasury Regulation 16. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Sovereign borrowing', 'conditional', 'Minister of Finance', 'PFMA ss 66, 71', 'Minister borrows within fiscal framework.'),
      JR('Government guarantees', 'approval', 'Minister of Finance', 'PFMA s 70', 'Written concurrence required; logged as contingent liabilities.'),
      JR(
        'Public-private partnerships',
        'approval',
        'National Treasury (TR16 approvals I–III)',
        'PFMA; Treasury Regulation 16',
        'Feasibility, procurement, VfM and final PPP agreement approvals.',
      ),
    ],
  },
  'za-soe': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'PFMA s 66',
    owner: 'Schedule 2/3 public entity (accounting authority)',
    ppp: {
      law: 'PFMA; Treasury Regulation 16',
      unit: 'National Treasury PPP Unit',
      unsolicited: 'restricted',
      note: 'TR16 applies to listed public entities; SOE borrowing requires PFMA s 66 approvals.',
    },
    summary: `SOEs borrow under PFMA s 66 and PPPs follow TR16. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR(
        'Borrowing by Schedule 2 / 3 entities',
        'approval',
        'Accounting authority; Minister of Finance for Schedule 3 entities',
        'PFMA s 66(3)',
        'Schedule 3 entities require Minister of Finance approval.',
      ),
      JR('Foreign-currency borrowing', 'approval', 'Minister of Finance', 'PFMA s 66', 'Ministerial approval and FX policy required.'),
      JR('Public-private partnerships', 'approval', 'National Treasury (TR16)', 'PFMA; Treasury Regulation 16', 'Applies to listed public entities.'),
      JR('Government guarantee of SOE debt', 'approval', 'Minister of Finance', 'PFMA s 70', 'Logged as contingent liability.'),
      JR(
        'Independent power procurement',
        'conditional',
        'Minister of Electricity / NERSA; IPP Office',
        'Electricity Regulation Act 4 of 2006, s 34',
        'Generation procured through ministerial determinations.',
      ),
    ],
  },
  'za-spv': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'MFMA ss 46–47 as applied to municipal entities (verify)',
    owner: 'Municipal entity or PPP project company',
    ppp: {
      law: 'MFMA s 120 (municipal) or TR16 (national/provincial)',
      unit: 'National Treasury PPP Unit',
      unsolicited: 'restricted',
      note: 'Public institution remains bound by MFMA s 120 or TR16.',
    },
    summary: `Municipal entities follow MFMA Chapter 10; PPP SPVs contract under MFMA s 120 or TR16. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Municipal entities', 'conditional', 'Parent municipality (council)', 'Municipal Systems Act 32 of 2000; MFMA Ch. 10', 'Subject to MFMA financial controls.'),
      JR('Borrowing by a municipal entity', 'conditional', 'Entity board; parent municipality', 'MFMA ss 46–47 (verify)', 'Treat Rand-only rule as applying unless counsel confirms otherwise.'),
      JU('Foreign-currency debt at PPP SPV level', 'To be mapped', 'Private SPV debt is not municipal debt, but municipal guarantees/FX indexation engage MFMA ss 47 & 50.'),
    ],
  },
  'ke-nat': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'PFM Act 2012; Constitution Art. 211',
    owner: 'Contracting authority (ministry / state corporation) with PPP Directorate',
    ppp: {
      law: 'Public Private Partnerships Act 2021',
      unit: 'PPP Directorate / PPP Committee',
      unsolicited: 'permitted-with-rules',
      note: 'Privately initiated investment proposals must follow Act 2021 screening and approval; not a direct-award route.',
    },
    summary: `National PPPs run under the PPP Act 2021; sovereign borrowing follows PFM Act 2012 & Constitution Art. 211. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('National borrowing', 'approval', 'Cabinet Secretary for National Treasury; Parliament', 'Constitution Art. 211; PFM Act 2012', 'Within Medium-Term Debt Management Strategy.'),
      JR('Public-private partnerships', 'approval', 'PPP Committee / Cabinet', 'Public Private Partnerships Act 2021', 'Identification, feasibility, approval, competitive procurement.'),
      JR('Privately initiated (unsolicited) proposals', 'conditional', 'PPP Directorate / PPP Committee', 'PPP Act 2021 (PIPs)', 'Structured screening and approval required.'),
      JR('Government support & contingent liabilities', 'approval', 'National Treasury', 'PFM Act 2012; PPP Act 2021', 'FCCL assessment required.'),
      JR('Foreign-currency borrowing', 'approval', 'National Treasury', 'PFM Act 2012', 'Permitted within debt strategy.'),
    ],
  },
  'ke-muni': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'Constitution Art. 212 (national guarantee)',
    closeExtra: ' + county assembly approval and national guarantee process',
    owner: 'County government (county executive / county treasury)',
    ppp: {
      law: 'Public Private Partnerships Act 2021 (county PPPs)',
      unit: 'County PPP committee + PPP Directorate',
      unsolicited: 'permitted-with-rules',
      note: 'County PPPs follow the PPP Act 2021.',
    },
    summary: `A Kenyan county may borrow only if the national government guarantees the loan and the county assembly approves it (Constitution Art. 212). Subject to 20% audited revenue ceiling. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('County borrowing', 'conditional', 'County assembly approval + national government guarantee', 'Constitution Art. 212', 'Both national guarantee and county assembly resolution are mandatory.'),
      JR('Borrowing procedure', 'approval', 'County treasury -> County Executive -> Assembly; National Treasury', 'PFM Act 2012 (county borrowing)', 'Development expenditure only; guarantee request via National Treasury.'),
      JR('Debt ceiling', 'conditional', 'County treasury; Controller of Budget', 'PFM (County Governments) Regulations 2015', 'County public debt must not exceed 20% of most recent audited total revenue.'),
      JR('Foreign-currency borrowing', 'approval', 'National Treasury (as guarantor)', 'Constitution Art. 212; PFM Act 2012', 'Requires national guarantee; local-currency KES lending is more realistic.'),
      JR('County bonds', 'conditional', 'Capital Markets Authority; National Treasury guarantee', 'Capital Markets Act (Cap. 485A); Art. 212', 'No settled sub-national bond precedent — verify CMA requirements.'),
      JR('County PPPs', 'approval', 'County PPP committee + PPP Directorate', 'PPP Act 2021', 'County PPPs follow national Act.'),
    ],
  },
  'ke-soe': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'State Corporations Act (Cap. 446); PFM Act 2012',
    owner: 'State corporation (board)',
    ppp: {
      law: 'Public Private Partnerships Act 2021',
      unit: 'PPP Directorate',
      unsolicited: 'permitted-with-rules',
      note: 'State corporations act as contracting authorities.',
    },
    summary: `State corporations borrow with Treasury approval under the State Corporations Act and PFM Act 2012. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('State corporation borrowing', 'approval', 'Board; Cabinet Secretary for National Treasury', 'State Corporations Act (Cap. 446); PFM Act 2012', 'Treasury approval needed above limits and for guarantees.'),
      JU('On-lending of sovereign loans', 'Unsettled — to be mapped', 'Subsidiary loan terms to be confirmed with National Treasury.'),
    ],
  },
  'ke-spv': {
    cov: 'partial',
    fx: 'allowed',
    fxCite: 'PPP Act 2021 (private SPV)',
    owner: 'PPP project company (private party)',
    ppp: {
      law: 'Public Private Partnerships Act 2021',
      unit: 'PPP Directorate / PPP Committee',
      unsolicited: 'permitted-with-rules',
      note: 'The SPV is the private contracting party.',
    },
    summary: `A PPP SPV is the private contracting party under the PPP Act 2021; FX debt sits at SPV level. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('SPV debt', 'allowed', 'SPV board; lenders', 'PPP Act 2021', 'Private FX debt permitted; requires hedging or tariff indexation.'),
      JR('Government support measures', 'approval', 'National Treasury', 'PPP Act 2021; PFM Act 2012', 'Letters of support and guarantees require Treasury approval.'),
    ],
  },
  'ng-nat': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'DMO (Establishment, Etc.) Act 2003; Fiscal Responsibility Act 2007',
    owner: 'Federal MDA with the ICRC',
    ppp: {
      law: 'ICRC (Establishment, etc.) Act 2005; National Policy on PPP',
      unit: 'Infrastructure Concession Regulatory Commission (ICRC)',
      unsolicited: 'permitted-with-rules',
      note: 'Federal PPPs require ICRC OBC/FBC compliance certificates and FEC approval.',
    },
    summary: `Federal borrowing is managed by the DMO under FRA 2007 and requires National Assembly approval; federal PPPs are regulated by ICRC. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Purpose and terms of borrowing', 'conditional', 'Federal Ministry of Finance; National Assembly', 'Fiscal Responsibility Act 2007, Part X', 'Borrowing restricted to capital expenditure and human development.'),
      JR('Federal borrowing', 'approval', 'DMO; Federal Executive Council; National Assembly', 'DMO Act 2003; FRA 2007', 'External borrowing requires National Assembly approved borrowing plan.'),
      JR('Federal PPPs', 'approval', 'ICRC (OBC & FBC certificates); FEC', 'ICRC Act 2005', 'OBC & FBC compliance certificates required before FEC approval.'),
      JR('Unsolicited proposals', 'conditional', 'ICRC', 'ICRC guidance on unsolicited proposals', 'Competitive testing applies under ICRC procedures.'),
    ],
  },
  'ng-prov': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'DMO Act 2003; Fiscal Responsibility Act 2007 (Federal guarantee for external loans)',
    closeExtra: ' + State House of Assembly resolution (and DMO/FEC/NASS for external loans)',
    owner: 'State government (Ministry of Finance / state treasury)',
    ppp: {
      law: 'State PPP law where enacted (e.g. Lagos State PPP Law 2011)',
      unit: 'State PPP office (e.g. Lagos State Office of PPP)',
      unsolicited: 'permitted-with-rules',
      note: 'Confirm specific state PPP statute and competitive testing rules.',
    },
    summary: `Nigerian states borrow domestically with State House of Assembly approval within FRA limits; external loans require Federal Government approval/guarantee through DMO and National Assembly. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Purpose and terms of borrowing', 'conditional', 'State House of Assembly', 'Fiscal Responsibility Act 2007, Part X', 'Capital expenditure and human development only.'),
      JR('Domestic borrowing by a state', 'approval', 'State House of Assembly resolution; DMO', 'FRA 2007; DMO Act 2003', 'Must stay within statutory sub-national debt limits.'),
      JR('Foreign-currency (external) borrowing', 'approval', 'Federal Government guarantee; FEC; National Assembly; DMO', 'DMO Act 2003; FRA 2007', 'States cannot borrow externally without Federal Government approval and guarantee.'),
      JR('State bonds', 'conditional', 'SEC Nigeria; DMO; State House of Assembly', 'Investments and Securities Act; SEC sub-national rules', 'Typically secured via Irrevocable Standing Payment Order (ISPO) on FAAC allocations.'),
      JR('State PPPs', 'approval', 'State PPP office / state executive council', 'State PPP law (e.g. Lagos State PPP Law 2011)', 'Lagos has a dedicated PPP law and office.'),
    ],
  },
  'ng-soe': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'DMO Act 2003',
    owner: 'Federal or state SOE / agency',
    ppp: { law: 'ICRC Act 2005 (federal); state PPP laws', unit: 'ICRC / state PPP office', unsolicited: 'permitted-with-rules', note: 'SOEs follow ICRC or state PPP rules.' },
    summary: `Guaranteed SOE borrowing counts toward public debt under DMO oversight. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Guaranteed SOE borrowing', 'approval', 'DMO; Federal Executive Council', 'DMO Act 2003; FRA 2007', 'Guarantees require federal fiscal approval.'),
      JU('Stand-alone SOE borrowing powers', 'Enabling statute of each SOE — to be mapped'),
    ],
  },
  'ng-spv': {
    cov: 'partial',
    fx: 'allowed',
    fxCite: 'Private SPV under ICRC / state PPP law',
    owner: 'Concessionaire / PPP SPV',
    ppp: { law: 'ICRC Act 2005; state PPP laws', unit: 'ICRC / state PPP office', unsolicited: 'permitted-with-rules', note: 'The SPV is the private contracting party.' },
    summary: `Concessionaire SPVs hold their own project debt; public support needs ICRC/FEC or state approval. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('SPV debt', 'allowed', 'SPV board; lenders', 'ICRC Act 2005', 'FX mismatch must be hedged or indexed.'),
      JR('Government support', 'approval', 'ICRC / FEC / state executive council', 'ICRC Act 2005', 'Viability support and guarantees are contingent liabilities.'),
    ],
  },
  'gh-nat': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'Constitution Art. 181; PFM Act 2016 (Act 921)',
    owner: 'Ministry / agency with the Ministry of Finance',
    ppp: {
      law: 'Public Private Partnership Act 2020 (Act 1039)',
      unit: 'PPP Office, Ministry of Finance',
      unsolicited: 'permitted-with-rules',
      note: 'Act 1039 governs unsolicited proposal screening and competitive tender.',
    },
    summary: `Ghana government loans require parliamentary approval (Art. 181) under Act 921; PPPs follow Act 1039. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Government borrowing', 'approval', 'Parliament (on Minister of Finance request)', 'Constitution Art. 181; PFM Act 2016 (Act 921)', 'International economic transactions require parliamentary approval.'),
      JR('Public-private partnerships', 'approval', 'PPP Office; Cabinet; Parliament for qualifying projects', 'PPP Act 2020 (Act 1039)', 'Includes unsolicited proposal screening rules.'),
      JR('Debt sustainability constraints', 'conditional', 'Ministry of Finance', 'Post-restructuring / IMF programme limits', 'Limits non-concessional external borrowing.'),
    ],
  },
  'gh-muni': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'PFM Act 2016 (Act 921) — Minister of Finance approval',
    closeExtra: ' + Assembly resolution and Ministry of Finance approval',
    owner: 'Metropolitan / Municipal / District Assembly (MMDA)',
    ppp: {
      law: 'PPP Act 2020 (Act 1039) — MMDAs as contracting authorities',
      unit: 'PPP Office, Ministry of Finance',
      unsolicited: 'permitted-with-rules',
      note: 'MMDA PPPs follow Act 1039.',
    },
    summary: `MMDAs under Local Governance Act 2016 (Act 936) require Assembly resolution and Minister of Finance approval under Act 921 to borrow. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Status and functions of MMDAs', 'allowed', 'MMDA Assembly', 'Local Governance Act 2016 (Act 936)', 'Plan and deliver markets, drainage, sanitation, local roads.'),
      JR('MMDA borrowing', 'approval', 'Assembly resolution; Minister of Finance', 'PFM Act 2016 (Act 921); Act 936', 'Must be in approved composite budget and authorised by Minister of Finance.'),
      JU('Pledging DACF transfers or own-source revenue', 'Unsettled — to be mapped', 'Treat DACF pledges as unavailable until confirmed with counsel.'),
      JR('Foreign-currency borrowing', 'approval', 'Minister of Finance', 'PFM Act 2016 (Act 921)', 'Treat as exceptional; local GHS or grant-blended structures preferred.'),
      JR('MMDA PPPs', 'approval', 'PPP Office; Assembly', 'PPP Act 2020 (Act 1039)', 'Act 1039 procedures apply.'),
    ],
  },
  'gh-soe': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'PFM Act 2016 (Act 921)',
    owner: 'State-owned enterprise (board)',
    ppp: { law: 'PPP Act 2020 (Act 1039)', unit: 'PPP Office', unsolicited: 'permitted-with-rules', note: 'Follows Act 1039.' },
    summary: `Guaranteed SOE borrowing requires Ministry of Finance and parliamentary approval where applicable. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Guaranteed SOE borrowing', 'approval', 'Minister of Finance; Parliament', 'Act 921; Constitution Art. 181', 'Contingent liability approval required.'),
      JU('Stand-alone SOE borrowing', 'Enabling statute of each SOE — to be mapped'),
    ],
  },
  'gh-spv': {
    cov: 'partial',
    fx: 'allowed',
    fxCite: 'Private SPV under Act 1039',
    owner: 'PPP SPV (private party)',
    ppp: { law: 'PPP Act 2020 (Act 1039)', unit: 'PPP Office', unsolicited: 'permitted-with-rules', note: 'Private contracting SPV.' },
    summary: `PPP SPVs carry private debt; public support requires PPP Office & MoF approval. ${PROTO_LEGAL_NOTICE}.`,
    rules: [JR('SPV debt', 'allowed', 'SPV board; lenders', 'PPP Act 2020 (Act 1039)', 'FX mismatch must be hedged or indexed.')],
  },
  'in-nat': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'Constitution Art. 292; Department of Economic Affairs (external assistance)',
    owner: 'Union ministry / Department of Economic Affairs',
    ppp: {
      law: 'PPPAC appraisal (central sector PPPs); VGF Scheme (DEA); IIPDF',
      unit: 'Department of Economic Affairs (PPP cell) / PPPAC',
      unsolicited: 'restricted',
      note: 'Central PPPs are appraised by PPPAC; Swiss-challenge / unsolicited routes are restricted.',
    },
    summary: `The Union borrows under Constitution Art. 292 within FRBM Act 2003 targets; external MDB/bilateral loans are negotiated by DEA. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Union borrowing', 'conditional', 'Government of India (Ministry of Finance)', 'Constitution Art. 292', 'Secured on Consolidated Fund of India.'),
      JR('Fiscal responsibility', 'conditional', 'Ministry of Finance; Parliament', 'FRBM Act 2003 (as amended)', 'Deficit and debt targets apply.'),
      JR('External borrowing (multilateral / bilateral)', 'approval', 'Department of Economic Affairs', 'Constitution Art. 292; DEA guidelines', 'World Bank, ADB, AIIB, JICA, KfW loans signed by the Union and passed on to states as EAPs.'),
      JR('Viability Gap Funding', 'conditional', 'Empowered Committee / DEA', 'VGF Scheme (DEA)', 'Capital grant up to 20% of TPC (+ up to 20% state top-up) for competitively bid PPPs.'),
      JR('PPP appraisal', 'approval', 'PPP Appraisal Committee (PPPAC)', 'PPPAC guidelines (DEA)', 'Appraisal before cabinet approval.'),
    ],
  },
  'in-prov': {
    cov: 'mapped',
    fx: 'prohibited',
    fxCite: 'Constitution Art. 293(1) — borrowing within India only',
    closeExtra: ' + Union consent under Art. 293(3) within state net borrowing ceiling',
    owner: 'State government (Finance Department)',
    ppp: {
      law: 'State infrastructure / PPP acts; VGF Scheme (DEA)',
      unit: 'State PPP cell / infrastructure board',
      unsolicited: 'restricted',
      note: 'Confirm state-specific infrastructure enabling statute.',
    },
    summary: `Indian states may borrow only within India (Art. 293(1)) and need Union consent while indebted to the Centre (Art. 293(3)). External MDB funds come via Union EAP on-lending. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('State borrowing — territory', 'conditional', 'State government (Finance Department)', 'Constitution Art. 293(1)', 'Borrowing confined to the territory of India.'),
      JR('Union consent while indebted to Centre', 'approval', 'Government of India (MoF)', 'Constitution Art. 293(3)–(4)', 'Consent granted within annual net borrowing ceiling.'),
      JR('State fiscal responsibility', 'conditional', 'State legislature; Finance Department', 'State FRBM Act', 'Governs deficit, debt and guarantees.'),
      JR('Foreign-currency borrowing', 'prohibition', 'Prohibited directly', 'Constitution Art. 293(1)', 'States cannot borrow directly abroad; MDB funds route via Union EAP.'),
      JR('State guarantees for SPVs / PSUs', 'conditional', 'Finance Department', 'State guarantee framework', 'Counted against state FRBM guarantee ceilings.'),
      JR('State PPPs and VGF', 'approval', 'State PPP cell; Empowered Committee (VGF)', 'State infrastructure acts; VGF Scheme', 'Eligible for central VGF + state top-up.'),
    ],
  },
  'in-muni': {
    cov: 'mapped',
    fx: 'unsettled',
    fxCite: 'RBI ECB directions — ULB direct eligibility to be verified',
    closeExtra: ' + state government sanction, credit rating & SEBI listing timetable',
    owner: 'Urban Local Body (Municipal Commissioner / standing committee)',
    ppp: {
      law: 'State municipal act and state PPP framework; VGF Scheme',
      unit: 'State PPP cell / urban development department',
      unsolicited: 'restricted',
      note: 'Competitive bidding is the norm under state ULB rules.',
    },
    summary: `Indian ULBs borrow under state municipal acts with state sanction; municipal bonds follow SEBI (Issue and Listing of Municipal Debt Securities) Regulations 2015. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Constitutional status and functions', 'allowed', 'Municipal Corporation / Council', 'Constitution (74th Amendment) Act 1992 — Part IXA', 'Water supply, roads and sanitation devolved by states.'),
      JR('ULB borrowing powers', 'approval', 'Standing committee / general body; state government', 'State municipal corporation act', 'State sanction generally required for loans and bonds.'),
      JR('Municipal bonds (SEBI-listed)', 'conditional', 'SEBI; credit rating agency; debenture trustee', 'SEBI Municipal Debt Securities Regulations 2015', 'Requires no negative net worth in prior 3 FYs, no default in 365 days, investment-grade rating and revenue escrow.'),
      JR('Bond issuance incentive', 'conditional', 'MoHUA', 'MoHUA municipal bond incentive scheme (verify)', 'Central incentive reported on ULB bond issuances — verify active window.'),
      JR('Foreign-currency borrowing', 'unsettled', 'RBI / state government', 'RBI ECB directions — verify ULB eligibility', 'Treat direct FX borrowing as unavailable; external funds route via state EAP on-lending.'),
      JR('ULB PPPs', 'approval', 'Municipal Corporation; state government', 'State PPP framework; VGF Scheme', 'VGF eligible where competitively bid.'),
    ],
  },
  'in-soe': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Company law / enabling statute; RBI ECB directions',
    owner: 'State parastatal / PSU / development authority',
    ppp: { law: 'State PPP laws; VGF Scheme', unit: 'State PPP cell', unsolicited: 'restricted', note: 'Follows state framework.' },
    summary: `State PSUs borrow under enabling statutes or Companies Act 2013; state guarantees count toward FRBM ceilings. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Borrowing by state PSUs / boards', 'conditional', 'Board; state government', 'Enabling statute or Companies Act 2013', 'State guarantees engage state FRBM limits.'),
      JU('External commercial borrowing', 'RBI ECB directions — verify eligibility'),
    ],
  },
  'in-spv': {
    cov: 'mapped',
    fx: 'approval',
    fxCite: 'RBI ECB directions (corporate eligibility and cost ceilings)',
    owner: 'SPV company (e.g. Smart City SPV, state infrastructure SPV)',
    ppp: {
      law: 'State PPP framework; VGF Scheme; Smart Cities Mission guidelines',
      unit: 'State PPP cell / MoHUA',
      unsolicited: 'restricted',
      note: 'Competitively procured PPP partners.',
    },
    summary: `SPVs incorporate under Companies Act 2013 (Smart City SPVs typically 50:50 State/ULB); SPV borrowing depends on sponsor guarantees and RBI ECB limits for FX debt. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Incorporation and ownership', 'allowed', 'State / UT and ULB promoters', 'Companies Act 2013; Smart Cities Mission', 'Board-led project execution entity.'),
      JR('SPV borrowing', 'conditional', 'SPV board; promoter approvals', 'Companies Act 2013', 'Any state or ULB guarantee requires promoter statutory approval.'),
      JR('Mission funding', 'conditional', 'MoHUA', 'Smart Cities Mission guidelines', 'Verify ongoing mission grant availability vs internal revenue/VGF.'),
      JR('Foreign-currency borrowing', 'approval', 'RBI (automatic or approval route)', 'RBI ECB Master Directions', 'Minimum maturity and all-in-cost ceilings apply.'),
      JR('VGF for SPV-procured PPPs', 'conditional', 'Empowered Committee (DEA)', 'VGF Scheme', 'Available for competitively bid SPV concessions.'),
    ],
  },
  // NEPAL (Part 20 Constitution 2015, IBN PPP & Investment Act 2075, IGFA 2074, LGOA 2074)
  'np-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Constitution of Nepal 2015; Public Debt Management Framework & Ministry of Finance',
    owner: 'Federal Ministry of Finance / Investment Board Nepal (IBN) / Line Ministry (e.g. NEA, DoR)',
    ppp: {
      law: 'Public-Private Partnership and Investment Act 2075 (2019)',
      unit: 'Investment Board Nepal (IBN) — projects >= NPR 6bn / >= 200 MW; Line Ministries below threshold',
      unsolicited: 'permitted-with-rules',
      note: 'PPP & Investment Act 2075 provides for unsolicited proposals and Swiss-challenge/competitive evaluation subject to IBN/Cabinet approval — verify implementing regulations with counsel.',
    },
    summary: `Federal borrowing and external concessional loans in Nepal are managed centrally by the Ministry of Finance under constitutional fiscal rules; major hydro and transport PPPs fall under the PPP & Investment Act 2075 (2019) via Investment Board Nepal (IBN). Specific annual debt ceilings and NRB FX repatriation approvals should be confirmed with Nepali counsel. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Federal internal & external borrowing', 'approval', 'Federal Ministry of Finance; Federal Parliament budget ceilings; Nepal Rastra Bank (debt management agent)', 'Constitution of Nepal 2015 (Federal financial procedures); Inter-Governmental Fiscal Arrangement Act 2074 (2017)', 'Federal government raises external concessional (ADB, World Bank, AIIB, JICA) and domestic loans within statutory ceilings.'),
      JR('Large PPP & FDI approvals', 'approval', 'Investment Board Nepal (IBN) / Department of Industry / Nepal Rastra Bank', 'Public-Private Partnership and Investment Act 2075 (2019); Foreign Investment and Technology Transfer Act 2075 (FITTA)', 'IBN oversees large infrastructure/hydropower PPPs (e.g. >= 200 MW or >= NPR 6bn); NRB clears FDI FX inflows and dividend/debt-service repatriation.'),
      JR('Unsolicited proposals & BOOT hydropower', 'conditional', 'Investment Board Nepal (IBN) / Ministry of Energy, Water Resources and Irrigation', 'PPP & Investment Act 2075 (2019); Electricity Act framework', 'Unsolicited proposals permitted under statutory screening rules; power projects also require DoED generation licence and NEA PPA.'),
      JU('Sovereign guarantee & hedging framework for FX PPAs', 'Public Debt Management framework / Hedging Regulations (verify current NRB/MoF version)', 'Terms for USD/INR vs NPR hedging rules and sovereign guarantee issuance to be verified with counsel.'),
    ],
  },
  'np-prov': {
    cov: 'partial',
    fx: 'prohibited',
    fxCite: 'Constitution of Nepal 2015; Inter-Governmental Fiscal Arrangement Act 2074 (2017)',
    closeExtra: ' + Federal Government consent & NNRFC ceiling verification',
    owner: 'Provincial Ministry of Economic Affairs and Planning (7 Provinces)',
    ppp: {
      law: 'PPP & Investment Act 2075 (2019); Provincial PPP legislation where enacted',
      unit: 'Provincial Planning Commission / Investment Board Nepal referral',
      unsolicited: 'unclear',
      note: 'Provincial PPP rules and threshold coordination with IBN vary by province — verify with local counsel.',
    },
    summary: `Nepal's seven provinces may borrow domestically or execute projects only with Federal Government consent within limits recommended by the National Natural Resources and Fiscal Commission (NNRFC) under the Inter-Governmental Fiscal Arrangement Act 2074 (2017). Provinces may not raise external foreign-currency loans independently. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Provincial domestic borrowing consent', 'approval', 'Federal Ministry of Finance; National Natural Resources and Fiscal Commission (NNRFC) ceiling', 'Constitution of Nepal 2015; Inter-Governmental Fiscal Arrangement Act 2074 (2017)', 'Provinces require prior Federal Government consent before raising internal debt within NNRFC-recommended ceilings.'),
      JR('External / foreign-currency borrowing & grants', 'prohibition', 'Federal Government exclusive power', 'Constitution of Nepal 2015, Schedule 5 & Inter-Governmental Fiscal Arrangement Act 2074', 'Only the Federal Government may accept foreign loans or execute sovereign guarantees; foreign funds reach provinces via federal on-lending/conditional grants.'),
      JU('Provincial PPP procurement & bond issuance procedures', 'Provincial fiscal acts — unsettled / to be mapped', 'Verify each province’s provincial finance act and PPP procurement regulations with Nepali counsel.'),
    ],
  },
  'np-muni': {
    cov: 'partial',
    fx: 'prohibited',
    fxCite: 'Inter-Governmental Fiscal Arrangement Act 2074 (2017); Local Government Operation Act 2074 (2017)',
    closeExtra: ' + Municipal Assembly + Federal consent',
    owner: 'Metropolitan / Sub-Metropolitan / Municipal Executive (Palika, e.g. Kathmandu, Lalitpur, Pokhara)',
    ppp: {
      law: 'Local Government Operation Act 2074 (2017); PPP & Investment Act 2075 (2019)',
      unit: 'Municipal PPP unit / Town Development Fund (TDF Nepal)',
      unsolicited: 'unclear',
      note: 'Local bodies collaborate with Town Development Fund (TDF) or federal on-lending windows for urban water, solid waste and bus terminals.',
    },
    summary: `Nepali local levels (Palikas) derive powers from the Local Government Operation Act 2074 (2017). Internal municipal borrowing requires Municipal Assembly approval, Federal consent within NNRFC ceilings, and commonly routes through Nepal's Town Development Fund (TDF); direct external FX borrowing is not permitted. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Municipal borrowing & Federal consent', 'approval', 'Municipal Assembly (Gaun/Nagar Sabha); Federal Ministry of Finance; NNRFC limit', 'Inter-Governmental Fiscal Arrangement Act 2074 (2017); Local Government Operation Act 2074 (2017)', 'Internal borrowing only with Federal Government consent within NNRFC ceilings.'),
      JR('Municipal infrastructure lender window', 'conditional', 'Town Development Fund (TDF Nepal)', 'Town Development Fund Act 2053', 'Specialized statutory financial intermediary extending NPR municipal loans & grants for urban water, sanitation and markets.'),
      JR('External / foreign-currency borrowing', 'prohibition', 'Federal Government exclusive power', 'Constitution of Nepal 2015', 'Local governments cannot borrow externally in FX; ADB/WB urban programmes on-lend via Ministry of Finance / KUKL / TDF.'),
      JU('Municipal revenue pledges & land-pooling / PPP bylaws', 'Unsettled — to be mapped', 'Confirm municipal bylaw authority and pledge restrictions per municipality with counsel.'),
    ],
  },
  // Partial African jurisdictions from v7
  'zm-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Public Debt Management Act 2022 (verify)',
    owner: 'Ministry of Finance and National Planning',
    summary: `Public borrowing is managed under the Public Debt Management Act 2022 with National Assembly approval; post-restructuring limits constrain new non-concessional borrowing. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Public borrowing', 'approval', 'Minister of Finance; National Assembly', 'Public Debt Management Act 2022 (verify)', 'Requires National Assembly approval.'),
      JR('Post-restructuring constraints', 'conditional', 'Ministry of Finance', 'G20 Common Framework / IMF programme', 'Limits new non-concessional external debt.'),
      JR('Public-private partnerships', 'approval', 'PPP Office / Ministry of Finance', 'PPP Act 2023 (verify current text)', 'Confirm institutional roles under 2023 Act.'),
    ],
  },
  'zm-muni': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Local Government Act No. 2 of 2019 (to be mapped)',
    owner: 'Local authority (town clerk / council secretary)',
    summary: `Zambian local authorities borrow under the Local Government Act 2019 with ministerial consent. Detailed ceilings unsettled. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Local authority borrowing', 'approval', 'Council; Minister responsible for local government', 'Local Government Act No. 2 of 2019', 'Ministerial consent mandatory.'),
      JU('Foreign-currency borrowing', 'Unsettled — to be mapped', 'Treat as unavailable until confirmed.'),
      JU('Security over council revenue', 'Unsettled — to be mapped'),
    ],
  },
  'cd-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Loi n° 11/011 du 13 juillet 2011 (LOFIP)',
    owner: 'Ministère des Finances',
    summary: `Public finance governed by LOFIP 2011; PPPs by Loi n° 18/016 du 9 juillet 2018. Economy largely dollarised. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Public borrowing', 'approval', 'Ministère des Finances; Parliament', 'LOFIP 2011', 'Authorised in annual finance law.'),
      JR('Partenariat public-privé', 'approval', 'Autorité contractante; Ministère des Finances', 'Loi n° 18/016 du 9 juillet 2018', 'Institutional roles to be verified.'),
      JU('Debt-management procedures', 'Unsettled — to be mapped'),
    ],
  },
  'cd-prov': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'LOFIP 2011; Loi n° 08/012 du 31 juillet 2008',
    closeExtra: ' + central-government authorisation',
    owner: 'Provincial government (incl. Kinshasa city-province)',
    summary: `DRC provinces operate under Loi n° 08/012 and LOFIP 2011; provincial borrowing requires central authorisation. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Provincial financial autonomy', 'conditional', 'Provincial assembly; provincial government', 'Loi n° 08/012; LOFIP 2011', 'Own revenue plus national retrocession.'),
      JR('Provincial borrowing', 'unsettled', 'Central government authorisation (to be mapped)', 'LOFIP 2011 — to be mapped', 'Confirm authorisation route with counsel.'),
      JU('Dollarised revenue and FX rules', 'Unsettled — to be mapped', 'Confirm whether USD debt triggers FX prohibitions at provincial level.'),
    ],
  },
  'et-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Financial Administration Proclamation No. 970/2016',
    owner: 'Ministry of Finance',
    ppp: { law: 'PPP Proclamation No. 1076/2018', unit: 'PPP Directorate General / PPP Board', unsolicited: 'restricted', note: 'Unsolicited proposals restricted.' },
    summary: `Federal borrowing ratified by Parliament under MoF management; PPPs governed by Proclamation 1076/2018. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Federal borrowing', 'approval', 'Ministry of Finance; House of Peoples’ Representatives', 'Proclamation No. 970/2016', 'Parliamentary loan ratification required.'),
      JR('Public-private partnerships', 'approval', 'PPP Board; PPP Directorate General', 'Proclamation No. 1076/2018', 'Competitive procurement standard.'),
      JR('Debt constraints', 'conditional', 'Ministry of Finance', 'Common Framework / IMF programme', 'Non-concessional external borrowing constrained.'),
    ],
  },
  'et-metro': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Addis Ababa City Government Revised Charter Proclamation No. 361/2003',
    owner: 'Addis Ababa City Administration (Bureau of Finance)',
    summary: `Addis Ababa is a chartered city (Proclamation 361/2003); direct borrowing and FX access require federal MoF mapping. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Status of the city', 'allowed', 'City council / city administration', 'Proclamation No. 361/2003', 'Chartered city with council and budget.'),
      JU('City borrowing', 'Proclamation No. 361/2003 — to be mapped', 'Treat as needing federal MoF approval / on-lending.'),
      JU('Foreign-currency borrowing', 'Unsettled — to be mapped', 'NBE FX allocation and convertibility limits apply.'),
    ],
  },
  'tz-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Government Loans, Guarantees and Grants Act (Cap. 134)',
    owner: 'Ministry of Finance',
    summary: `Borrowing and guarantees follow Cap. 134; PPPs follow PPP Act (Cap. 103) via PPP Centre. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Government borrowing and guarantees', 'approval', 'Minister responsible for finance', 'Cap. 134', 'Within statutory debt ceilings.'),
      JR('Public-private partnerships', 'approval', 'PPP Centre; PPP Steering Committee', 'PPP Act (Cap. 103)', 'Competitive tender standard.'),
    ],
  },
  'tz-muni': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Local Government Finances Act (Cap. 290)',
    owner: 'Local government authority (city / municipal council)',
    summary: `LGAs borrow under Cap. 290 with ministerial approval; sub-national utility green bond precedent exists (verify). ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('LGA borrowing', 'approval', 'Council; Minister responsible for local government', 'Local Government Finances Act (Cap. 290)', 'Ministerial approval required.'),
      JU('Municipal bonds', 'CMSA framework — to be mapped', 'Utility green bond precedent reported; LGA bond rules unsettled.'),
      JU('Foreign-currency borrowing', 'Unsettled — to be mapped'),
    ],
  },
  'ug-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Constitution Art. 159; Public Finance Management Act 2015',
    owner: 'Ministry of Finance, Planning and Economic Development',
    summary: `Uganda sovereign loans require parliamentary authorisation (Art. 159) under PFM Act 2015; PPPs follow PPP Act 2015. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Government borrowing and guarantees', 'approval', 'Parliament; Minister of Finance', 'Constitution Art. 159; PFM Act 2015', 'Parliamentary approval required.'),
      JR('Public-private partnerships', 'approval', 'PPP Committee / PPP Unit', 'PPP Act 2015', 'Competitive procurement standard.'),
    ],
  },
  'ug-muni': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Local Governments Act (Cap. 243)',
    owner: 'Local government (KCCA / city / district council)',
    summary: `Local governments operate under Cap. 243 and Kampala under KCCA Act 2010; borrowing requires central approval. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Local government borrowing', 'approval', 'Council; Minister / MoF', 'Local Governments Act (Cap. 243); PFM Act 2015', 'Central approval required.'),
      JR('Kampala Capital City Authority', 'conditional', 'KCCA; central government', 'Kampala Capital City Act 2010', 'Operates under central oversight.'),
      JU('Foreign-currency borrowing', 'Unsettled — to be mapped'),
    ],
  },
  'ma-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Loi organique n° 130-13 relative à la loi de finances',
    owner: 'Ministère de l’Économie et des Finances',
    summary: `State borrowing authorised via finance law; PPPs follow Loi n° 86-12 amended by Loi n° 46-18. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('State borrowing', 'approval', 'MEF; Parliament', 'Loi organique n° 130-13', 'Authorised in annual finance law.'),
      JR('Contrats de PPP', 'approval', 'MEF (PPP)', 'Loi n° 86-12 as amended by Loi n° 46-18', 'Extended to territorial collectivities in 2020.'),
    ],
  },
  'ma-muni': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Loi organique n° 113-14 relative aux communes',
    owner: 'Commune (conseil communal / président)',
    summary: `Moroccan communes borrow for investment with Ministry of Interior visa, primarily via Fonds d'Équipement Communal (FEC). ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Communal borrowing', 'approval', 'Conseil communal; Ministry of the Interior (visa)', 'Loi organique n° 113-14', 'Investment only; Interior visa required.'),
      JR('Main lender', 'conditional', 'Fonds d’Équipement Communal (FEC)', 'FEC statutes', 'Specialised lender to Moroccan collectivities.'),
      JR('PPPs by collectivities', 'approval', 'Commune; Ministry of Interior; MEF', 'Loi n° 86-12 as amended', 'Permitted post-2020 amendment.'),
      JU('Foreign-currency borrowing', 'Unsettled — to be mapped'),
    ],
  },
  'ma-spv': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Loi organique n° 113-14 (SDL provisions)',
    owner: 'SDL (société de développement local)',
    summary: `SDLs are public-majority companies delivering local transit/municipal infrastructure. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Creation and purpose', 'allowed', 'Commune / collectivity shareholders', 'Loi organique n° 113-14 (SDL)', 'Deliver local public services.'),
      JR('SDL borrowing', 'conditional', 'SDL board; shareholder collectivities', 'Company law; Loi n° 113-14', 'Lenders assess collectivity & state support.'),
      JU('Guarantees by commune or state', 'Unsettled — to be mapped'),
    ],
  },
  'eg-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Constitution (2014); Unified Public Finance Law No. 6 of 2022',
    owner: 'Ministry of Finance',
    ppp: { law: 'Law No. 67 of 2010 (PPP Law)', unit: 'PPP Central Unit, Ministry of Finance', unsolicited: 'restricted', note: 'Competitive procedures apply.' },
    summary: `External sovereign loans require Cabinet & House of Representatives approval; PPPs follow Law 67/2010. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Government borrowing', 'approval', 'MoF; Cabinet; House of Representatives', 'Constitution (2014); Law 6 of 2022', 'Parliamentary approval required for external loans.'),
      JR('Public-private partnerships', 'approval', 'PPP Central Unit; Supreme PPP Committee', 'Law No. 67 of 2010', 'Competitive tender standard.'),
    ],
  },
  'eg-prov': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Local Administration Law No. 43 of 1979',
    owner: 'Governorate',
    summary: `Governorates operate under Law 43 of 1979 with limited independent borrowing power. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Status of governorates', 'conditional', 'Governor; central ministries', 'Law No. 43 of 1979', 'Investment primarily centrally funded.'),
      JU('Governorate borrowing', 'Unsettled — to be mapped', 'Treat as needing central MoF approval.'),
    ],
  },
  'ci-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'WAEMU public-debt framework',
    owner: 'Ministère de l’Économie et des Finances',
    summary: `Public debt sits within WAEMU convergence rules; PPPs run under CNP-PPP. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Public borrowing', 'approval', 'MEF; national debt committee', 'WAEMU framework; finance law', 'Subject to regional convergence criteria.'),
      JR('Partenariats public-privé', 'approval', 'CNP-PPP', 'National PPP decree framework', 'Competitive tender standard.'),
    ],
  },
  'ci-muni': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Tutelle approval framework',
    owner: 'Collectivité territoriale / district autonome',
    summary: `Sub-national collectivities borrow under central tutelle within WAEMU rules. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JU('Borrowing by collectivities', 'Code des collectivités territoriales — to be mapped', 'Treat as needing Interior/Finance tutelle.'),
      JU('Regional bond issuance', 'AMF-UMOA — to be mapped', 'No settled municipal issuance precedent modelled.'),
    ],
  },
  'sn-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'WAEMU debt framework; Comité national de la dette publique',
    owner: 'Ministry / public authority with UNOCAPPP',
    ppp: {
      law: 'Loi n° 2021-23 du 2 mars 2021 (contrats de PPP)',
      unit: 'UNOCAPPP',
      unsolicited: 'permitted-with-rules',
      note: 'Allows spontaneous (unsolicited) offers under strict statutory conditions.',
    },
    summary: `PPPs follow Loi n° 2021-23 with UNOCAPPP oversight within WAEMU fiscal ceilings. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Partenariats public-privé', 'approval', 'Autorité contractante; UNOCAPPP; MoF', 'Loi n° 2021-23 du 2 mars 2021', 'Prior assessment and competitive procurement.'),
      JR('Offres spontanées (unsolicited offers)', 'conditional', 'UNOCAPPP / contracting authority', 'Loi n° 2021-23', 'Allowed under strict conditions.'),
      JR('Public borrowing', 'approval', 'Ministry of Finance; CNDP', 'WAEMU framework', 'Subject to convergence criteria.'),
    ],
  },
  'sn-muni': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Code général des collectivités territoriales (Loi n° 2013-10)',
    closeExtra: ' + tutelle approval (Ministry of Finance / Interior)',
    owner: 'Collectivité territoriale (e.g. Ville de Dakar)',
    summary: `Senegal collectivities require central tutelle approval for borrowing; 2015 Dakar city bond precedent halted on central objection. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Borrowing by collectivités', 'approval', 'Conseil municipal; tutelle authority', 'Loi n° 2013-10', 'Central approval required.'),
      JR('Municipal bond precedent', 'unsettled', 'Ministry of Finance; AMF-UMOA', 'Ville de Dakar bond (2015) — verify', 'Requires explicit central clearance.'),
      JR('PPPs by collectivités', 'conditional', 'Collectivité; UNOCAPPP', 'Loi n° 2021-23 (verify)', 'Confirm scope with counsel.'),
    ],
  },
  'rw-nat': {
    cov: 'partial',
    fx: 'approval',
    fxCite: 'Organic law on state finances and property',
    owner: 'Ministry of Finance and Economic Planning (MINECOFIN)',
    summary: `Borrowing managed by MINECOFIN and ratified by Parliament; PPPs follow Law N° 14/2016 via RDB. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JR('Public borrowing', 'approval', 'MINECOFIN; Parliament', 'Organic law on state finances', 'Ratified by Parliament.'),
      JR('Public-private partnerships', 'approval', 'Rwanda Development Board; PPP steering committee', 'Law N° 14/2016', 'Competitive procurement standard.'),
    ],
  },
  'rw-metro': {
    cov: 'partial',
    fx: 'unsettled',
    fxCite: 'Law governing the City of Kigali',
    owner: 'City of Kigali',
    summary: `City of Kigali borrowing requires MINECOFIN authorisation; limits unsettled. ${PROTO_LEGAL_NOTICE}.`,
    rules: [
      JU('City borrowing', 'Law governing City of Kigali — to be mapped', 'Treat as needing MINECOFIN authorisation.'),
      JU('Foreign-currency borrowing', 'Unsettled — to be mapped'),
      JR('PPPs by the City', 'conditional', 'City of Kigali; RDB', 'Law N° 14/2016 (verify)', 'Confirm contracting authority scope.'),
    ],
  },
};

function templateRules(C: CountryInfo, tierKey: TierKey): ExtendedLegalRule[] {
  const law = COUNTRY_LAW[C.cc];
  const T = TIERS[tierKey];
  const rules: ExtendedLegalRule[] = [
    JU(
      `Borrowing power of the ${T.short.toLowerCase()} tier`,
      'National constitution / public-finance or local-government law — to be mapped',
      `Template only. Confirm whether this tier exists in ${C.name} with its own borrowing power, allowed purposes, and debt ceilings.`,
    ),
    JU(
      'Approving authority',
      'To be mapped with local counsel',
      'Identify who must approve debt, guarantees, and long-term contracts (council, assembly, treasury, parliament).',
    ),
    JU(
      'Foreign-currency borrowing',
      'To be mapped with local counsel',
      tierKey === 'nat'
        ? 'Sovereigns usually borrow in foreign currency within a national debt strategy — confirm limits with counsel.'
        : 'Treat as unavailable until mapped; FX debt for sub-national or local-currency revenue borrowers creates high currency mismatch.',
    ),
    JU(
      'Sovereign guarantee / on-lending',
      'To be mapped with local counsel',
      tierKey === 'nat'
        ? 'Not applicable at sovereign level.'
        : 'Confirm whether central/national government may guarantee or on-lend to this tier.',
    ),
    law?.ppp
      ? JR(
          'Public-private partnerships',
          'unsettled',
          law.pppUnit || 'To be mapped with local counsel',
          law.ppp,
          `PPP instrument identified for ${C.name}; specific procedures for this tier are template only — verify with counsel.`,
        )
      : JU(
          'Public-private partnerships',
          'National PPP law / policy — to be mapped',
          'Identify the governing PPP statute, PPP unit, and treatment of unsolicited proposals.',
        ),
  ];
  (C.blocs || []).forEach((b) => {
    if (REGIONAL_NOTE[b]) rules.push({ ...REGIONAL_NOTE[b] });
  });
  return rules;
}

export const JURIS: Record<string, JurisdictionSpec> = {};
export const LEGAL_BY_JURISDICTION: Record<string, JurisdictionLegalProfile> = {};

Object.values(COUNTRIES).forEach((C) => {
  const ov = COUNTRY_TIERS[C.cc];
  const tiers = ov ? TIER_ORDER.filter((t) => Boolean(ov[t])) : TIER_ORDER;
  tiers.forEach((t) => {
    const key = `${C.cc}-${t}`;
    const T = TIERS[t];
    const S = LEGAL_SETS[key];
    const law = COUNTRY_LAW[C.cc];
    const tierLabel = (ov && ov[t]) || T.label;
    const cov: CoverageLevel = S ? S.cov : 'template';
    const ppp: PppFrameworkMeta = (S && S.ppp) || {
      law: law?.ppp || 'National PPP law / policy — to be mapped',
      unit: law?.pppUnit || 'To be mapped',
      unsolicited: 'unclear',
      note: law?.ppp
        ? 'National PPP instrument identified; sub-national tier procedures to be verified with counsel.'
        : 'PPP framework not mapped — verify with counsel before structuring.',
    };

    JURIS[key] = {
      key,
      canonicalKey: key,
      cc: C.cc,
      country: C.name,
      region: C.region,
      tier: t,
      tierLabel,
      label: `${C.name} — ${tierLabel.replace(/ \(.*\)$/, '')}`,
      level: T.level,
      ccy: C.ccy,
      fx: S ? S.fx : t === 'nat' ? 'approval' : 'unsettled',
      fxCite: S ? S.fxCite : 'To be mapped',
      sovereign: T.sovereign,
      owner: (S && S.owner) || T.owner,
      ppp,
      coverage: cov,
      closeExtra: (S && S.closeExtra) || '',
      blocs: C.blocs,
    };

    const rules: ExtendedLegalRule[] = S ? [...S.rules] : templateRules(C, t);
    if (S) {
      (C.blocs || []).forEach((b) => {
        const rn = REGIONAL_NOTE[b];
        if (rn && !rules.some((x) => x.q === rn.q)) rules.push({ ...rn });
      });
    }

    LEGAL_BY_JURISDICTION[key] = {
      summary: S
        ? S.summary
        : `Template only — ${tierLabel} in ${C.name}. No country-specific borrowing rules are mapped for this tier yet. Verify every question below with qualified local counsel. ${PROTO_LEGAL_NOTICE}.`,
      rules,
    };
  });
});

// Preserve backward-compatible legacy keys used in older routes, projects & official pipelines
export const LEGACY_JURISDICTION_ALIASES: Record<string, string> = {
  'ke-county': 'ke-muni',
  'drc-prov': 'cd-prov',
  'ng-state': 'ng-prov',
};

Object.entries(LEGACY_JURISDICTION_ALIASES).forEach(([alias, canonical]) => {
  if (JURIS[canonical]) {
    JURIS[alias] = {
      ...JURIS[canonical],
      key: alias,
      canonicalKey: canonical,
      aliasOf: canonical,
    };
  }
  if (LEGAL_BY_JURISDICTION[canonical]) {
    LEGAL_BY_JURISDICTION[alias] = LEGAL_BY_JURISDICTION[canonical];
  }
});

// Continental / cross-border corridor jurisdiction
JURIS['af-continental'] = {
  key: 'af-continental',
  canonicalKey: 'af-continental',
  cc: 'af',
  country: 'Pan-African / Continental',
  region: 'Continental',
  tier: 'spv',
  tierLabel: 'Cross-border corridor / regional SPV',
  label: 'Pan-African / Continental — Cross-border Corridor SPV',
  level: 'Continental',
  ccy: 'USD',
  fx: 'allowed',
  fxCite: 'Bilateral treaty / AfCFTA Investment Protocol / AfDB PIDA structure',
  sovereign: false,
  owner: 'Cross-border Corridor Authority / Regional SPV',
  ppp: {
    law: 'Bilateral treaty + host-state PPP acts (AUDA-NEPAD PIDA framework)',
    unit: 'AUDA-NEPAD / Regional Economic Community (REC) corridor desk',
    unsolicited: 'permitted-with-rules',
    note: 'Multi-sovereign corridors require harmonised intergovernmental agreements (IGAs) plus host-state PPP clearances.',
  },
  coverage: 'partial',
  closeExtra: ' + multi-country intergovernmental treaty ratification',
  blocs: ['SADC', 'EAC', 'ECOWAS', 'COMESA', 'AfCFTA'],
};

LEGAL_BY_JURISDICTION['af-continental'] = {
  summary:
    `Cross-border corridor SPVs coordinate multi-sovereign bilateral treaties, REC protocols, and DFI political-risk insurance (MIGA / ATIDI). Each host country's domestic PPP and FX repatriation laws remain binding. ${PROTO_LEGAL_NOTICE}.`,
  rules: [
    JR(
      'Cross-border concession treaty basis',
      'approval',
      'Host sovereign Ministries of Finance & Transport',
      'Intergovernmental Agreement (IGA) + host PPP laws',
      'Requires harmonised tariff/customs treaty across corridor borders.',
    ),
    JR(
      'Hard-currency project finance debt',
      'allowed',
      'Project SPV & central banks (FX retention clearance)',
      'AfCFTA Investment Protocol; host central bank FX approvals',
      'Multi-currency debt permitted at SPV level with offshore retention accounts.',
    ),
    JU('Harmonised corridor dispute settlement', 'Unsettled — to be mapped per bilateral treaty'),
  ],
};

export const JURISDICTIONS_BY_KEY: Record<string, JurisdictionSpec> = Object.fromEntries(
  Object.entries(JURIS).filter(([, j]) => !j.aliasOf),
);

export function resolveCanonicalJurisdiction(key?: string): string {
  if (!key) return 'za-metro';
  return LEGACY_JURISDICTION_ALIASES[key] || (JURIS[key] ? key : 'za-metro');
}

export function getJurisdiction(key?: string): JurisdictionSpec {
  if (key && JURIS[key]) return JURIS[key];
  const canon = resolveCanonicalJurisdiction(key);
  return JURIS[canon] || JURIS['za-metro'];
}

export function getLegalProfile(key?: string): JurisdictionLegalProfile {
  const canon = resolveCanonicalJurisdiction(key);
  return LEGAL_BY_JURISDICTION[canon] || LEGAL_BY_JURISDICTION['za-metro'];
}

export const COVERAGE_RANK: Record<CoverageLevel, number> = {
  mapped: 0,
  partial: 1,
  template: 2,
};

export function covRank(key: string): number {
  const J = JURIS[key];
  return J ? COVERAGE_RANK[J.coverage] ?? 3 : 3;
}

export function coverageCounts(): { mapped: number; partial: number; template: number; total: number } {
  const out = { mapped: 0, partial: 0, template: 0, total: 0 };
  Object.values(JURIS).forEach((j) => {
    if (j.aliasOf) return; // avoid double counting legacy aliases
    out[j.coverage]++;
    out.total++;
  });
  return out;
}

export function getCanonicalJurisdictions(): JurisdictionSpec[] {
  return Object.values(JURIS).filter((j) => !j.aliasOf);
}

export const JURISDICTION_OPTIONS: Array<{
  key: string;
  label: string;
  level: string;
  country: string;
  currency: string;
  coverage: CoverageLevel;
}> = getCanonicalJurisdictions()
  .sort(
    (a, b) =>
      COVERAGE_RANK[a.coverage] - COVERAGE_RANK[b.coverage] ||
      a.country.localeCompare(b.country) ||
      TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier),
  )
  .map((j) => ({
    key: j.key,
    label: j.label,
    level: j.level,
    country: j.country,
    currency: j.ccy,
    coverage: j.coverage,
  }));

export const DELIVERY_MODELS: Record<
  DeliveryModelKey,
  { label: string; short: string; ppp: boolean; devModels: string[] }
> = {
  state: {
    label: 'State / municipal-funded (EPC procurement)',
    short: 'State-funded',
    ppp: false,
    devModels: ['EPC', 'EPC+F'],
  },
  sovguar: {
    label: 'Sovereign-guaranteed loan (EPC / EPC+F)',
    short: 'Sovereign-guaranteed',
    ppp: false,
    devModels: ['EPC', 'EPC+F'],
  },
  'ppp-conc': {
    label: 'PPP — user-pays concession',
    short: 'PPP concession',
    ppp: true,
    devModels: ['Concession', 'BOT'],
  },
  'ppp-avail': {
    label: 'PPP — availability payment',
    short: 'PPP availability',
    ppp: true,
    devModels: ['Concession', 'BOT'],
  },
  'ppp-bot': {
    label: 'PPP — BOT / BOOT',
    short: 'PPP BOT/BOOT',
    ppp: true,
    devModels: ['BOT', 'Concession'],
  },
  'ppp-ipp': {
    label: 'PPP — IPP (PPA-backed)',
    short: 'IPP',
    ppp: true,
    devModels: ['IPP', 'BOT'],
  },
};

export function isPPPModel(model?: DeliveryModelKey | string): boolean {
  if (!model) return false;
  return Boolean((DELIVERY_MODELS as Record<string, { ppp: boolean }>)[model]?.ppp);
}

export function deliveryModelLabel(model?: DeliveryModelKey | string): string {
  if (!model) return 'State / municipal-funded (EPC procurement)';
  return (DELIVERY_MODELS as Record<string, { label: string }>)[model]?.label || 'Not set';
}

export function geoFit(geos: string[] | undefined, country: string): number {
  const G = (geos || []).map(canonGeo);
  const C = countryInfo(country);
  const cn = C ? C.name : canonGeo(country);
  if (G.includes(cn)) return 2;
  if (C && G.some((g) => g === C.region || (C.blocs || []).includes(g))) return 1.5;
  if (C && C.africa && G.includes('Africa')) return 1;
  if (C && !C.africa && (C.region === 'South Asia' || C.region === 'Asia-Pacific') && G.includes('Asia')) return 1;
  if (C && C.region === 'South Asia' && G.includes('South Asia')) return 1.5;
  if (G.includes('Global')) return 1;
  return 0;
}

export function geoHit(geos: string[] | undefined, country: string): string {
  const G = (geos || []).map(canonGeo);
  const C = countryInfo(country);
  if (!C) return G.includes('Global') ? 'Global' : '';
  if (G.includes(C.name)) return C.name;
  const r = G.find((g) => g === C.region || (C.blocs || []).includes(g));
  if (r) return r;
  if (C.africa && G.includes('Africa')) return 'Africa-wide';
  if (G.includes('Global')) return 'Global';
  return G.includes('Asia') ? 'Asia' : '';
}

export function countryInFilter(val: string | undefined, country: string): boolean {
  if (!val || val === 'all') return true;
  const C = countryInfo(country);
  if (val.startsWith('r:')) return Boolean(C && C.region === val.slice(2));
  if (val.startsWith('c:')) return Boolean(C && C.name === val.slice(2));
  return C ? C.name === val : country === val;
}

export function geosCoverFilter(
  geos: string[] | undefined,
  home: string | undefined,
  val: string | undefined,
): boolean {
  if (!val || val === 'all') return true;
  const G = (geos || []).map(canonGeo);
  if (val.startsWith('c:')) {
    const c = val.slice(2);
    return geoFit(G, c) >= 1.5 || canonGeo(home || '') === c;
  }
  if (val.startsWith('r:')) {
    const r = val.slice(2);
    return (
      G.includes(r) ||
      G.some((g) => countryInfo(g)?.region === r) ||
      G.some((g) => Object.values(COUNTRIES).some((C) => C.region === r && C.blocs.includes(g))) ||
      countryInfo(home || '')?.region === r
    );
  }
  return geoFit(G, val) >= 1 || canonGeo(home || '') === canonGeo(val);
}

export const LEGAL_STATUS_LABELS: Record<LegalRuleStatus, string> = {
  prohibition: 'Express prohibition',
  conditional: 'Conditional authority',
  approval: 'Approval of named authority required',
  allowed: 'Generally permitted',
  unsettled: 'Unsettled — to be mapped',
};
