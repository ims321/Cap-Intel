export interface CurrencySpec {
  code: string;
  symbol: string;
  name: string;
  /** Units of this currency per 1 USD (mid-market indicative reference) */
  perUsd: number;
  lenderNote: string;
}

export const CURRENCIES: Record<string, CurrencySpec> = {
  ZAR: {
    code: 'ZAR',
    symbol: 'R',
    name: 'South African Rand',
    perUsd: 17.85,
    lenderNote: 'Domestic DBSA, PIC, Futuregrowth & SA Big-4 banks (JIBAR-linked)',
  },
  KES: {
    code: 'KES',
    symbol: 'KSh',
    name: 'Kenyan Shilling',
    perUsd: 128.4,
    lenderNote: 'NSSF Kenya, KCB/Equity Bank, Dhamana & Kenya IFB/FLLoCA windows',
  },
  ZMW: {
    code: 'ZMW',
    symbol: 'ZK',
    name: 'Zambian Kwacha',
    perUsd: 26.8,
    lenderNote: 'NAPSA, ZANACO & InfraZamin Zambia local-currency wrapped debt',
  },
  CDF: {
    code: 'CDF',
    symbol: 'FC',
    name: 'Congolese Franc',
    perUsd: 2850,
    lenderNote: 'Local municipal/provincial receipts (OHADA dual-currency USD/CDF)',
  },
  NGN: {
    code: 'NGN',
    symbol: '₦',
    name: 'Nigerian Naira',
    perUsd: 1620,
    lenderNote: 'InfraCredit AAA-wrapped bonds, FGN Sukuk, Access & Zenith Bank',
  },
  GHS: {
    code: 'GHS',
    symbol: 'GH₵',
    name: 'Ghanaian Cedi',
    perUsd: 15.8,
    lenderNote: 'GIIF domestic desk & SSNIT institutional infrastructure allocations',
  },
  EGP: {
    code: 'EGP',
    symbol: 'E£',
    name: 'Egyptian Pound',
    perUsd: 49.5,
    lenderNote: 'Banque Misr, NBE & TSFE sovereign co-investment facilities',
  },
  UGX: {
    code: 'UGX',
    symbol: 'USh ',
    name: 'Ugandan Shilling',
    perUsd: 3680,
    lenderNote: 'NSSF Uganda, Stanbic Uganda & EAC regional DFI on-lending',
  },
  XOF: {
    code: 'XOF',
    symbol: 'CFA ',
    name: 'West African CFA Franc',
    perUsd: 604,
    lenderNote: 'BOAD, UEMOA regional bond market & EUR-pegged BCEAO liquidity',
  },
  MAD: {
    code: 'MAD',
    symbol: 'MAD ',
    name: 'Moroccan Dirham',
    perUsd: 9.85,
    lenderNote: 'Fonds d’Équipement Communal (FEC), CDG & Attijariwafa Bank',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    perUsd: 1.0,
    lenderNote: 'AfDB, World Bank/IFC, US DFC, EXIM US, BADEA & IsDB',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    perUsd: 0.92,
    lenderNote: 'EIB Global, KfW, AFD / Proparco, FMO, BIO & SACE / Euler Hermes',
  },
  CNY: {
    code: 'CNY',
    symbol: '¥',
    name: 'Chinese Renminbi (RMB)',
    perUsd: 7.24,
    lenderNote: 'China Development Bank, China Exim Bank, NDB BRICS & AIIB windows',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    perUsd: 0.79,
    lenderNote: 'British International Investment (BII), UKEF & PIDG / GuarantCo',
  },
  JPY: {
    code: 'JPY',
    symbol: 'JP¥',
    name: 'Japanese Yen',
    perUsd: 154.5,
    lenderNote: 'JICA ODA STEP concessional loans & JBIC / NEXI buyer credits',
  },
  AED: {
    code: 'AED',
    symbol: 'AED ',
    name: 'UAE Dirham',
    perUsd: 3.6725,
    lenderNote: 'ADFD, Masdar, AMEA Power, IsDB & Arab Coordination Group',
  },
  TZS: {
    code: 'TZS',
    symbol: 'TSh ',
    name: 'Tanzanian Shilling',
    perUsd: 2650,
    lenderNote: 'CRDB Bank, NMB Tanzania & East African DFI TZS facilities',
  },
  RWF: {
    code: 'RWF',
    symbol: 'RF ',
    name: 'Rwandan Franc',
    perUsd: 1355,
    lenderNote: 'Rwanda Development Bank (BRD), RSSB & Green Fund (FONERWA)',
  },
  ETB: {
    code: 'ETB',
    symbol: 'Br ',
    name: 'Ethiopian Birr',
    perUsd: 122,
    lenderNote: 'Commercial Bank of Ethiopia & Development Bank of Ethiopia on-lending',
  },
  BWP: {
    code: 'BWP',
    symbol: 'P ',
    name: 'Botswana Pula',
    perUsd: 13.6,
    lenderNote: 'BPOPF pension fund, FNB Botswana & SADC Pula liquidity',
  },
  NAD: {
    code: 'NAD',
    symbol: 'N$ ',
    name: 'Namibian Dollar',
    perUsd: 17.85,
    lenderNote: 'GIPF Namibia & DBN (1:1 CMA peg with ZAR)',
  },
  MZN: {
    code: 'MZN',
    symbol: 'MT ',
    name: 'Mozambican Metical',
    perUsd: 63.9,
    lenderNote: 'Banco de Moçambique registered FX corridors & DFI USD/EUR tranches',
  },
  AOA: {
    code: 'AOA',
    symbol: 'Kz ',
    name: 'Angolan Kwanza',
    perUsd: 912,
    lenderNote: 'FSDEA co-investment, BNA-cleared EUR/USD ECA & Lobito Corridor DFI debt',
  },
  XAF: {
    code: 'XAF',
    symbol: 'FCFA ',
    name: 'Central African CFA Franc',
    perUsd: 604,
    lenderNote: 'BDEAC, CEMAC bond market & EUR-pegged BEAC liquidity',
  },
  TND: {
    code: 'TND',
    symbol: 'DT ',
    name: 'Tunisian Dinar',
    perUsd: 3.12,
    lenderNote: 'CDC Tunisie, EIB/EBRD EUR blended lines & Arab Coordination Group',
  },
  ZWG: {
    code: 'ZWG',
    symbol: 'ZiG ',
    name: 'Zimbabwe Gold / USD Corridor',
    perUsd: 26.5,
    lenderNote: 'Multi-currency USD-settled DFI, Afreximbank & IDBZ structured escrows',
  },
  NPR: {
    code: 'NPR',
    symbol: 'NRs ',
    name: 'Nepalese Rupee',
    perUsd: 134.8,
    lenderNote: 'HIDCL, NIFRA, Town Development Fund (TDF), NRB-cleared banking consortium & INR-pegged liquidity',
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    perUsd: 84.4,
    lenderNote: 'NaBFID, IIFCL, HUDCO, SBI Project Finance & SEBI-listed municipal bonds',
  },
  BRL: {
    code: 'BRL',
    symbol: 'R$ ',
    name: 'Brazilian Real',
    perUsd: 5.75,
    lenderNote: 'BNDES, Caixa Econômica Federal, IDB Invest & domestic infrastructure debentures',
  },
  IDR: {
    code: 'IDR',
    symbol: 'Rp ',
    name: 'Indonesian Rupiah',
    perUsd: 15850,
    lenderNote: 'PT SMI, IIGF guarantees, ADB, AIIB & domestic Rupiah green sukuk',
  },
  VND: {
    code: 'VND',
    symbol: '₫',
    name: 'Vietnamese Dong',
    perUsd: 25400,
    lenderNote: 'ADB, JICA ODA, World Bank & domestic project finance commercial banks',
  },
  PHP: {
    code: 'PHP',
    symbol: '₱',
    name: 'Philippine Peso',
    perUsd: 58.6,
    lenderNote: 'ADB, LandBank, DBP & domestic Philippine PPP commercial syndicates',
  },
  BDT: {
    code: 'BDT',
    symbol: '৳',
    name: 'Bangladeshi Taka',
    perUsd: 119.5,
    lenderNote: 'IDCOL, BIFFL, ADB, AIIB & World Bank IPF',
  },
  PKR: {
    code: 'PKR',
    symbol: 'Rs ',
    name: 'Pakistani Rupee',
    perUsd: 278.0,
    lenderNote: 'ADB, IsDB, IFC, CPEC bilateral lines & domestic bank syndicates',
  },
  LKR: {
    code: 'LKR',
    symbol: 'Rs ',
    name: 'Sri Lankan Rupee',
    perUsd: 292.0,
    lenderNote: 'ADB, AIIB & sovereign MDB concessional windows',
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    perUsd: 1.54,
    lenderNote: 'CEFC, NAIF, Australian superannuation funds & Export Finance Australia',
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    name: 'Canadian Dollar',
    perUsd: 1.40,
    lenderNote: 'CIB (Canada Infrastructure Bank), EDC, CPP Investments, CDPQ & OMERS',
  },
  SAR: {
    code: 'SAR',
    symbol: 'SAR ',
    name: 'Saudi Riyal',
    perUsd: 3.75,
    lenderNote: 'PIF, Saudi Fund for Development, ACWA Power & NCP PPP desks',
  },
  TRY: {
    code: 'TRY',
    symbol: '₺',
    name: 'Turkish Lira',
    perUsd: 34.5,
    lenderNote: 'TSKB, Türk Eximbank & EBRD / EIB EUR-hedged infrastructure lines',
  },
  KRW: {
    code: 'KRW',
    symbol: '₩',
    name: 'South Korean Won',
    perUsd: 1395,
    lenderNote: 'KEXIM / EDCF, K-SURE & Korean institutional infrastructure funds',
  },
  MXN: {
    code: 'MXN',
    symbol: 'MX$',
    name: 'Mexican Peso',
    perUsd: 20.2,
    lenderNote: 'Banobras, NAFIN, IDB Invest & FIBRA-E infrastructure trusts',
  },
  COP: {
    code: 'COP',
    symbol: 'COL$',
    name: 'Colombian Peso',
    perUsd: 4380,
    lenderNote: 'FDN (Financiera de Desarrollo Nacional), IDB Invest & CAF',
  },
  CLP: {
    code: 'CLP',
    symbol: 'CLP$',
    name: 'Chilean Peso',
    perUsd: 970,
    lenderNote: 'CAF, IDB Invest, AFP pension funds & Corfo green facilities',
  },
  PEN: {
    code: 'PEN',
    symbol: 'S/ ',
    name: 'Peruvian Sol',
    perUsd: 3.78,
    lenderNote: 'COFIDE, ProInversión, CAF & IDB Invest',
  },
  DZD: { code: 'DZD', symbol: 'DA ', name: 'Algerian Dinar', perUsd: 135, lenderNote: 'Domestic Algerian treasury & AfDB/IsDB windows' },
  LYD: { code: 'LYD', symbol: 'LD ', name: 'Libyan Dinar', perUsd: 4.8, lenderNote: 'Sovereign budget & MDB reconstruction windows' },
  MRU: { code: 'MRU', symbol: 'UM ', name: 'Mauritanian Ouguiya', perUsd: 40, lenderNote: 'AfDB, IsDB, EIB & Arab Coordination Group' },
  CVE: { code: 'CVE', symbol: 'Esc ', name: 'Cabo Verde Escudo', perUsd: 101, lenderNote: 'EUR-pegged escudo; AfDB, EIB & ECOWAS EBID' },
  GMD: { code: 'GMD', symbol: 'D ', name: 'Gambian Dalasi', perUsd: 70, lenderNote: 'AfDB, IsDB & ECOWAS EBID windows' },
  GNF: { code: 'GNF', symbol: 'FG ', name: 'Guinean Franc', perUsd: 8600, lenderNote: 'AfDB, IsDB, IFC & Guinea mining-corridor syndicates' },
  LRD: { code: 'LRD', symbol: 'L$', name: 'Liberian Dollar', perUsd: 190, lenderNote: 'Dual USD/LRD; World Bank, AfDB & US DFC' },
  SLE: { code: 'SLE', symbol: 'Le ', name: 'Sierra Leonean Leone', perUsd: 23, lenderNote: 'World Bank, AfDB & PIDG GuarantCo/InfraCo' },
  BIF: { code: 'BIF', symbol: 'FBu ', name: 'Burundian Franc', perUsd: 2950, lenderNote: 'AfDB, World Bank & TDB East African windows' },
  STN: { code: 'STN', symbol: 'Db ', name: 'São Tomé & Príncipe Dobra', perUsd: 22.5, lenderNote: 'EUR-pegged dobra; AfDB & EIB' },
  KMF: { code: 'KMF', symbol: 'CF ', name: 'Comorian Franc', perUsd: 450, lenderNote: 'EUR-pegged franc; AfDB & IsDB' },
  DJF: { code: 'DJF', symbol: 'Fdj ', name: 'Djiboutian Franc', perUsd: 178, lenderNote: 'USD-pegged; IsDB, AfDB & Arab Coordination Group' },
  ERN: { code: 'ERN', symbol: 'Nfk ', name: 'Eritrean Nakfa', perUsd: 15, lenderNote: 'Sovereign & bilateral windows' },
  MGA: { code: 'MGA', symbol: 'Ar ', name: 'Malagasy Ariary', perUsd: 4600, lenderNote: 'AfDB, EIB, AFD & World Bank' },
  MUR: { code: 'MUR', symbol: 'MUR ', name: 'Mauritian Rupee', perUsd: 46, lenderNote: 'DB Mauritius, AfDB, EIB & domestic institutional market' },
  SCR: { code: 'SCR', symbol: 'SCR ', name: 'Seychellois Rupee', perUsd: 14, lenderNote: 'AfDB, EIB & blue-bond marine windows' },
  SOS: { code: 'SOS', symbol: 'Sh.So. ', name: 'Somali Shilling', perUsd: 571, lenderNote: 'Concessional IDA/ADF & blended donor facilities' },
  SSP: { code: 'SSP', symbol: 'SSP ', name: 'South Sudanese Pound', perUsd: 4500, lenderNote: 'Concessional donor & MDB sovereign trust funds' },
  SDG: { code: 'SDG', symbol: 'SDG ', name: 'Sudanese Pound', perUsd: 600, lenderNote: 'BADEA, IsDB & multilateral humanitarian-infra lines' },
  MWK: { code: 'MWK', symbol: 'MK ', name: 'Malawian Kwacha', perUsd: 1750, lenderNote: 'AfDB, World Bank, TDB & domestic pension schemes' },
  SZL: { code: 'SZL', symbol: 'E ', name: 'Eswatini Lilangeni', perUsd: 17.85, lenderNote: '1:1 CMA peg with ZAR; DBSA & SA/CMA institutional syndicates' },
  LSL: { code: 'LSL', symbol: 'L ', name: 'Lesotho Loti', perUsd: 17.85, lenderNote: '1:1 CMA peg with ZAR; DBSA & LHDA bilateral water finance' },
};

export interface JurisdictionCurrencyProfile {
  jurisdictionKey: string;
  countryName: string;
  defaultLocalCode: string;
  selectableInputCodes: string[];
  availableLendingCodes: string[];
  currencyPolicyNote: string;
}

export const JURISDICTION_CURRENCY_PROFILES: Record<string, JurisdictionCurrencyProfile> = {
  'za-muni': {
    jurisdictionKey: 'za-muni',
    countryName: 'South Africa (Local Municipality)',
    defaultLocalCode: 'ZAR',
    selectableInputCodes: ['ZAR', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['ZAR', 'USD', 'EUR', 'CNY', 'GBP', 'JPY'],
    currencyPolicyNote:
      'MFMA s 47(a) prohibits municipal foreign-currency debt; prioritize ZAR tranches, JSE municipal bonds or local ECA-covered ZAR loans.',
  },
  'za-metro': {
    jurisdictionKey: 'za-metro',
    countryName: 'South Africa (Metropolitan)',
    defaultLocalCode: 'ZAR',
    selectableInputCodes: ['ZAR', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['ZAR', 'USD', 'EUR', 'CNY', 'GBP', 'JPY'],
    currencyPolicyNote:
      'Metros access JSE green/municipal bonds and DBSA/Big-4 ZAR facilities; direct FX debt is prohibited under MFMA s 47(a).',
  },
  'za-nat': {
    jurisdictionKey: 'za-nat',
    countryName: 'South Africa (National)',
    defaultLocalCode: 'ZAR',
    selectableInputCodes: ['ZAR', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['ZAR', 'USD', 'EUR', 'CNY', 'GBP', 'JPY', 'AED'],
    currencyPolicyNote:
      'National entities & SOEs access NDB BRICS ZAR/RMB facilities, KfW/AFD EUR concessional lines & World Bank USD.',
  },
  'ke-county': {
    jurisdictionKey: 'ke-county',
    countryName: 'Kenya (County / National)',
    defaultLocalCode: 'KES',
    selectableInputCodes: ['KES', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['KES', 'USD', 'EUR', 'CNY', 'GBP', 'JPY', 'AED'],
    currencyPolicyNote:
      'County revenues are KES-denominated; Constitution Art. 212 & PFMA require National Treasury guarantee clearance for county borrowing.',
  },
  'ke-muni': {
    jurisdictionKey: 'ke-muni',
    countryName: 'Kenya (County Government)',
    defaultLocalCode: 'KES',
    selectableInputCodes: ['KES', 'USD', 'EUR'],
    availableLendingCodes: ['KES', 'USD', 'EUR', 'GBP', 'JPY'],
    currencyPolicyNote:
      'County debt capped at 20% of audited revenue with National Treasury guarantee and county assembly approval (Art. 212).',
  },
  'np-nat': {
    jurisdictionKey: 'np-nat',
    countryName: 'Nepal (Federal Government)',
    defaultLocalCode: 'NPR',
    selectableInputCodes: ['NPR', 'USD', 'INR', 'JPY', 'EUR', 'CNY'],
    availableLendingCodes: ['NPR', 'USD', 'INR', 'JPY', 'EUR', 'CNY'],
    currencyPolicyNote:
      'NPR maintains a long-standing peg to INR (1.6 NPR = 1 INR); federal external infrastructure debt is raised in USD/JPY/EUR/INR via Ministry of Finance alongside HIDCL/NIFRA domestic syndicates.',
  },
  'np-prov': {
    jurisdictionKey: 'np-prov',
    countryName: 'Nepal (Provincial Government)',
    defaultLocalCode: 'NPR',
    selectableInputCodes: ['NPR', 'INR', 'USD'],
    availableLendingCodes: ['NPR', 'INR', 'USD'],
    currencyPolicyNote:
      'Provinces borrow domestically in NPR only with prior Federal Government consent within NNRFC ceilings; external loans arrive via federal on-lending.',
  },
  'np-muni': {
    jurisdictionKey: 'np-muni',
    countryName: 'Nepal (Municipal / Palika)',
    defaultLocalCode: 'NPR',
    selectableInputCodes: ['NPR', 'USD', 'INR'],
    availableLendingCodes: ['NPR', 'USD', 'INR'],
    currencyPolicyNote:
      'Municipalities borrow in NPR via Town Development Fund (TDF Nepal) and federal EAP on-lending (ADB/World Bank); direct external FX borrowing is not permitted.',
  },
  'in-nat': {
    jurisdictionKey: 'in-nat',
    countryName: 'India (Union Government)',
    defaultLocalCode: 'INR',
    selectableInputCodes: ['INR', 'USD', 'JPY', 'EUR'],
    availableLendingCodes: ['INR', 'USD', 'JPY', 'EUR', 'GBP'],
    currencyPolicyNote:
      'DEA negotiates external MDB/JICA ODA lines on behalf of the Union alongside NaBFID, IIFCL and domestic G-Sec/infrastructure bond markets.',
  },
  'in-prov': {
    jurisdictionKey: 'in-prov',
    countryName: 'India (State Government)',
    defaultLocalCode: 'INR',
    selectableInputCodes: ['INR', 'USD', 'JPY'],
    availableLendingCodes: ['INR', 'USD', 'JPY', 'EUR'],
    currencyPolicyNote:
      'Constitution Art. 293(1) prohibits states from borrowing directly outside India; foreign MDB finance routes through Union EAP on-lending.',
  },
  'in-muni': {
    jurisdictionKey: 'in-muni',
    countryName: 'India (Urban Local Body)',
    defaultLocalCode: 'INR',
    selectableInputCodes: ['INR', 'USD'],
    availableLendingCodes: ['INR', 'USD', 'JPY', 'EUR'],
    currencyPolicyNote:
      'ULBs tap SEBI-listed municipal bonds, HUDCO/state urban funds and central AMRUT incentives in INR; direct FX ECB eligibility requires verification.',
  },
  'in-spv': {
    jurisdictionKey: 'in-spv',
    countryName: 'India (SPV / Smart City)',
    defaultLocalCode: 'INR',
    selectableInputCodes: ['INR', 'USD', 'JPY', 'EUR'],
    availableLendingCodes: ['INR', 'USD', 'JPY', 'EUR', 'GBP'],
    currencyPolicyNote:
      'Corporate SPVs blend NaBFID/IIFCL/SBI INR debt with DEA VGF grants and RBI-compliant ECB facilities.',
  },
  'zm-muni': {
    jurisdictionKey: 'zm-muni',
    countryName: 'Zambia (Local Authority)',
    defaultLocalCode: 'ZMW',
    selectableInputCodes: ['ZMW', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['ZMW', 'USD', 'EUR', 'CNY', 'GBP'],
    currencyPolicyNote:
      'Local authorities earn ZMW user tariffs; pair InfraZamin ZMW guarantees with USD/EUR DFI or RMB bilateral lines.',
  },
  'drc-prov': {
    jurisdictionKey: 'drc-prov',
    countryName: 'DRC (Provincial)',
    defaultLocalCode: 'CDF',
    selectableInputCodes: ['USD', 'CDF', 'EUR', 'CNY'],
    availableLendingCodes: ['USD', 'CDF', 'EUR', 'CNY', 'AED'],
    currencyPolicyNote:
      'DRC operates a dual USD/CDF fiscal regime; mining & transport PPPs commonly clear in USD/EUR with MIGA/ATIDI cover.',
  },
  'ng-state': {
    jurisdictionKey: 'ng-state',
    countryName: 'Nigeria (State / FCT)',
    defaultLocalCode: 'NGN',
    selectableInputCodes: ['NGN', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['NGN', 'USD', 'EUR', 'CNY', 'GBP'],
    currencyPolicyNote:
      'Combine InfraCredit NGN domestic pension-backed bonds or FGN Sukuk with Federal-guaranteed USD/EUR DFI lines.',
  },
  'gh-nat': {
    jurisdictionKey: 'gh-nat',
    countryName: 'Ghana (Region / MMDA)',
    defaultLocalCode: 'GHS',
    selectableInputCodes: ['GHS', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['GHS', 'USD', 'EUR', 'CNY', 'GBP'],
    currencyPolicyNote:
      'Sub-national revenue collection is in GHS; structure export or availability PPPs in USD/EUR with MIGA/GuarantCo cover.',
  },
  'ug-nat': {
    jurisdictionKey: 'ug-nat',
    countryName: 'Uganda (District / Authority)',
    defaultLocalCode: 'UGX',
    selectableInputCodes: ['UGX', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['UGX', 'USD', 'EUR', 'CNY', 'GBP'],
    currencyPolicyNote:
      'Districts report in UGX while utility/DFI on-lending commonly settles in USD or EUR.',
  },
  'sn-nat': {
    jurisdictionKey: 'sn-nat',
    countryName: 'Senegal (Region / UEMOA)',
    defaultLocalCode: 'XOF',
    selectableInputCodes: ['XOF', 'EUR', 'USD', 'CNY'],
    availableLendingCodes: ['XOF', 'EUR', 'USD', 'CNY', 'AED'],
    currencyPolicyNote:
      'XOF maintains a fixed BCEAO peg to EUR (655.957 CFA/EUR), minimizing EUR-denominated DFI FX mismatch.',
  },
  'ma-nat': {
    jurisdictionKey: 'ma-nat',
    countryName: 'Morocco (Region / Sovereign)',
    defaultLocalCode: 'MAD',
    selectableInputCodes: ['MAD', 'EUR', 'USD', 'AED'],
    availableLendingCodes: ['MAD', 'EUR', 'USD', 'AED', 'CNY'],
    currencyPolicyNote:
      'Moroccan regions blend FEC MAD municipal debt with EUR EIB/KfW/AFD facilities.',
  },
  'eg-nat': {
    jurisdictionKey: 'eg-nat',
    countryName: 'Egypt (Governorate / Sovereign)',
    defaultLocalCode: 'EGP',
    selectableInputCodes: ['EGP', 'USD', 'EUR', 'AED', 'CNY'],
    availableLendingCodes: ['EGP', 'USD', 'EUR', 'AED', 'CNY'],
    currencyPolicyNote:
      'Governorate projects coordinate centrally with Ministry of Finance, EBRD, AfDB, and Arab Coordination Group.',
  },
  'tz-nat': {
    jurisdictionKey: 'tz-nat',
    countryName: 'Tanzania (Authority / Sovereign)',
    defaultLocalCode: 'TZS',
    selectableInputCodes: ['TZS', 'USD', 'EUR', 'CNY'],
    availableLendingCodes: ['TZS', 'USD', 'EUR', 'CNY', 'GBP'],
    currencyPolicyNote:
      'Municipalities require Ministry of Finance concurrence; BOT/PPP energy & port projects pair TZS revenue with USD DFI/ECA debt.',
  },
  'rw-nat': {
    jurisdictionKey: 'rw-nat',
    countryName: 'Rwanda (City / Sovereign)',
    defaultLocalCode: 'RWF',
    selectableInputCodes: ['RWF', 'USD', 'EUR'],
    availableLendingCodes: ['RWF', 'USD', 'EUR', 'GBP'],
    currencyPolicyNote:
      'MINECOFIN oversees external borrowing; RWF green & municipal projects leverage Ireme Invest, BRD, and EIB blending.',
  },
  'et-nat': {
    jurisdictionKey: 'et-nat',
    countryName: 'Ethiopia (Region / Sovereign)',
    defaultLocalCode: 'ETB',
    selectableInputCodes: ['USD', 'ETB', 'EUR', 'CNY'],
    availableLendingCodes: ['USD', 'EUR', 'CNY', 'ETB', 'AED'],
    currencyPolicyNote:
      'National Bank of Ethiopia FX convertibility rules govern repatriation; priority energy/corridor PPPs utilize off-shore escrow accounts.',
  },
  'ci-nat': {
    jurisdictionKey: 'ci-nat',
    countryName: "Côte d'Ivoire (District / UEMOA)",
    defaultLocalCode: 'XOF',
    selectableInputCodes: ['XOF', 'EUR', 'USD'],
    availableLendingCodes: ['XOF', 'EUR', 'USD', 'AED', 'CNY'],
    currencyPolicyNote:
      'Fixed XOF-EUR peg removes EUR FX mismatch for European DFI & ECA financing alongside BOAD local tranches.',
  },
  'cm-nat': {
    jurisdictionKey: 'cm-nat',
    countryName: 'Cameroon (Council / CEMAC)',
    defaultLocalCode: 'XAF',
    selectableInputCodes: ['XAF', 'EUR', 'USD'],
    availableLendingCodes: ['XAF', 'EUR', 'USD', 'CNY'],
    currencyPolicyNote:
      'XAF pegged to EUR via BEAC; municipal and port PPPs blend FEICOM/BDEAC domestic liquidity with EIB/AFD EUR tranches.',
  },
  'bw-nat': {
    jurisdictionKey: 'bw-nat',
    countryName: 'Botswana (Local / Sovereign)',
    defaultLocalCode: 'BWP',
    selectableInputCodes: ['BWP', 'USD', 'ZAR', 'EUR'],
    availableLendingCodes: ['BWP', 'ZAR', 'USD', 'EUR'],
    currencyPolicyNote:
      'Investment-grade domestic institutional market allows long-dated BWP pension-backed bonds alongside DBSA/AfDB tranches.',
  },
  'na-nat': {
    jurisdictionKey: 'na-nat',
    countryName: 'Namibia (Municipality / Sovereign)',
    defaultLocalCode: 'NAD',
    selectableInputCodes: ['NAD', 'ZAR', 'USD', 'EUR'],
    availableLendingCodes: ['NAD', 'ZAR', 'USD', 'EUR'],
    currencyPolicyNote:
      'NAD is pegged 1:1 to ZAR under the Common Monetary Area, enabling seamless ZAR/NAD JIBAR syndication and green hydrogen EUR lines.',
  },
  'mz-nat': {
    jurisdictionKey: 'mz-nat',
    countryName: 'Mozambique (Municipality / Sovereign)',
    defaultLocalCode: 'MZN',
    selectableInputCodes: ['USD', 'MZN', 'EUR', 'ZAR'],
    availableLendingCodes: ['USD', 'EUR', 'ZAR', 'MZN', 'CNY'],
    currencyPolicyNote:
      'Bank of Mozambique registration mandatory for external project loans; corridor/energy PPPs structure USD/ZAR offtake.',
  },
  'ao-nat': {
    jurisdictionKey: 'ao-nat',
    countryName: 'Angola (Province / Sovereign)',
    defaultLocalCode: 'AOA',
    selectableInputCodes: ['USD', 'EUR', 'AOA', 'CNY'],
    availableLendingCodes: ['USD', 'EUR', 'CNY', 'AOA'],
    currencyPolicyNote:
      'MINFIN Public Debt Unit clears sovereign/concession guarantees; BNA authorization required for FX debt service accounts.',
  },
  'tn-nat': {
    jurisdictionKey: 'tn-nat',
    countryName: 'Tunisia (Municipality / Sovereign)',
    defaultLocalCode: 'TND',
    selectableInputCodes: ['TND', 'EUR', 'USD'],
    availableLendingCodes: ['TND', 'EUR', 'USD', 'AED'],
    currencyPolicyNote:
      'CPSCL channels municipal debt; solar & water concessions combine EIB/EBRD EUR tranches with Central Bank convertibility undertakings.',
  },
  'zw-nat': {
    jurisdictionKey: 'zw-nat',
    countryName: 'Zimbabwe (Local / Sovereign)',
    defaultLocalCode: 'USD',
    selectableInputCodes: ['USD', 'ZAR', 'ZWG'],
    availableLendingCodes: ['USD', 'ZAR', 'CNY'],
    currencyPolicyNote:
      'Infrastructure SPVs commonly denominate tariffs and debt service in USD/ZAR via Afreximbank or IDBZ ring-fenced escrow accounts.',
  },
  'us-nat': {
    jurisdictionKey: 'us-nat',
    countryName: 'United States (Federal / Municipal P3)',
    defaultLocalCode: 'USD',
    selectableInputCodes: ['USD', 'EUR', 'CAD'],
    availableLendingCodes: ['USD', 'EUR', 'CAD', 'GBP', 'JPY'],
    currencyPolicyNote:
      'Sub-national revenue bonds access deep tax-exempt municipal markets alongside TIFIA/WIFIA federal credit assistance.',
  },
  'gb-nat': {
    jurisdictionKey: 'gb-nat',
    countryName: 'United Kingdom (Central / Combined Authority)',
    defaultLocalCode: 'GBP',
    selectableInputCodes: ['GBP', 'USD', 'EUR'],
    availableLendingCodes: ['GBP', 'EUR', 'USD'],
    currencyPolicyNote:
      'National Wealth Fund / UKIB, PWLB municipal windows, and Regulated Asset Base (RAB) infrastructure structures.',
  },
  'br-nat': {
    jurisdictionKey: 'br-nat',
    countryName: 'Brazil (Federal / State / Municipal)',
    defaultLocalCode: 'BRL',
    selectableInputCodes: ['BRL', 'USD', 'EUR'],
    availableLendingCodes: ['BRL', 'USD', 'EUR'],
    currencyPolicyNote:
      'BNDES FINEM, debêntures incentivadas, and IDB Invest / NDB BRL-linked windows.',
  },
  'id-nat': {
    jurisdictionKey: 'id-nat',
    countryName: 'Indonesia (Central / Provincial / KPBU)',
    defaultLocalCode: 'IDR',
    selectableInputCodes: ['IDR', 'USD', 'JPY'],
    availableLendingCodes: ['IDR', 'USD', 'JPY', 'EUR'],
    currencyPolicyNote:
      'PT SMI and IIGF guarantee windows back KPBU PPPs alongside ADB, AIIB and JICA sovereign facilities.',
  },
  'ae-nat': {
    jurisdictionKey: 'ae-nat',
    countryName: 'United Arab Emirates (Federal / Emirate)',
    defaultLocalCode: 'AED',
    selectableInputCodes: ['AED', 'USD', 'EUR'],
    availableLendingCodes: ['AED', 'USD', 'EUR', 'GBP', 'JPY'],
    currencyPolicyNote:
      'AED maintains a fixed USD peg (3.6725), facilitating deep USD/AED bank syndications and sovereign EWEC/DEWA offtakes.',
  },
  'sa-nat': {
    jurisdictionKey: 'sa-nat',
    countryName: 'Saudi Arabia (Central / NCP PPP)',
    defaultLocalCode: 'SAR',
    selectableInputCodes: ['SAR', 'USD', 'EUR'],
    availableLendingCodes: ['SAR', 'USD', 'EUR'],
    currencyPolicyNote:
      'SAR pegged to USD (3.75); Vision 2030 NCP concessions combine domestic Islamic/commercial facilities with ECA & DFI tranches.',
  },
  'af-continental': {
    jurisdictionKey: 'af-continental',
    countryName: 'Pan-African / AfCFTA Regional Corridor',
    defaultLocalCode: 'USD',
    selectableInputCodes: ['USD', 'EUR', 'ZAR', 'XOF'],
    availableLendingCodes: ['USD', 'EUR', 'ZAR', 'XOF', 'CNY', 'GBP', 'AED'],
    currencyPolicyNote:
      'Cross-border AUDA-NEPAD PIDA corridors require harmonized bilateral treaties, MIGA/ATIDI PRI, and PAPSS/TCX FX clearing.',
  },
};

export function getCurrencySpec(code: string): CurrencySpec {
  return CURRENCIES[code] || CURRENCIES.USD;
}

export function getCurrencySymbol(code: string): string {
  return (CURRENCIES[code] || { symbol: `${code} ` }).symbol;
}

const COUNTRY_DEFAULT_CCY_PREFIX: Record<string, string> = {
  za: 'ZAR',
  ke: 'KES',
  ng: 'NGN',
  gh: 'GHS',
  in: 'INR',
  np: 'NPR',
  zm: 'ZMW',
  cd: 'CDF',
  et: 'ETB',
  tz: 'TZS',
  ug: 'UGX',
  ma: 'MAD',
  eg: 'EGP',
  ci: 'XOF',
  sn: 'XOF',
  rw: 'RWF',
  cm: 'XAF',
  bw: 'BWP',
  na: 'NAD',
  mz: 'MZN',
  ao: 'AOA',
  tn: 'TND',
  zw: 'ZWG',
  us: 'USD',
  gb: 'GBP',
  br: 'BRL',
  id: 'IDR',
  vn: 'VND',
  ph: 'PHP',
  bd: 'BDT',
  pk: 'PKR',
  lk: 'LKR',
  ae: 'AED',
  sa: 'SAR',
  ca: 'CAD',
  au: 'AUD',
  jp: 'JPY',
  kr: 'KRW',
  cn: 'CNY',
  tr: 'TRY',
  de: 'EUR',
  fr: 'EUR',
  es: 'EUR',
  it: 'EUR',
  nl: 'EUR',
  mx: 'MXN',
  co: 'COP',
  cl: 'CLP',
  pe: 'PEN',
};

export function getJurisdictionCurrencyProfile(
  jurisdictionKey: string
): JurisdictionCurrencyProfile {
  if (JURISDICTION_CURRENCY_PROFILES[jurisdictionKey]) {
    return JURISDICTION_CURRENCY_PROFILES[jurisdictionKey];
  }
  const aliasMap: Record<string, string> = {
    'cd-prov': 'drc-prov',
    'ng-prov': 'ng-state',
  };
  if (aliasMap[jurisdictionKey] && JURISDICTION_CURRENCY_PROFILES[aliasMap[jurisdictionKey]]) {
    return {
      ...JURISDICTION_CURRENCY_PROFILES[aliasMap[jurisdictionKey]],
      jurisdictionKey,
    };
  }
  const cc = jurisdictionKey.split('-')[0];
  const natKey = `${cc}-nat`;
  if (JURISDICTION_CURRENCY_PROFILES[natKey]) {
    return {
      ...JURISDICTION_CURRENCY_PROFILES[natKey],
      jurisdictionKey,
    };
  }
  const localCode = COUNTRY_DEFAULT_CCY_PREFIX[cc] || 'USD';
  return {
    jurisdictionKey,
    countryName: `${cc.toUpperCase()} (${jurisdictionKey})`,
    defaultLocalCode: localCode,
    selectableInputCodes: Array.from(new Set([localCode, 'USD', 'EUR'])),
    availableLendingCodes: Array.from(new Set([localCode, 'USD', 'EUR', 'GBP', 'JPY'])),
    currencyPolicyNote:
      'Template jurisdiction currency profile — confirm local-currency vs foreign-exchange borrowing rules with local counsel.',
  };
}

export interface ConvertedCurrencyRow {
  code: string;
  symbol: string;
  name: string;
  amountMillions: number;
  formattedMillions: string;
  lenderNote: string;
  isBaseInput: boolean;
}

export function convertCapexAcrossLendingCurrencies(
  amountM: number,
  fromCode: string,
  jurisdictionKey: string
): ConvertedCurrencyRow[] {
  const safeAmount = Number.isFinite(amountM) && amountM > 0 ? amountM : 0;
  const fromSpec = getCurrencySpec(fromCode);
  const usdMillions = safeAmount / fromSpec.perUsd;

  const profile = getJurisdictionCurrencyProfile(jurisdictionKey);
  const codes = Array.from(
    new Set([fromCode, ...profile.availableLendingCodes])
  );

  return codes.map((code) => {
    const spec = getCurrencySpec(code);
    const converted = usdMillions * spec.perUsd;
    const formatted =
      converted >= 10000
        ? `${spec.symbol}${Math.round(converted).toLocaleString('en-US')}m`
        : converted >= 100
          ? `${spec.symbol}${converted.toLocaleString('en-US', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })}m`
          : `${spec.symbol}${converted.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}m`;

    return {
      code: spec.code,
      symbol: spec.symbol,
      name: spec.name,
      amountMillions: Number(converted.toFixed(2)),
      formattedMillions: formatted,
      lenderNote: spec.lenderNote,
      isBaseInput: spec.code === fromSpec.code,
    };
  });
}
