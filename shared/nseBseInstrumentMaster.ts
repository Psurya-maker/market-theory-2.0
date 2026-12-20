/**
 * Single source of truth for Market Theory's curated NSE/BSE instrument master.
 * Pure static metadata only — zero runtime imports and zero price fields.
 * Compatible with Vite (frontend), Node 24 ESM, and Vercel serverless functions.
 */

export type MasterExchangeCode = 'NSE' | 'BSE';

export interface MasterIndexDefinition {
  id: string;
  symbol: string;
  exchange: MasterExchangeCode;
  name: string;
  category: 'benchmark' | 'sectoral' | 'broad';
  sectorLabel?: string;
  downstoxSlug?: string;
  officialUrl: string;
}

export interface MasterEquityDefinition {
  symbol: string;
  name: string;
  sector: string;
  exchanges: MasterExchangeCode[];
  bseCode?: string;
  isin: string;
  nifty50?: boolean;
  sensex30?: boolean;
  listingNote?: string;
}

export const MASTER_METADATA = {
  asOf: '2026-12-19',
  nifty50EffectiveDate: '2026-09-30',
  sensex30EffectiveDate: '2026-12-21',
  sensex30ReconstitutionNote:
    'Reflects the BSE Sensex semi-annual reconstitution effective Dec 21, 2026 (post Dec 18, 2026 close): SHRIRAMFIN in, TRENT out.',
  nifty50ReconstitutionNote:
    'Reflects the NSE NIFTY 50 semi-annual reconstitution effective Sep 30, 2026: BSE in, WIPRO out.',
  sources: [
    'NSE Indices Ltd — NIFTY 50 semi-annual reconstitution (Sep 30, 2026)',
    'BSE Index Services — SENSEX reconstitution (effective Dec 21, 2026)',
    'SEBI Securities Contracts (Regulation) (Stock Exchanges and Clearing Corporations) Regulations — self-listing restriction for BSE Ltd',
    'Official NSE/BSE equity master identifiers (ISIN & BSE scrip codes)',
  ],
} as const;

const NSE_INDEX_URL = 'https://www.nseindia.com/market-data/live-equity-market';
const BSE_INDEX_URL = 'https://www.bseindia.com/sensex/IndicesWatch.aspx';

export const MASTER_INDEX_DEFINITIONS: MasterIndexDefinition[] = [
  // Primary Benchmarks
  {
    id: 'nifty50',
    symbol: 'NIFTY50',
    exchange: 'NSE',
    name: 'NIFTY 50',
    category: 'benchmark',
    downstoxSlug: 'nifty-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'sensex',
    symbol: 'SENSEX',
    exchange: 'BSE',
    name: 'S&P BSE SENSEX',
    category: 'benchmark',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'banknifty',
    symbol: 'BANKNIFTY',
    exchange: 'NSE',
    name: 'NIFTY BANK',
    category: 'sectoral',
    sectorLabel: 'Banking',
    downstoxSlug: 'nifty-bank',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyit',
    symbol: 'NIFTYIT',
    exchange: 'NSE',
    name: 'NIFTY IT',
    category: 'sectoral',
    sectorLabel: 'IT Services',
    downstoxSlug: 'nifty-it',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftynext50',
    symbol: 'NIFTYNEXT50',
    exchange: 'NSE',
    name: 'NIFTY NEXT 50',
    category: 'broad',
    downstoxSlug: 'nifty-next-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymid50',
    symbol: 'NIFTYMIDCAP50',
    exchange: 'NSE',
    name: 'NIFTY MIDCAP 50',
    category: 'broad',
    downstoxSlug: 'nifty-midcap-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymid100',
    symbol: 'NIFTYMIDCAP100',
    exchange: 'NSE',
    name: 'NIFTY MIDCAP 100',
    category: 'broad',
    downstoxSlug: 'nifty-midcap-100',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'nifty100',
    symbol: 'NIFTY100',
    exchange: 'NSE',
    name: 'NIFTY 100',
    category: 'broad',
    downstoxSlug: 'nifty-100',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'nifty200',
    symbol: 'NIFTY200',
    exchange: 'NSE',
    name: 'NIFTY 200',
    category: 'broad',
    downstoxSlug: 'nifty-200',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'nifty500',
    symbol: 'NIFTY500',
    exchange: 'NSE',
    name: 'NIFTY 500',
    category: 'broad',
    downstoxSlug: 'nifty-500',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftysml50',
    symbol: 'NIFTYSMLCAP50',
    exchange: 'NSE',
    name: 'NIFTY SMALLCAP 50',
    category: 'broad',
    downstoxSlug: 'nifty-smallcap-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftysml100',
    symbol: 'NIFTYSMLCAP100',
    exchange: 'NSE',
    name: 'NIFTY SMALLCAP 100',
    category: 'broad',
    downstoxSlug: 'nifty-smallcap-100',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'bse100',
    symbol: 'BSE100',
    exchange: 'BSE',
    name: 'S&P BSE 100',
    category: 'broad',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'bse500',
    symbol: 'BSE500',
    exchange: 'BSE',
    name: 'S&P BSE 500',
    category: 'broad',
    officialUrl: BSE_INDEX_URL,
  },

  // NSE Sectoral Indices (covered by Downstox Index PE CSVs)
  {
    id: 'niftyauto',
    symbol: 'NIFTYAUTO',
    exchange: 'NSE',
    name: 'NIFTY AUTO',
    category: 'sectoral',
    sectorLabel: 'Automobiles',
    downstoxSlug: 'nifty-auto',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftypharma',
    symbol: 'NIFTYPHARMA',
    exchange: 'NSE',
    name: 'NIFTY PHARMA',
    category: 'sectoral',
    sectorLabel: 'Healthcare & Pharma',
    downstoxSlug: 'nifty-pharma',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyfmcg',
    symbol: 'NIFTYFMCG',
    exchange: 'NSE',
    name: 'NIFTY FMCG',
    category: 'sectoral',
    sectorLabel: 'Consumer & FMCG',
    downstoxSlug: 'nifty-fmcg',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymetal',
    symbol: 'NIFTYMETAL',
    exchange: 'NSE',
    name: 'NIFTY METAL',
    category: 'sectoral',
    sectorLabel: 'Metals & Mining',
    downstoxSlug: 'nifty-metal',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyenergy',
    symbol: 'NIFTYENERGY',
    exchange: 'NSE',
    name: 'NIFTY ENERGY',
    category: 'sectoral',
    sectorLabel: 'Oil, Gas & Energy',
    downstoxSlug: 'nifty-energy',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyrealty',
    symbol: 'NIFTYREALTY',
    exchange: 'NSE',
    name: 'NIFTY REALTY',
    category: 'sectoral',
    sectorLabel: 'Real Estate',
    downstoxSlug: 'nifty-realty',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyfin',
    symbol: 'NIFTYFIN',
    exchange: 'NSE',
    name: 'NIFTY FIN SERVICE',
    category: 'sectoral',
    sectorLabel: 'Financial Services',
    downstoxSlug: 'nifty-financial-services',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyinfra',
    symbol: 'NIFTYINFRA',
    exchange: 'NSE',
    name: 'NIFTY INFRA',
    category: 'sectoral',
    sectorLabel: 'Infrastructure',
    downstoxSlug: 'nifty-infra',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftypsubank',
    symbol: 'NIFTYPSUBANK',
    exchange: 'NSE',
    name: 'NIFTY PSU BANK',
    category: 'sectoral',
    sectorLabel: 'PSU Banking',
    downstoxSlug: 'nifty-psu-bank',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymedia',
    symbol: 'NIFTYMEDIA',
    exchange: 'NSE',
    name: 'NIFTY MEDIA',
    category: 'sectoral',
    sectorLabel: 'Media & Entertainment',
    downstoxSlug: 'nifty-media',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyconsumption',
    symbol: 'NIFTYCONSUMPTION',
    exchange: 'NSE',
    name: 'NIFTY INDIA CONSUMPTION',
    category: 'sectoral',
    sectorLabel: 'India Consumption',
    downstoxSlug: 'nifty-consumption',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftycommodities',
    symbol: 'NIFTYCOMMODITIES',
    exchange: 'NSE',
    name: 'NIFTY COMMODITIES',
    category: 'sectoral',
    sectorLabel: 'Commodities',
    downstoxSlug: 'nifty-commodities',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftycpse',
    symbol: 'NIFTYCPSE',
    exchange: 'NSE',
    name: 'NIFTY CPSE',
    category: 'sectoral',
    sectorLabel: 'CPSE',
    downstoxSlug: 'nifty-cpse',
    officialUrl: NSE_INDEX_URL,
  },

  // BSE Sectorals (official BSE portal link-outs)
  {
    id: 'bsebankex',
    symbol: 'BSEBANKEX',
    exchange: 'BSE',
    name: 'S&P BSE BANKEX',
    category: 'sectoral',
    sectorLabel: 'Banking (BSE)',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'bseit',
    symbol: 'BSEIT',
    exchange: 'BSE',
    name: 'S&P BSE IT',
    category: 'sectoral',
    sectorLabel: 'IT Services (BSE)',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'bsehc',
    symbol: 'BSEHC',
    exchange: 'BSE',
    name: 'S&P BSE HEALTHCARE',
    category: 'sectoral',
    sectorLabel: 'Healthcare (BSE)',
    officialUrl: BSE_INDEX_URL,
  },
];

/**
 * 65 verified Indian listed equities (NSE/BSE), including all 50 NIFTY 50 constituents
 * (Sep 30, 2026 rebalance) and all 30 SENSEX constituents (effective Dec 21, 2026).
 */
export const MASTER_EQUITIES: MasterEquityDefinition[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Oil, Gas & Energy', exchanges: ['NSE', 'BSE'], bseCode: '500325', isin: 'INE002A01018', nifty50: true, sensex30: true },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '532540', isin: 'INE467B01029', nifty50: true, sensex30: true },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '500180', isin: 'INE040A01034', nifty50: true, sensex30: true },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', sector: 'Telecom', exchanges: ['NSE', 'BSE'], bseCode: '532454', isin: 'INE397D01024', nifty50: true, sensex30: true },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '532174', isin: 'INE090A01021', nifty50: true, sensex30: true },
  { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '500209', isin: 'INE009A01021', nifty50: true, sensex30: true },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '500112', isin: 'INE062A01020', nifty50: true, sensex30: true },
  { symbol: 'ITC', name: 'ITC Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500875', isin: 'INE154A01025', nifty50: true, sensex30: true },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500696', isin: 'INE030A01027', nifty50: true, sensex30: true },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', sector: 'Infrastructure', exchanges: ['NSE', 'BSE'], bseCode: '500510', isin: 'INE018A01030', nifty50: true, sensex30: true },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '500034', isin: 'INE296A01032', nifty50: true, sensex30: true },
  { symbol: 'HCLTECH', name: 'HCL Technologies Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '532281', isin: 'INE860A01027', nifty50: true, sensex30: true },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '532500', isin: 'INE585B01010', nifty50: true, sensex30: true },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '524715', isin: 'INE044A01036', nifty50: true, sensex30: true },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '532215', isin: 'INE238A01034', nifty50: true, sensex30: true },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '500247', isin: 'INE237A01036', nifty50: true, sensex30: true },
  { symbol: 'TITAN', name: 'Titan Company Ltd', sector: 'Consumer Discretionary', exchanges: ['NSE', 'BSE'], bseCode: '500114', isin: 'INE280A01028', nifty50: true, sensex30: true },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', sector: 'Materials & Cement', exchanges: ['NSE', 'BSE'], bseCode: '532538', isin: 'INE481G01011', nifty50: true, sensex30: true },
  { symbol: 'NTPC', name: 'NTPC Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '532555', isin: 'INE733E01010', nifty50: true, sensex30: true },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corporation Ltd', sector: 'Oil, Gas & Energy', exchanges: ['NSE', 'BSE'], bseCode: '500312', isin: 'INE213A01029', nifty50: true },
  { symbol: 'ADANIENT', name: 'Adani Enterprises Ltd', sector: 'Conglomerate & Infra', exchanges: ['NSE', 'BSE'], bseCode: '512599', isin: 'INE423A01024', nifty50: true },
  { symbol: 'ADANIPORTS', name: 'Adani Ports and Special Economic Zone Ltd', sector: 'Infrastructure', exchanges: ['NSE', 'BSE'], bseCode: '532921', isin: 'INE742F01042', nifty50: true, sensex30: true },
  { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', sector: 'Consumer Discretionary', exchanges: ['NSE', 'BSE'], bseCode: '500820', isin: 'INE021A01026', nifty50: true, sensex30: true },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '532978', isin: 'INE918I01026', nifty50: true, sensex30: true },
  { symbol: 'COALINDIA', name: 'Coal India Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '533278', isin: 'INE522F01014', nifty50: true },
  { symbol: 'JSWSTEEL', name: 'JSW Steel Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500228', isin: 'INE019A01038', nifty50: true },
  { symbol: 'M&M', name: 'Mahindra & Mahindra Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '500520', isin: 'INE101A01026', nifty50: true, sensex30: true },
  { symbol: 'NESTLEIND', name: 'Nestle India Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500790', isin: 'INE239A01024', nifty50: true },
  { symbol: 'POWERGRID', name: 'Power Grid Corporation of India Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '532898', isin: 'INE752E01010', nifty50: true, sensex30: true },
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500470', isin: 'INE081A01020', nifty50: true, sensex30: true },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '532755', isin: 'INE669C01036', nifty50: true, sensex30: true },
  { symbol: 'WIPRO', name: 'Wipro Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '507685', isin: 'INE075A01022' },
  { symbol: 'TRENT', name: 'Trent Ltd', sector: 'Retail & Consumer', exchanges: ['NSE', 'BSE'], bseCode: '500251', isin: 'INE849A01020', nifty50: true },
  { symbol: 'BEL', name: 'Bharat Electronics Ltd', sector: 'Defence & Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '500049', isin: 'INE263A01024', nifty50: true, sensex30: true },
  { symbol: 'ETERNAL', name: 'Eternal Ltd', sector: 'Consumer Tech', exchanges: ['NSE', 'BSE'], bseCode: '543320', isin: 'INE758T01015', nifty50: true, sensex30: true },
  { symbol: 'INDIGO', name: 'InterGlobe Aviation Ltd', sector: 'Aviation & Mobility', exchanges: ['NSE', 'BSE'], bseCode: '539448', isin: 'INE646L01027', nifty50: true, sensex30: true },
  { symbol: 'GRASIM', name: 'Grasim Industries Ltd', sector: 'Materials & Cement', exchanges: ['NSE', 'BSE'], bseCode: '500300', isin: 'INE047A01021', nifty50: true },
  { symbol: 'HINDALCO', name: 'Hindalco Industries Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500440', isin: 'INE038A01020', nifty50: true },
  { symbol: 'CIPLA', name: 'Cipla Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '500087', isin: 'INE059A01026', nifty50: true },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Laboratories Ltd", sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '500124', isin: 'INE089A01031', nifty50: true },
  { symbol: 'EICHERMOT', name: 'Eicher Motors Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '505200', isin: 'INE066A01021', nifty50: true },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '532977', isin: 'INE917I01010', nifty50: true },
  { symbol: 'SBILIFE', name: 'SBI Life Insurance Company Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '540719', isin: 'INE123W01016', nifty50: true },
  { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance Company Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '540777', isin: 'INE795G01014', nifty50: true },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals Enterprise Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '508869', isin: 'INE437A01024', nifty50: true },
  { symbol: 'SHRIRAMFIN', name: 'Shriram Finance Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '511218', isin: 'INE721A01047', nifty50: true, sensex30: true },
  { symbol: 'TATACONSUM', name: 'Tata Consumer Products Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500800', isin: 'INE192A01025', nifty50: true },
  { symbol: 'JIOFIN', name: 'Jio Financial Services Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '543940', isin: 'INE758E01017', nifty50: true },
  { symbol: 'MAXHEALTH', name: 'Max Healthcare Institute Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '543220', isin: 'INE027H01010', nifty50: true },
  { symbol: 'TMPV', name: 'Tata Motors Passenger Vehicles Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '500570', isin: 'INE155A01022', nifty50: true },
  { symbol: 'TMCV', name: 'Tata Motors Ltd (Commercial Vehicles)', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '544569', isin: 'INE1TAE01010', listingNote: 'Commercial vehicles entity post Tata Motors demerger (listed Nov 12, 2025).' },
  { symbol: 'LICI', name: 'Life Insurance Corporation of India', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '543526', isin: 'INE0J1Y01017' },
  { symbol: 'HAL', name: 'Hindustan Aeronautics Ltd', sector: 'Defence & Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '541154', isin: 'INE066F01020' },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '500182', isin: 'INE158A01026' },
  { symbol: 'INDUSINDBK', name: 'IndusInd Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '532187', isin: 'INE095A01012' },
  { symbol: 'DMART', name: 'Avenue Supermarts Ltd', sector: 'Retail & Consumer', exchanges: ['NSE', 'BSE'], bseCode: '540376', isin: 'INE192R01011' },
  { symbol: 'PIDILITIND', name: 'Pidilite Industries Ltd', sector: 'Specialty Chemicals', exchanges: ['NSE', 'BSE'], bseCode: '500331', isin: 'INE318A01026' },
  { symbol: 'SIEMENS', name: 'Siemens Ltd', sector: 'Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '500550', isin: 'INE003A01024' },
  { symbol: 'ABB', name: 'ABB India Ltd', sector: 'Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '500002', isin: 'INE117A01022' },
  { symbol: 'DLF', name: 'DLF Ltd', sector: 'Real Estate', exchanges: ['NSE', 'BSE'], bseCode: '532868', isin: 'INE271C01023' },
  { symbol: 'GODREJPROP', name: 'Godrej Properties Ltd', sector: 'Real Estate', exchanges: ['NSE', 'BSE'], bseCode: '533150', isin: 'INE484J01027' },
  { symbol: 'VEDL', name: 'Vedanta Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500295', isin: 'INE205A01025' },
  { symbol: 'JSWENERGY', name: 'JSW Energy Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '533148', isin: 'INE121E01018' },
  { symbol: 'ADANIPOWER', name: 'Adani Power Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '533096', isin: 'INE814H01029' },
  { symbol: 'BSE', name: 'BSE Ltd', sector: 'Exchange & Market Infrastructure', exchanges: ['NSE'], isin: 'INE118H01025', nifty50: true, listingNote: 'Listed on NSE only; SEBI SECC regulations prohibit self-listing on BSE.' },
];
