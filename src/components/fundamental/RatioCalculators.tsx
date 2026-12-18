import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, AlertCircle, Search, Loader2, ExternalLink } from 'lucide-react';
import { searchLocalUniverse } from '../../data/nseBseUniverse';
import { fetchStockFinancials, fetchStockQuote, searchMarketEquities } from '../../lib/marketClient';
import { QuoteAttributionBadge } from '../market/QuoteAttributionBadge';
import type { ExchangeCode, MarketProvenance, SearchEquityResult } from '../../types/market';

export interface RatioCalculatorsProps {
  initialSymbol?: string;
  initialExchange?: ExchangeCode;
  initialPrice?: number;
  initialEps?: number;
}

export const RatioCalculators: React.FC<RatioCalculatorsProps> = ({
  initialSymbol,
  initialExchange = 'NSE',
  initialPrice,
  initialEps,
}) => {
  const [activeTab, setActiveTab] = useState<'pe' | 'eps' | 'roe' | 'de' | 'marketCap' | 'dcf'>('pe');

  // Stock Search Loader State
  const [stockQuery, setStockQuery] = useState(initialSymbol || '');
  const [stockExchange, setStockExchange] = useState<ExchangeCode>(initialExchange);
  const [remoteHits, setRemoteHits] = useState<SearchEquityResult[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loadingStock, setLoadingStock] = useState(false);
  const [loadedStockInfo, setLoadedStockInfo] = useState<{
    symbol: string;
    exchange: ExchangeCode;
    name: string;
    notes: string[];
    provenance: MarketProvenance;
  } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // P/E State
  const [pePrice, setPePrice] = useState<number>(initialPrice ?? 450);
  const [peEps, setPeEps] = useState<number>(initialEps ?? 22.5);

  // EPS State
  const [epsNetIncome, setEpsNetIncome] = useState<number>(1200);
  const [epsShares, setEpsShares] = useState<number>(50);

  // ROE State
  const [roeNetIncome, setRoeNetIncome] = useState<number>(350);
  const [roeEquity, setRoeEquity] = useState<number>(1400);

  // D/E State
  const [deDebt, setDeDebt] = useState<number>(800);
  const [deEquity, setDeEquity] = useState<number>(1600);

  // Market Cap State
  const [mcPrice, setMcPrice] = useState<number>(initialPrice ?? 650);
  const [mcShares, setMcShares] = useState<number>(100);

  // Simplified DCF State
  const [dcfFcf, setDcfFcf] = useState<number>(50);
  const [dcfGrowth, setDcfGrowth] = useState<number>(12);
  const [dcfDiscount, setDcfDiscount] = useState<number>(10);
  const [dcfCurrentPrice, setDcfCurrentPrice] = useState<number>(initialPrice ?? 480);

  const applyFetchedStockData = useCallback(
    (
      cleanSym: string,
      exch: ExchangeCode,
      quoteRes: Awaited<ReturnType<typeof fetchStockQuote>>,
      finRes: Awaited<ReturnType<typeof fetchStockFinancials>>
    ) => {
      if (!quoteRes.ok && !finRes.ok) {
        setLoadError(
          quoteRes.error?.message || finRes.error?.message || `Could not fetch data for ${exch}:${cleanSym}.`
        );
        setLoadingStock(false);
        return;
      }

      const notes: string[] = [];
      const price = quoteRes.data?.price ?? null;
      const ratios = finRes.data?.ratios;
      const latestIncome = finRes.data?.annualIncome?.[0];
      const latestBalance = finRes.data?.annualBalanceSheet?.[0];
      const latestCash = finRes.data?.annualCashFlow?.[0];

      if (price !== null) {
        setPePrice(price);
        setMcPrice(price);
        setDcfCurrentPrice(price);
        notes.push(`Price ₹${price.toFixed(2)}`);
      }

      if (ratios?.trailingEps !== null && ratios?.trailingEps !== undefined && ratios.trailingEps > 0) {
        setPeEps(ratios.trailingEps);
        notes.push(`EPS ₹${ratios.trailingEps.toFixed(2)}`);
      }

      if (ratios?.marketCap && price && price > 0) {
        const impliedSharesCr = Math.round((ratios.marketCap / price) * 100) / 100;
        if (impliedSharesCr > 0) {
          setMcShares(impliedSharesCr);
          setEpsShares(impliedSharesCr);
          notes.push(`Market Cap ₹${ratios.marketCap.toLocaleString('en-IN')} Cr`);
        }
      }

      if (latestIncome?.netIncome !== null && latestIncome?.netIncome !== undefined && latestIncome.netIncome > 0) {
        setEpsNetIncome(Math.round(latestIncome.netIncome));
        setRoeNetIncome(Math.round(latestIncome.netIncome));
        notes.push(`Annual Net Profit ₹${Math.round(latestIncome.netIncome).toLocaleString('en-IN')} Cr`);
      }

      if (latestBalance?.totalEquity !== null && latestBalance?.totalEquity !== undefined && latestBalance.totalEquity > 0) {
        setRoeEquity(Math.round(latestBalance.totalEquity));
        setDeEquity(Math.round(latestBalance.totalEquity));
        notes.push(`Equity ₹${Math.round(latestBalance.totalEquity).toLocaleString('en-IN')} Cr`);
      }

      if (latestBalance?.totalDebt !== null && latestBalance?.totalDebt !== undefined && latestBalance.totalDebt >= 0) {
        setDeDebt(Math.round(latestBalance.totalDebt));
        notes.push(`Debt ₹${Math.round(latestBalance.totalDebt).toLocaleString('en-IN')} Cr`);
      }

      if (latestCash?.freeCashFlow && ratios?.marketCap && price && price > 0) {
        const impliedSharesCr = ratios.marketCap / price;
        if (impliedSharesCr > 0 && latestCash.freeCashFlow > 0) {
          const fcfPerShare = Math.round((latestCash.freeCashFlow / impliedSharesCr) * 100) / 100;
          if (fcfPerShare > 0) {
            setDcfFcf(fcfPerShare);
            notes.push(`FCF/sh ₹${fcfPerShare}`);
          }
        }
      }

      setLoadedStockInfo({
        symbol: cleanSym,
        exchange: exch,
        name: finRes.data?.companyName || quoteRes.data?.name || cleanSym,
        notes:
          notes.length > 0
            ? notes
            : ['No numeric statement items were available from the free provider; keeping existing sample inputs.'],
        provenance: quoteRes.ok ? quoteRes.provenance : finRes.provenance,
      });
      setStockQuery(cleanSym);
      setLoadError(null);
      setLoadingStock(false);
    },
    []
  );

  const loadStockIntoCalculators = useCallback(
    async (sym: string, exch: ExchangeCode) => {
      const cleanSym = sym.trim().toUpperCase();
      if (!cleanSym) return;
      setLoadingStock(true);
      setLoadError(null);
      setDropdownOpen(false);

      const [quoteRes, finRes] = await Promise.all([
        fetchStockQuote(cleanSym, exch),
        fetchStockFinancials(cleanSym, exch),
      ]);
      applyFetchedStockData(cleanSym, exch, quoteRes, finRes);
    },
    [applyFetchedStockData]
  );

  useEffect(() => {
    if (!initialSymbol) return;
    const cleanSym = initialSymbol.trim().toUpperCase();
    if (!cleanSym) return;
    const controller = new AbortController();

    Promise.all([
      fetchStockQuote(cleanSym, initialExchange, controller.signal),
      fetchStockFinancials(cleanSym, initialExchange, controller.signal),
    ]).then(([quoteRes, finRes]) => {
      if (!controller.signal.aborted) {
        applyFetchedStockData(cleanSym, initialExchange, quoteRes, finRes);
      }
    });

    return () => controller.abort();
  }, [initialSymbol, initialExchange, applyFetchedStockData]);

  const handleStockSearchInput = async (val: string) => {
    setStockQuery(val);
    setDropdownOpen(true);
    if (val.trim().length < 2) {
      setRemoteHits([]);
      return;
    }
    const res = await searchMarketEquities(val.trim());
    if (res.ok && res.data) {
      setRemoteHits(res.data.filter(item => item.type === 'EQUITY'));
    }
  };

  const stockSuggestions = useMemo(() => {
    const local = searchLocalUniverse(stockQuery, 6).filter(i => i.type === 'EQUITY');
    const map = new Map<string, SearchEquityResult>();
    for (const i of local) map.set(i.symbol, i);
    for (const r of remoteHits) {
      if (!map.has(r.symbol)) map.set(r.symbol, r);
    }
    return Array.from(map.values()).slice(0, 8);
  }, [stockQuery, remoteHits]);

  // Calculations
  const calculatedPE = peEps > 0 ? (pePrice / peEps).toFixed(1) : 'N/A';
  const calculatedEPS = epsShares > 0 ? (epsNetIncome / epsShares).toFixed(2) : 'N/A';
  const calculatedROE = roeEquity > 0 ? ((roeNetIncome / roeEquity) * 100).toFixed(1) : 'N/A';
  const calculatedDE = deEquity > 0 ? (deDebt / deEquity).toFixed(2) : 'N/A';
  const calculatedMC = (mcPrice * mcShares).toLocaleString();

  // Simple 5-year DCF estimate: PV = FCF * (1+g)/(r-g) simplified 2-stage Gordon
  const g = dcfGrowth / 100;
  const r = dcfDiscount / 100;
  let estimatedDCF = 0;
  if (r > 0.03) {
    // simplified 5-year projection + terminal value
    let pv = 0;
    let curr = dcfFcf;
    for (let i = 1; i <= 5; i++) {
      curr *= (1 + g);
      pv += curr / Math.pow(1 + r, i);
    }
    const terminalValue = (curr * 1.03) / Math.max(0.02, (r - 0.03));
    pv += terminalValue / Math.pow(1 + r, 5);
    estimatedDCF = Math.round(pv);
  }

  const marginOfSafety = dcfCurrentPrice > 0 && estimatedDCF > 0
    ? (((estimatedDCF - dcfCurrentPrice) / estimatedDCF) * 100).toFixed(1)
    : '0';

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 md:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-emerald-500" />
            Interactive Financial Calculators
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Test valuation formulas using sample values. Understand the math and critical limitations.
          </p>
        </div>
        <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 self-start">
          Pedagogical Tool Only
        </div>
      </div>

      {/* Optional NSE/BSE Stock Pre-Fill Search Bar */}
      <div className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
              Load NSE / BSE Stock Figures into Calculators
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
              Search any NSE/BSE equity to pre-fill available delayed/EOD price and reported filing inputs without altering sample defaults when fields are absent.
            </p>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-xs font-mono self-start">
            {(['NSE', 'BSE'] as const).map(ex => (
              <button
                key={ex}
                type="button"
                onClick={() => setStockExchange(ex)}
                className={`px-2.5 py-1 rounded font-bold transition-colors ${
                  stockExchange === ex
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={stockQuery}
                onFocus={() => setDropdownOpen(true)}
                onChange={e => void handleStockSearchInput(e.target.value)}
                placeholder="Search stock (e.g., RELIANCE, TCS, HDFCBANK, INFY)..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <button
              type="button"
              disabled={loadingStock || !stockQuery.trim()}
              onClick={() => void loadStockIntoCalculators(stockQuery, stockExchange)}
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {loadingStock && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Load Data</span>
            </button>
          </div>

          {dropdownOpen && stockSuggestions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {stockSuggestions.map(s => (
                <button
                  key={s.symbol}
                  type="button"
                  onClick={() => void loadStockIntoCalculators(s.symbol, stockExchange)}
                  className="px-2.5 py-1 rounded-md bg-white dark:bg-dark-card hover:bg-emerald-700 hover:text-white border border-[#E8E2D5] dark:border-dark-border text-[11px] font-mono transition-colors"
                >
                  <span className="font-bold">{s.symbol}</span>{' '}
                  <span className="opacity-70">· {s.sector}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {loadError && (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[11px] font-mono">
            {loadError}
          </div>
        )}

        {loadedStockInfo && (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div>
                <span className="font-bold text-slate-900 dark:text-white">
                  Loaded {loadedStockInfo.exchange}:{loadedStockInfo.symbol}
                </span>{' '}
                <span className="text-slate-500">({loadedStockInfo.name})</span>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Populated: {loadedStockInfo.notes.join(' · ')}
                </div>
              </div>
              <Link
                to={`/stocks/${loadedStockInfo.exchange}/${encodeURIComponent(loadedStockInfo.symbol)}`}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                <span>Open Stock Page</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
            <QuoteAttributionBadge provenance={loadedStockInfo.provenance} compact />
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-mono">
        {[
          { id: 'pe', label: 'P/E Ratio' },
          { id: 'eps', label: 'EPS' },
          { id: 'roe', label: 'Return on Equity' },
          { id: 'de', label: 'Debt-to-Equity' },
          { id: 'marketCap', label: 'Market Cap' },
          { id: 'dcf', label: 'Simplified DCF' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-xl transition-all ${
              activeTab === tab.id
                ? 'bg-emerald-500 text-white font-bold shadow-sm'
                : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-dark-border border border-slate-200 dark:border-dark-border'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CALCULATOR 1: P/E RATIO */}
      {activeTab === 'pe' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3">
              <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">User Input Variables</span>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Current Share Price (₹)
                </label>
                <input
                  type="number"
                  value={pePrice}
                  onChange={e => setPePrice(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Earnings Per Share (EPS in ₹)
                </label>
                <input
                  type="number"
                  value={peEps}
                  onChange={e => setPeEps(Math.max(0.1, Number(e.target.value)))}
                  step="0.5"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Formula display */}
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-800 dark:text-emerald-300">
              <div className="font-bold mb-1">Formula:</div>
              <div>P/E Ratio = Current Stock Price / EPS</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                = ₹{pePrice} / ₹{peEps} = <span className="font-bold text-emerald-500">{calculatedPE}x</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-center">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">Calculated Valuation Multiple</span>
              <div className="text-4xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                {calculatedPE}x
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto">
                Investors are currently paying ₹{calculatedPE} for every ₹1 of annual corporate earnings.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Critical Limitations of P/E:
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
                <li>Cannot be used for loss-making or turnaround companies with negative EPS.</li>
                <li>Fails to account for corporate balance sheet debt liabilities.</li>
                <li>A low P/E alone does not mean a stock is a bargain; it could be a "value trap" in a dying industry.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* CALCULATOR 2: EPS */}
      {activeTab === 'eps' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3">
              <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">User Input Variables</span>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Annual Net Profit (₹ in Crores)
                </label>
                <input
                  type="number"
                  value={epsNetIncome}
                  onChange={e => setEpsNetIncome(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Total Outstanding Common Shares (in Crores)
                </label>
                <input
                  type="number"
                  value={epsShares}
                  onChange={e => setEpsShares(Math.max(0.1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-800 dark:text-emerald-300">
              <div className="font-bold mb-1">Formula:</div>
              <div>EPS = Net Income / Total Shares</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                = ₹{epsNetIncome} Cr / {epsShares} Cr = <span className="font-bold text-emerald-500">₹{calculatedEPS} per share</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-center">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">Calculated Earnings Per Share</span>
              <div className="text-4xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                ₹{calculatedEPS}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto">
                Each unit of stock generated ₹{calculatedEPS} in net accounting income over the specified period.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Critical Limitations of EPS:
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
                <li>Companies can buy back shares to artificially inflate EPS without growing real revenues.</li>
                <li>EPS uses accrual net income which can diverge from actual operating cash collection.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* CALCULATOR 3: ROE */}
      {activeTab === 'roe' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3">
              <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">User Input Variables</span>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Net Profit (₹ in Crores)
                </label>
                <input
                  type="number"
                  value={roeNetIncome}
                  onChange={e => setRoeNetIncome(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Shareholders’ Equity (₹ in Crores)
                </label>
                <input
                  type="number"
                  value={roeEquity}
                  onChange={e => setRoeEquity(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-800 dark:text-emerald-300">
              <div className="font-bold mb-1">Formula:</div>
              <div>ROE (%) = (Net Income / Shareholders’ Equity) × 100</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                = (₹{roeNetIncome} / ₹{roeEquity}) × 100 = <span className="font-bold text-emerald-500">{calculatedROE}%</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-center">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">Return on Equity Efficiency</span>
              <div className="text-4xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                {calculatedROE}%
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto">
                Management generates ₹{calculatedROE} in annual profit for every ₹100 of net equity capital invested.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Critical Limitations of ROE:
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
                <li>Excessive bank debt shrinks the equity denominator, making ROE appear artificially elevated.</li>
                <li>Always cross-check with the Debt-to-Equity ratio to verify that high ROE isn't a debt illusion.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* CALCULATOR 4: DEBT-TO-EQUITY */}
      {activeTab === 'de' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3">
              <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">User Input Variables</span>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Total Corporate Debt / Liabilities (₹ in Crores)
                </label>
                <input
                  type="number"
                  value={deDebt}
                  onChange={e => setDeDebt(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Total Shareholders’ Equity (₹ in Crores)
                </label>
                <input
                  type="number"
                  value={deEquity}
                  onChange={e => setDeEquity(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-800 dark:text-emerald-300">
              <div className="font-bold mb-1">Formula:</div>
              <div>Debt-to-Equity = Total Debt / Total Shareholders’ Equity</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                = ₹{deDebt} / ₹{deEquity} = <span className="font-bold text-emerald-500">{calculatedDE}x</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-center">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">Financial Leverage Ratio</span>
              <div className={`text-4xl font-extrabold font-mono ${Number(calculatedDE) > 2.0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                {calculatedDE}x
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto">
                {Number(calculatedDE) < 0.5 ? 'Conservative capital structure with minimal solvency stress.' : Number(calculatedDE) < 1.5 ? 'Moderate leverage typical for industrial enterprises.' : 'Substantial financial leverage; vulnerable to interest rate hikes.'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Critical Limitations of D/E:
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
                <li>Capital-heavy utilities routinely carry D/E &gt; 2.0x safely due to regulated recurring tariffs.</li>
                <li>Does not provide debt repayment timelines or cash interest coverage ability.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* CALCULATOR 5: MARKET CAP */}
      {activeTab === 'marketCap' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3">
              <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">User Input Variables</span>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Current Share Price (₹)
                </label>
                <input
                  type="number"
                  value={mcPrice}
                  onChange={e => setMcPrice(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Total Outstanding Shares (in Crores)
                </label>
                <input
                  type="number"
                  value={mcShares}
                  onChange={e => setMcShares(Math.max(0.1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-800 dark:text-emerald-300">
              <div className="font-bold mb-1">Formula:</div>
              <div>Market Cap = Share Price × Total Outstanding Shares</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                = ₹{mcPrice} × {mcShares} Cr = <span className="font-bold text-emerald-500">₹{calculatedMC} Crores</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-center">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">Total Market Capitalization</span>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                ₹{calculatedMC} Cr
              </div>
              <div className="mt-3">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  {mcPrice * mcShares >= 20000 ? 'Large-Cap Corporation (> ₹20,000 Cr)' : mcPrice * mcShares >= 5000 ? 'Mid-Cap Company (₹5,000 - ₹20,000 Cr)' : 'Small/Micro-Cap Company (< ₹5,000 Cr)'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Critical Limitations of Market Cap:
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
                <li>Market cap reflects equity value, not Enterprise Value (EV). EV includes debt and subtracts cash.</li>
                <li>Subject to daily sentiment swings irrespective of underlying business intrinsic value.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* CALCULATOR 6: SIMPLIFIED DCF */}
      {activeTab === 'dcf' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3">
              <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">User Input Variables</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                    Free Cash Flow / Share (₹)
                  </label>
                  <input
                    type="number"
                    value={dcfFcf}
                    onChange={e => setDcfFcf(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                    Expected 5-Yr Growth Rate (%)
                  </label>
                  <input
                    type="number"
                    value={dcfGrowth}
                    onChange={e => setDcfGrowth(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                    Discount Rate / Cost of Capital (%)
                  </label>
                  <input
                    type="number"
                    value={dcfDiscount}
                    onChange={e => setDcfDiscount(Math.max(4, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                    Current Market Price (₹)
                  </label>
                  <input
                    type="number"
                    value={dcfCurrentPrice}
                    onChange={e => setDcfCurrentPrice(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-800 dark:text-emerald-300">
              <div className="font-bold mb-1">Educational DCF Logic:</div>
              <div>Present Value (PV) = Σ [ FCF_t / (1 + r)^t ] + Terminal Value</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Discounts projected future operational cash flows back to today’s present value.
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-center">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-1">Estimated Intrinsic Value</span>
              <div className="text-4xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                ₹{estimatedDCF}
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-xs font-mono">
                <span>Margin of Safety:</span>
                <span className={`font-bold ${Number(marginOfSafety) > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {marginOfSafety}%
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                {Number(marginOfSafety) > 0 ? 'Trading at a theoretical discount to model intrinsic value.' : 'Trading at a theoretical premium to model intrinsic value.'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Critical Limitations of DCF:
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
                <li>Extremely sensitive to inputs: a 1% change in discount rate can swing intrinsic value by 25%.</li>
                <li>"Garbage in, garbage out"—predicting cash flows 5 years out is fraught with macro uncertainty.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
