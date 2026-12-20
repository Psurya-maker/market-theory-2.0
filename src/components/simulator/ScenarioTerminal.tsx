import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import type { ScenarioDefinition } from '../../../shared/scenarioDefinitions';
import {
  calculateMarginImpact,
  calculateRecommendedPositionSize,
  cancelScenarioOrder,
  placeScenarioOrder,
  type OrderSide,
  type OrderType,
  type ScenarioSimulationState,
} from '../../../shared/scenarioEngine';
import { ScenarioCandlestickChart } from './ScenarioCandlestickChart';
import { useAlerts } from '../../hooks/useAlerts';

interface ScenarioTerminalProps {
  scenario: ScenarioDefinition;
  simState: ScenarioSimulationState;
  onUpdateState: React.Dispatch<React.SetStateAction<ScenarioSimulationState | null>>;
  onPauseToggle: () => void;
  onRestart: () => void;
  onComplete: () => void;
  onExit: () => void;
}

export const ScenarioTerminal: React.FC<ScenarioTerminalProps> = ({
  scenario,
  simState,
  onUpdateState,
  onPauseToggle,
  onRestart,
  onComplete,
  onExit,
}) => {
  const { triggerAlert } = useAlerts();
  const [side, setSide] = useState<OrderSide>('BUY');
  const [orderType, setOrderType] = useState<OrderType>('MARKET');
  const [quantity, setQuantity] = useState<number>(10);
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [stopLossInput, setStopLossInput] = useState<string>('');
  const [takeProfitInput, setTakeProfitInput] = useState<string>('');
  const [riskPct, setRiskPct] = useState<number>(scenario.riskRules.suggestedRiskPerTradePct);
  const [leverage, setLeverage] = useState<number>(scenario.executionRules.defaultLeverage);
  const [orderFeedback, setOrderFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [activeBottomTab, setActiveBottomTab] = useState<'holdings' | 'orders' | 'trades' | 'events'>('holdings');

  const activeAsset = simState.assets[simState.selectedSymbol] || Object.values(simState.assets)[0];

  // Auto-default stop-loss helper when switching asset
  const defaultStopLoss = useMemo(() => {
    if (!activeAsset) return 0;
    return Number((activeAsset.currentPrice * (side === 'BUY' ? 0.97 : 1.03)).toFixed(2));
  }, [activeAsset, side]);

  const parsedStopLoss = stopLossInput.trim() ? Number(stopLossInput) : defaultStopLoss;
  const parsedTakeProfit = takeProfitInput.trim() ? Number(takeProfitInput) : undefined;
  const parsedLimit = limitPrice.trim() ? Number(limitPrice) : activeAsset?.currentPrice;

  const posCalc = useMemo(
    () =>
      calculateRecommendedPositionSize({
        accountBalance: simState.totalEquity,
        riskPercent: riskPct,
        entryPrice: activeAsset?.currentPrice || 100,
        stopLossPrice: parsedStopLoss || (activeAsset?.currentPrice || 100) * 0.97,
        leverage,
        warningThresholdPct: scenario.riskRules.warningRiskPerTradePct,
      }),
    [simState.totalEquity, riskPct, activeAsset?.currentPrice, parsedStopLoss, leverage, scenario.riskRules.warningRiskPerTradePct]
  );

  const marginPreview = useMemo(
    () =>
      calculateMarginImpact({
        capital: Math.min(simState.cashBalance, (activeAsset?.currentPrice || 0) * quantity / Math.max(1, leverage)),
        leverage,
        adverseMovePct: 3,
      }),
    [simState.cashBalance, activeAsset?.currentPrice, quantity, leverage]
  );

  // Trigger alert banner sound/toast when a new scenario event fires
  const lastEventId = simState.activeEventBanner?.id ?? null;
  useEffect(() => {
    if (simState.activeEventBanner) {
      triggerAlert('warning', `${simState.activeEventBanner.title}: ${simState.activeEventBanner.headline}`);
    }
  }, [lastEventId, simState.activeEventBanner, triggerAlert]);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAsset) return;
    onUpdateState(prev => {
      if (!prev) return prev;
      const res = placeScenarioOrder(prev, {
        symbol: activeAsset.symbol,
        side,
        orderType,
        quantity,
        limitPrice: orderType === 'MARKET' ? undefined : parsedLimit,
        stopLossPrice: stopLossInput.trim() ? Number(stopLossInput) : undefined,
        takeProfitPrice: parsedTakeProfit,
        leverage,
      });
      setOrderFeedback({ ok: res.ok, text: res.message });
      triggerAlert(res.ok ? 'success' : 'warning', res.message);
      return res.state;
    });
  };

  const holdingsList = Object.values(simState.holdings).filter(h => h.quantity !== 0);
  const netReturn = simState.totalEquity - simState.initialCapital;
  const netReturnPct = simState.initialCapital > 0 ? (netReturn / simState.initialCapital) * 100 : 0;

  return (
    <div className="rounded-2xl bg-[#0B1324] text-slate-100 border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-5">
      {/* Terminal Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
              SCENARIO #{scenario.number} · {scenario.categoryCode}
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold uppercase">
              SIMULATED DATA — NOT REAL NSE/BSE
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              {simState.elapsedSeconds}s / {simState.durationSeconds}s
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white font-sans">{scenario.title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() =>
              onUpdateState(prev =>
                prev ? { ...prev, mode: prev.mode === 'beginner' ? 'advanced' : 'beginner' } : prev
              )
            }
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200"
          >
            Mode: {simState.mode === 'beginner' ? 'Beginner' : 'Advanced'}
          </button>

          <button
            type="button"
            onClick={onPauseToggle}
            className="px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-bold flex items-center gap-1.5"
          >
            {simState.status === 'RUNNING' ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Resume</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onComplete}
            className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Finish &amp; Score</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="px-3 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-200 flex items-center gap-1"
            aria-label="Exit Scenario"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </div>

      {/* Live Event Notification Banner */}
      {simState.activeEventBanner ? (
        <div
          role="alert"
          className="p-4 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-100 space-y-1.5"
        >
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-300 uppercase">
            <BellRing className="w-4 h-4 shrink-0" />
            <span>
              Event Triggered @ {simState.activeEventBanner.firedAtSecond}s — {simState.activeEventBanner.title}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold">{simState.activeEventBanner.headline}</p>
          <p className="text-xs text-amber-200/90">{simState.activeEventBanner.explanation}</p>
          <p className="text-[11px] font-mono text-emerald-300">
            Hint ({simState.mode}):{' '}
            {simState.mode === 'beginner'
              ? simState.activeEventBanner.beginnerHint
              : simState.activeEventBanner.advancedHint}
          </p>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{scenario.initialMarketState}</span>
        </div>
      )}

      {/* Account Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono text-xs tabular-nums">
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">ACCOUNT EQUITY</div>
          <div className="text-sm sm:text-base font-bold text-white">
            ₹{simState.totalEquity.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className={netReturn >= 0 ? 'text-emerald-400 text-[10px]' : 'text-rose-400 text-[10px]'}>
            {netReturn >= 0 ? '+' : ''}{netReturnPct.toFixed(2)}%
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">AVAILABLE CASH</div>
          <div className="text-sm sm:text-base font-bold text-white">
            ₹{simState.cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">UNREALIZED P&amp;L</div>
          <div className={`text-sm sm:text-base font-bold ${simState.unrealizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {simState.unrealizedPnL >= 0 ? '+' : ''}₹{simState.unrealizedPnL.toFixed(2)}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">REALIZED P&amp;L</div>
          <div className={`text-sm sm:text-base font-bold ${simState.realizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {simState.realizedPnL >= 0 ? '+' : ''}₹{simState.realizedPnL.toFixed(2)}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">DRAWDOWN</div>
          <div className="text-sm sm:text-base font-bold text-amber-300">
            {simState.currentDrawdownPct.toFixed(2)}%
          </div>
          <div className="text-[10px] text-slate-400">Max: {simState.maxDrawdownPct.toFixed(2)}%</div>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">RISK VIOLATIONS</div>
          <div className={`text-sm sm:text-base font-bold ${simState.violations.length > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {simState.violations.length}
          </div>
        </div>
      </div>

      {/* Main Chart + Order Ticket */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Asset Switcher + Chart */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {Object.values(simState.assets).map(a => (
                <button
                  key={a.symbol}
                  type="button"
                  onClick={() =>
                    onUpdateState(prev => (prev ? { ...prev, selectedSymbol: a.symbol } : prev))
                  }
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs border transition-colors flex items-center gap-2 ${
                    activeAsset?.symbol === a.symbol
                      ? 'bg-emerald-600/20 border-emerald-500 text-white font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span>{a.symbol}</span>
                  <span className="tabular-nums">₹{a.currentPrice.toFixed(2)}</span>
                  <span className={a.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {a.changePct >= 0 ? '+' : ''}{a.changePct.toFixed(2)}%
                  </span>
                </button>
              ))}
            </div>

            {activeAsset && (
              <div className="flex items-center gap-2 text-xs font-mono">
                {activeAsset.changePct >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-rose-400" />
                )}
                <span className="text-slate-300">
                  {activeAsset.name} · Vol: {activeAsset.currentVolume.toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>

          {activeAsset && (
            <ScenarioCandlestickChart
              symbol={activeAsset.symbol}
              candles={activeAsset.candles}
              haltedTicksRemaining={activeAsset.haltedTicksRemaining}
            />
          )}
        </div>

        {/* Right: Order & Risk Ticket */}
        <form
          onSubmit={handleSubmitOrder}
          className="lg:col-span-4 rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3 text-xs font-mono"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-white uppercase">Order &amp; Risk Ticket</span>
            <span className="text-[10px] text-slate-400">{activeAsset?.symbol}</span>
          </div>

          {/* BUY / SELL */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`py-2 rounded-lg font-bold ${
                side === 'BUY' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              BUY
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`py-2 rounded-lg font-bold ${
                side === 'SELL' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              SELL
            </button>
          </div>

          {/* Order Type */}
          <div className="grid grid-cols-4 gap-1">
            {(['MARKET', 'LIMIT', 'STOP_LOSS', 'TAKE_PROFIT'] as OrderType[]).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setOrderType(t)}
                className={`py-1.5 rounded text-[10px] font-bold border ${
                  orderType === t
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400'
                }`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>

          {orderType !== 'MARKET' && (
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                {orderType === 'LIMIT' ? 'Limit Price (₹)' : 'Trigger Price (₹)'}
              </label>
              <input
                type="number"
                step="0.05"
                min="1"
                value={limitPrice}
                onChange={e => setLimitPrice(e.target.value)}
                placeholder={activeAsset ? activeAsset.currentPrice.toFixed(2) : '0.00'}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              />
            </div>
          )}

          {/* Quantity + 1% Risk Auto-Size */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] text-slate-400">Quantity</label>
              <button
                type="button"
                onClick={() => {
                  if (posCalc.recommendedShares > 0) {
                    setQuantity(posCalc.recommendedShares);
                    if (!stopLossInput) setStopLossInput(String(defaultStopLoss));
                  }
                }}
                className="text-[10px] text-emerald-400 hover:underline"
              >
                Use {riskPct}% Risk Size ({posCalc.recommendedShares} sh)
              </button>
            </div>
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={e => setQuantity(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </div>

          {/* Risk % + Stop-Loss + Take-Profit */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">Stop-Loss (₹)</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={stopLossInput}
                onChange={e => setStopLossInput(e.target.value)}
                placeholder={String(defaultStopLoss)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">Take-Profit (₹)</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={takeProfitInput}
                onChange={e => setTakeProfitInput(e.target.value)}
                placeholder="Optional"
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Risk per Trade: {riskPct}%</span>
              <span className={posCalc.exceedsWarningThreshold ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                {posCalc.exceedsWarningThreshold ? 'Exceeds 2% Warning' : 'Within 1–2% Rule'}
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={riskPct}
              onChange={e => setRiskPct(Number(e.target.value))}
              aria-label="Risk percentage per trade"
              className="w-full accent-emerald-500"
            />
          </div>

          {scenario.executionRules.allowLeverage && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-rose-300 font-bold">
                <span>Leverage: {leverage}x (Max {scenario.executionRules.maxLeverage}x)</span>
                <ShieldAlert className="w-3.5 h-3.5" />
              </div>
              <input
                type="range"
                min="1"
                max={scenario.executionRules.maxLeverage}
                step="1"
                value={leverage}
                onChange={e => setLeverage(Number(e.target.value))}
                aria-label="Leverage multiplier"
                className="w-full accent-rose-500"
              />
              {leverage > 1 && (
                <p className="text-[10px] text-rose-200">
                  3% adverse move = -₹{marginPreview.marginLoss.toLocaleString('en-IN')} ({marginPreview.marginLossPct.toFixed(1)}% margin impact)
                </p>
              )}
            </div>
          )}

          {orderFeedback && (
            <div
              className={`p-2 rounded-lg text-[11px] flex items-center gap-1.5 ${
                orderFeedback.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{orderFeedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-2.5 rounded-lg font-bold uppercase tracking-wider text-white ${
              side === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            Submit {orderType} {side}
          </button>
        </form>
      </div>

      {/* Bottom Panels: Holdings / Open Orders / Trade History / Event Timeline */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3 text-xs font-mono">
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
          {(
            [
              ['holdings', `Holdings (${holdingsList.length})`],
              ['orders', `Open Orders (${simState.openOrders.length})`],
              ['trades', `Trade History (${simState.trades.length})`],
              ['events', `Event Timeline (${simState.events.filter(e => e.fired).length}/${simState.events.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveBottomTab(key)}
              className={`px-3 py-1 rounded-lg ${
                activeBottomTab === key ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeBottomTab === 'holdings' && (
          holdingsList.length === 0 ? (
            <p className="text-slate-400">No open positions. Cash is 100% preserved.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-1.5 pr-3">Symbol</th>
                    <th className="py-1.5 pr-3">Qty</th>
                    <th className="py-1.5 pr-3">Avg Price</th>
                    <th className="py-1.5 pr-3">LTP</th>
                    <th className="py-1.5">Unrealized P&amp;L</th>
                  </tr>
                </thead>
                <tbody>
                  {holdingsList.map(h => {
                    const ltp = simState.assets[h.symbol]?.currentPrice ?? h.averagePrice;
                    const pnl = (ltp - h.averagePrice) * h.quantity;
                    return (
                      <tr key={h.symbol} className="border-b border-slate-800/50">
                        <td className="py-2 pr-3 font-bold text-white">{h.symbol}</td>
                        <td className="py-2 pr-3">{h.quantity}</td>
                        <td className="py-2 pr-3">₹{h.averagePrice.toFixed(2)}</td>
                        <td className="py-2 pr-3">₹{ltp.toFixed(2)}</td>
                        <td className={`py-2 font-bold ${pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}

        {activeBottomTab === 'orders' && (
          simState.openOrders.length === 0 ? (
            <p className="text-slate-400">No open limit, stop-loss, or take-profit orders.</p>
          ) : (
            <div className="space-y-2">
              {simState.openOrders.map(o => (
                <div key={o.orderId} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span>
                    {o.orderType} {o.side} {o.quantity} {o.symbol} @ ₹{(o.limitPrice ?? 0).toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState(prev => (prev ? cancelScenarioOrder(prev, o.orderId) : prev))
                    }
                    className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )
        )}

        {activeBottomTab === 'trades' && (
          simState.trades.length === 0 ? (
            <p className="text-slate-400">No executed trades yet.</p>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {simState.trades.map(tr => (
                <div key={tr.tradeId} className="flex flex-wrap justify-between gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span>{tr.notes} ({tr.executedAtSecond}s)</span>
                  <span className="text-slate-400">Fee: ₹{tr.fee.toFixed(2)} · Slip: ₹{tr.slippageCost.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )
        )}

        {activeBottomTab === 'events' && (
          <div className="space-y-2">
            {simState.events.map(ev => (
              <div
                key={ev.id}
                className={`p-2.5 rounded-lg border ${
                  ev.fired
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-100'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                <div className="font-bold">
                  {ev.fired ? `Triggered @ ${ev.firedAtSecond}s: ${ev.title}` : `Pending Event (~${ev.triggerAtSecond}s)`}
                </div>
                {ev.fired && <div className="text-[11px] mt-0.5">{ev.explanation}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
