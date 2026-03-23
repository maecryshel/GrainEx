import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, DollarSign, PieChart, ArrowRight, RefreshCw } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/ui/StatCard';
import { TransactionTable } from '@/components/ui/TransactionTable';
import { DonutChart } from '@/components/charts/DonutChart';
import { usePortfolioStore, useMarketStore } from '@/store';
import { formatCurrency, formatPercent } from '@/utils/format';
import { GRAINS } from '@/services/marketData';

export const PortfolioPage: React.FC = () => {
  const { portfolio, trades, resetPortfolio } = usePortfolioStore();
  const { grains } = useMarketStore();
  const navigate = useNavigate();

  // Safe % helper — avoids NaN when totalValue = 0
  const safePct = (part: number, total: number) =>
    total > 0 ? ((part / total) * 100).toFixed(1) : '0.0';

  // Donut data — holdings + cash slice
  const donutData = portfolio.holdings.map((h) => {
    const grain = grains.find((g) => g.id === h.grainId) ?? GRAINS.find((g) => g.id === h.grainId);
    return {
      name: grain?.symbol ?? h.grainId.toUpperCase(),
      value: parseFloat(h.currentValue.toFixed(2)),
      color: grain?.color ?? '#9a9a44',
    };
  });
  if (portfolio.cashBalance > 0) {
    donutData.push({ name: 'Cash', value: parseFloat(portfolio.cashBalance.toFixed(2)), color: '#e2e2d0' });
  }

  // Total invested value for allocation bar
  const totalInvested = portfolio.holdings.reduce((s, h) => s + h.currentValue, 0);

  return (
    <div className="animate-fade-in">
      <Header title="Portfolio" subtitle="Track your holdings and performance." />

      {/* Reset button */}
      <div className="px-4 lg:px-8 pt-2 flex justify-end">
        <button
          onClick={() => { if (window.confirm('Reset portfolio to $50,000 fresh balance?')) resetPortfolio(); }}
          className="flex items-center gap-1.5 text-xs text-[#9a9a70] hover:text-[#dc2626] border border-[#e2e2d0] hover:border-[#dc2626] px-3 py-1.5 rounded-lg transition-all"
        >
          <RefreshCw size={11} /> Reset Portfolio
        </button>
      </div>

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 lg:space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
          <StatCard
            label="Portfolio Value"
            value={formatCurrency(portfolio.totalValue)}
            subValue="Cash + all holdings"
            icon={DollarSign}
            iconColor="#2563eb"
          />
          <StatCard
            label="Available Cash"
            value={formatCurrency(portfolio.cashBalance)}
            subValue={`${safePct(portfolio.cashBalance, portfolio.totalValue)}% of portfolio`}
            icon={DollarSign}
            iconColor="#9a9a44"
          />
          <StatCard
            label="Total P&L"
            value={`${portfolio.totalPnl >= 0 ? '+' : ''}${formatCurrency(portfolio.totalPnl)}`}
            subValue={formatPercent(portfolio.totalPnlPercent)}
            subValueColor={portfolio.totalPnl >= 0 ? 'green' : 'red'}
            icon={portfolio.totalPnl >= 0 ? TrendingUp : TrendingDown}
            iconColor={portfolio.totalPnl >= 0 ? '#16a34a' : '#dc2626'}
          />
          <StatCard
            label="Positions"
            value={String(portfolio.holdings.length)}
            subValue={`${trades.length} trades`}
            icon={PieChart}
            iconColor="#d97706"
          />
        </div>

        {/* Holdings + Donut */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
          <div className="xl:col-span-2 card p-4 lg:p-6">
            <h2 className="font-semibold text-[#1a1a0e] mb-4">Holdings</h2>

            {portfolio.holdings.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[#9a9a70] text-sm mb-3">No holdings yet.</p>
                <button onClick={() => navigate('/trade')} className="btn-primary text-sm inline-flex items-center gap-2">
                  Start Trading <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {/* Table header */}
                <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 px-4 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[#9a9a70]">
                  <span>Asset</span>
                  <span className="text-right">Current Price</span>
                  <span className="text-right">Value</span>
                  <span className="text-right">P&amp;L</span>
                  <span className="text-right">Avg Buy</span>
                </div>

                {portfolio.holdings.map((holding) => {
                  const grain = grains.find((g) => g.id === holding.grainId) ?? GRAINS.find((g) => g.id === holding.grainId);
                  if (!grain) return null;

                  // Allocation as % of total portfolio value (not just holdings)
                  const allocationPct = portfolio.totalValue > 0
                    ? (holding.currentValue / portfolio.totalValue) * 100
                    : 0;

                  return (
                    <div
                      key={holding.grainId}
                      className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 items-center p-3 lg:p-4 rounded-xl hover:bg-[#f4f4ec] transition-all cursor-pointer"
                      onClick={() => navigate(`/markets/${holding.grainId}`)}
                    >
                      {/* Asset */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                          style={{ backgroundColor: `${grain.color}15` }}
                        >
                          {grain.emoji}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1a1a0e]">{grain.symbol}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-[#9a9a70]">{holding.quantity.toFixed(4)} units</span>
                          </div>
                          {/* Allocation bar */}
                          <div className="mt-1.5 h-1 bg-[#e8e8d4] rounded-full overflow-hidden w-20 lg:w-32">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(allocationPct, 100)}%`, backgroundColor: grain.color }}
                            />
                          </div>
                          <span className="text-[10px] text-[#b0b090]">{allocationPct.toFixed(1)}% of portfolio</span>
                        </div>
                      </div>

                      {/* Current Price */}
                      <div className="text-right hidden md:block">
                        <p className="font-mono text-sm text-[#1a1a0e]">{formatCurrency(grain.price)}</p>
                        <span className={`text-[11px] font-semibold ${grain.changePercent24h >= 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                          {grain.changePercent24h >= 0 ? '+' : ''}{grain.changePercent24h.toFixed(2)}%
                        </span>
                      </div>

                      {/* Current Value */}
                      <div className="text-right">
                        <p className="font-mono font-semibold text-sm text-[#1a1a0e]">{formatCurrency(holding.currentValue)}</p>
                      </div>

                      {/* P&L */}
                      <div className="text-right">
                        <p className={`font-mono font-semibold text-sm ${holding.pnl >= 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                          {holding.pnl >= 0 ? '+' : ''}{formatCurrency(holding.pnl)}
                        </p>
                        <p className={`text-[11px] ${holding.pnlPercent >= 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                          {holding.pnlPercent >= 0 ? '+' : ''}{holding.pnlPercent.toFixed(2)}%
                        </p>
                      </div>

                      {/* Avg Buy */}
                      <div className="text-right hidden md:block">
                        <p className="text-[10px] font-medium text-[#9a9a70] uppercase tracking-wider">Avg Buy</p>
                        <p className="text-sm font-mono font-medium text-[#1a1a0e] mt-0.5">{formatCurrency(holding.avgBuyPrice)}</p>
                      </div>
                    </div>
                  );
                })}

                {/* Summary row */}
                <div className="mt-3 pt-3 border-t border-[#e8e8d4] flex items-center justify-between px-4">
                  <span className="text-xs text-[#9a9a70]">Invested</span>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-semibold text-sm text-[#1a1a0e]">{formatCurrency(totalInvested)}</span>
                    <span className="text-xs text-[#9a9a70]">{safePct(totalInvested, portfolio.totalValue)}% of total</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Donut */}
          <div className="card p-4 lg:p-6">
            <h2 className="font-semibold text-[#1a1a0e] mb-2">Allocation</h2>
            <DonutChart data={donutData} totalValue={portfolio.totalValue} />
          </div>
        </div>

        {/* Transaction History */}
        <div className="card p-4 lg:p-6">
          <h2 className="font-semibold text-[#1a1a0e] mb-4">Transaction History</h2>
          <div className="overflow-x-auto -mx-4 lg:mx-0 px-4 lg:px-0">
            <TransactionTable trades={trades} />
          </div>
        </div>

      </div>
    </div>
  );
};