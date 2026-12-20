import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, ChevronRight } from 'lucide-react';
import { useMarketData } from '../../hooks/useMarketData';
import { fetchMarketOverview } from '../../lib/marketClient';
import { formatCrores } from '../../lib/formatMarket';

export const MarketPulseBar: React.FC = () => {
  const location = useLocation();
  const hideOnLessonReader = location.pathname.startsWith('/learn/');

  const { data, loading } = useMarketData(fetchMarketOverview, {
    cacheKey: 'downstox:overview:v2',
    freshSeconds: 900,
    staleSeconds: 86400,
    enabled: !hideOnLessonReader,
  });

  if (hideOnLessonReader) return null;

  const breadth = data?.latestBreadth;
  const fiiDii = data?.latestFiiDii;
  const nifty = data?.indices?.find(i => i.id === 'nifty50');

  return (
    <div className="w-full bg-[#071120] border-b border-[#162742] text-[11px] font-mono text-slate-200">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
          <div className="flex items-center gap-1.5 text-slate-300 shrink-0">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold text-white uppercase">
              {data?.sessionStatus.isMarketOpen ? 'NSE/BSE Session · EOD CSV' : 'NSE/BSE EOD Archive'}
            </span>
          </div>

          {loading && !data ? (
            <span className="text-slate-400">Loading NSE/BSE breadth &amp; valuation CSVs...</span>
          ) : data ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
              {breadth && (
                <Link
                  to="/markets/movers"
                  className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                >
                  <span className="text-slate-400">Breadth ({breadth.date}):</span>
                  <span className="font-bold text-emerald-400">
                    ▲ {breadth.rosePct?.toFixed(1) ?? '—'}%
                  </span>
                  <span className="font-bold text-red-400">
                    ▼ {breadth.fellPct?.toFixed(1) ?? '—'}%
                  </span>
                  <span className="text-slate-400">
                    · &gt;200DMA {breadth.above200dPct?.toFixed(1) ?? '—'}%
                  </span>
                </Link>
              )}

              {fiiDii && (
                <Link
                  to="/markets/movers"
                  className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                >
                  <span className="text-slate-400">FII Net:</span>
                  <span
                    className={`font-bold ${
                      (fiiDii.fiiNet ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {formatCrores(fiiDii.fiiNet)}
                  </span>
                  <span className="text-slate-400">DII Net:</span>
                  <span
                    className={`font-bold ${
                      (fiiDii.diiNet ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {formatCrores(fiiDii.diiNet)}
                  </span>
                </Link>
              )}

              {nifty && nifty.pe !== null && (
                <Link
                  to="/stocks/NSE/NIFTY50"
                  className="hidden md:flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                >
                  <span className="text-slate-400">NIFTY 50 P/E:</span>
                  <span className="font-bold text-white">{nifty.pe.toFixed(2)}x</span>
                </Link>
              )}

              <span className="hidden lg:inline text-slate-400">
                · Credit: Downstox CSV + NSE/BSE Portals
              </span>
            </div>
          ) : (
            <span className="text-slate-400">
              NSE &amp; BSE Research Terminal · Attribution CSVs + Exchange Link-Outs
            </span>
          )}
        </div>

        <Link
          to="/markets"
          className="hidden sm:inline-flex items-center gap-1 text-emerald-400 font-bold hover:underline shrink-0"
        >
          <span>Markets Terminal</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
