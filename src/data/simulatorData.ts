import { FictionalCompany } from '../types';

export const SIMULATOR_COMPANIES: FictionalCompany[] = [
  {
    symbol: 'AURACLOUD',
    name: 'Aura Cloud Networks Ltd',
    sector: 'Cloud & AI Infrastructure',
    currentPrice: 1420.50,
    dayChangePercent: 2.35,
    marketCap: '₹1,42,000 Cr',
    peRatio: 34.2,
    dividendYield: 0.85,
    description: 'A fictional tier-1 enterprise provider specializing in hybrid cloud orchestration, secure edge compute nodes, and specialized AI neural inference clustering.',
    priceHistory: [
      { day: 'Day 1', price: 1340 }, { day: 'Day 5', price: 1365 },
      { day: 'Day 10', price: 1350 }, { day: 'Day 15', price: 1380 },
      { day: 'Day 20', price: 1395 }, { day: 'Day 25', price: 1410 },
      { day: 'Day 30', price: 1420.50 }
    ],
    financials: {
      revenue: '₹28,500 Cr',
      netIncome: '₹4,150 Cr',
      eps: 41.50,
      debtToEquity: 0.28,
      roe: 22.4
    }
  },
  {
    symbol: 'TITANINFRA',
    name: 'Titan Infrastructure Ltd',
    sector: 'Industrial Transit & Ports',
    currentPrice: 685.20,
    dayChangePercent: -0.92,
    marketCap: '₹89,000 Cr',
    peRatio: 18.5,
    dividendYield: 2.40,
    description: 'A fictional heavy engineering and concession operator building deep-water logistics harbors, multimodal freight corridors, and renewable power transmission lines.',
    priceHistory: [
      { day: 'Day 1', price: 695 }, { day: 'Day 5', price: 710 },
      { day: 'Day 10', price: 702 }, { day: 'Day 15', price: 688 },
      { day: 'Day 20', price: 694 }, { day: 'Day 25', price: 691 },
      { day: 'Day 30', price: 685.20 }
    ],
    financials: {
      revenue: '₹42,100 Cr',
      netIncome: '₹4,810 Cr',
      eps: 37.04,
      debtToEquity: 1.15,
      roe: 14.8
    }
  },
  {
    symbol: 'APEXSOLAR',
    name: 'Apex Solartec Technologies',
    sector: 'Clean Energy & Photovoltaics',
    currentPrice: 320.75,
    dayChangePercent: 4.18,
    marketCap: '₹48,500 Cr',
    peRatio: 26.8,
    dividendYield: 1.10,
    description: 'A fictional next-generation solar module manufacturer producing ultra-high efficiency TOPCon and perovskite tandem photovoltaic cells for commercial utility grids.',
    priceHistory: [
      { day: 'Day 1', price: 290 }, { day: 'Day 5', price: 298 },
      { day: 'Day 10', price: 305 }, { day: 'Day 15', price: 300 },
      { day: 'Day 20', price: 312 }, { day: 'Day 25', price: 308 },
      { day: 'Day 30', price: 320.75 }
    ],
    financials: {
      revenue: '₹14,200 Cr',
      netIncome: '₹1,810 Cr',
      eps: 11.96,
      debtToEquity: 0.54,
      roe: 18.6
    }
  },
  {
    symbol: 'NOVARETAIL',
    name: 'Nova Omnichannel Retail',
    sector: 'Consumer Discretionary & FMCG',
    currentPrice: 855.00,
    dayChangePercent: 0.65,
    marketCap: '₹1,12,000 Cr',
    peRatio: 42.1,
    dividendYield: 0.60,
    description: 'A fictional retail titan operating 1,400 neighborhood automated grocery supermarkets coupled with a 15-minute express grocery delivery mobile app network.',
    priceHistory: [
      { day: 'Day 1', price: 830 }, { day: 'Day 5', price: 842 },
      { day: 'Day 10', price: 838 }, { day: 'Day 15', price: 850 },
      { day: 'Day 20', price: 846 }, { day: 'Day 25', price: 852 },
      { day: 'Day 30', price: 855.00 }
    ],
    financials: {
      revenue: '₹68,400 Cr',
      netIncome: '₹2,660 Cr',
      eps: 20.31,
      debtToEquity: 0.42,
      roe: 19.1
    }
  },
  {
    symbol: 'ZENITHBIO',
    name: 'Zenith Biopharma Labs',
    sector: 'Healthcare & Therapeutics',
    currentPrice: 2150.00,
    dayChangePercent: -1.80,
    marketCap: '₹76,000 Cr',
    peRatio: 24.5,
    dividendYield: 1.45,
    description: 'A fictional specialty therapeutics firm developing affordable biosimilars and monoclonal antibodies for oncology and autoimmune treatments across emerging markets.',
    priceHistory: [
      { day: 'Day 1', price: 2240 }, { day: 'Day 5', price: 2210 },
      { day: 'Day 10', price: 2190 }, { day: 'Day 15', price: 2175 },
      { day: 'Day 20', price: 2160 }, { day: 'Day 25', price: 2189 },
      { day: 'Day 30', price: 2150.00 }
    ],
    financials: {
      revenue: '₹18,900 Cr',
      netIncome: '₹3,100 Cr',
      eps: 87.75,
      debtToEquity: 0.18,
      roe: 24.2
    }
  },
  {
    symbol: 'QUANTUMSEMI',
    name: 'Quantum Semiconductor Corp',
    sector: 'Advanced Hardware & Chips',
    currentPrice: 475.60,
    dayChangePercent: 3.50,
    marketCap: '₹62,000 Cr',
    peRatio: 48.0,
    dividendYield: 0.35,
    description: 'A fictional fabless chip design firm creating energy-efficient edge computing microcontrollers and radar telemetry chipsets for automotive automated driver assist systems.',
    priceHistory: [
      { day: 'Day 1', price: 410 }, { day: 'Day 5', price: 425 },
      { day: 'Day 10', price: 440 }, { day: 'Day 15', price: 435 },
      { day: 'Day 20', price: 458 }, { day: 'Day 25', price: 462 },
      { day: 'Day 30', price: 475.60 }
    ],
    financials: {
      revenue: '₹9,800 Cr',
      netIncome: '₹1,290 Cr',
      eps: 9.91,
      debtToEquity: 0.12,
      roe: 26.5
    }
  },
  {
    symbol: 'VERDANTFIN',
    name: 'Verdant Micro-Finance',
    sector: 'Banking & Financial Services',
    currentPrice: 195.40,
    dayChangePercent: 1.15,
    marketCap: '₹24,000 Cr',
    peRatio: 12.8,
    dividendYield: 3.80,
    description: 'A fictional community lender delivering digital micro-credit, smallholder agriculture loans, and smartphone-based savings accounts to underserved rural cooperatives.',
    priceHistory: [
      { day: 'Day 1', price: 188 }, { day: 'Day 5', price: 190 },
      { day: 'Day 10', price: 192 }, { day: 'Day 15', price: 189 },
      { day: 'Day 20', price: 193 }, { day: 'Day 25', price: 194 },
      { day: 'Day 30', price: 195.40 }
    ],
    financials: {
      revenue: '₹5,400 Cr',
      netIncome: '₹1,875 Cr',
      eps: 15.26,
      debtToEquity: 3.10,
      roe: 17.5
    }
  },
  {
    symbol: 'ORIONEV',
    name: 'Orion Mobility Corp',
    sector: 'Clean Automotive Logistics',
    currentPrice: 540.00,
    dayChangePercent: -2.10,
    marketCap: '₹37,000 Cr',
    peRatio: 52.0,
    dividendYield: 0.00,
    description: 'A fictional electric commercial vehicle pioneer producing electric 3-wheelers, light delivery trucks, and modular battery swapping stations for municipal fleets.',
    priceHistory: [
      { day: 'Day 1', price: 580 }, { day: 'Day 5', price: 565 },
      { day: 'Day 10', price: 572 }, { day: 'Day 15', price: 555 },
      { day: 'Day 20', price: 548 }, { day: 'Day 25', price: 552 },
      { day: 'Day 30', price: 540.00 }
    ],
    financials: {
      revenue: '₹7,900 Cr',
      netIncome: '₹710 Cr',
      eps: 10.38,
      debtToEquity: 0.85,
      roe: 11.2
    }
  }
];

export const INITIAL_SIMULATOR_BALANCE = 100000; // ₹1,00,000 virtual balance
