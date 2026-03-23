import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, TrendingUp, Activity, Briefcase, ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { GrainCard } from '@/components/ui/GrainCard';
import { StatCard } from '@/components/ui/StatCard';
import { PriceChart } from '@/components/charts/PriceChart';
import { TransactionTable } from '@/components/ui/TransactionTable';
import { DashboardSkeleton } from '@/components/ui/DashboardSkeleton';
import { useMarketStore, usePortfolioStore, useAuthStore } from '@/store';
import { formatCurrency, formatPercent } from '@/utils/format';

export const DashboardPage: React.FC = () => {
  const { justLoggedIn, clearJustLoggedIn } = useAuthStore();
  const [loading, setLoading] = useState(justLoggedIn);

  useEffect(() => {
    if (!justLoggedIn) return;
    const t = setTimeout(() => {
      setLoading(false);
      clearJustLoggedIn();
    }, 1800);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { grains } = useMarketStore();
  const { portfolio, trades } = usePortfolioStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const featuredGrain = grains[0];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] ?? 'Trader';

  return (
    <>
      {loading && <DashboardSkeleton />}
      <div className={`transition-all duration-500 ${loading ? 'opacity-0 pointer-events-none absolute inset-0' : 'opacity-100 animate-fade-in'}`}>

      <Header
        title={`${greeting}, ${firstName} 👋`}
        subtitle="Here's what's moving in global grain markets today."
      />

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-6">
        {/* Portfolio Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
          <StatCard
            label="Portfolio Value"
            value={formatCurrency(portfolio.totalValue)}
            subValue={`${portfolio.totalPnl >= 0 ? '+' : ''}${formatCurrency(portfolio.totalPnl)} all time`}
            subValueColor={portfolio.totalPnl >= 0 ? 'green' : 'red'}
            icon={Briefcase}
            iconColor="#9a9a44"
          />
          <StatCard
            label="Cash Balance"
            value={formatCurrency(portfolio.cashBalance)}
            subValue="Available to trade"
            icon={DollarSign}
            iconColor="#2563eb"
          />
          <StatCard
            label="Total P&L"
            value={`${portfolio.totalPnl >= 0 ? '+' : ''}${formatCurrency(portfolio.totalPnl)}`}
            subValue={formatPercent(portfolio.totalPnlPercent)}
            subValueColor={portfolio.totalPnl >= 0 ? 'green' : 'red'}
            icon={TrendingUp}
            iconColor={portfolio.totalPnl >= 0 ? '#16a34a' : '#dc2626'}
          />
          <StatCard
            label="Positions"
            value={String(portfolio.holdings.length)}
            subValue={`${trades.length} total trades`}
            icon={Activity}
            iconColor="#d97706"
          />
        </div>

        {/* Chart + Movers */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
          {/* Chart */}
          <div className="xl:col-span-2 card p-4 lg:p-6">
            <div className="flex items-start justify-between mb-4 gap-2">
              <div className="min-w-0">
                <h2 className="font-semibold text-[#1a1a0e] truncate">{featuredGrain?.name}</h2>
                <div className="flex items-baseline gap-2 flex-wrap mt-0.5">
                  <p className="text-xl lg:text-2xl font-mono font-semibold text-[#1a1a0e]">
                    {formatCurrency(featuredGrain?.price ?? 0)}
                  </p>
                  <span className={`text-sm ${(featuredGrain?.changePercent24h ?? 0) >= 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                    {formatPercent(featuredGrain?.changePercent24h ?? 0)}
                  </span>
                </div>
              </div>
              <button
                onClick={() => navigate(`/markets/${featuredGrain?.id}`)}
                className="flex items-center gap-1 text-sm text-[#9a9a44] hover:text-[#1a1a0e] font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Details <ArrowRight size={14} />
              </button>
            </div>
            {featuredGrain && <PriceChart grainId={featuredGrain.id} color={featuredGrain.color} />}
          </div>

          {/* Top Movers */}
          <div className="card p-4 lg:p-5">
            <h2 className="font-semibold text-[#1a1a0e] mb-3">Market Movers</h2>
            <div className="space-y-1.5">
              {grains.map((grain) => (
                <button
                  key={grain.id}
                  onClick={() => navigate(`/markets/${grain.id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[#f4f4ec] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{grain.emoji}</span>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-[#1a1a0e]">{grain.symbol}</p>
                      <p className="text-xs text-[#9a9a70] hidden sm:block">{grain.unit}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-semibold text-[#1a1a0e]">{formatCurrency(grain.price)}</p>
                    <span className={grain.changePercent24h >= 0 ? 'badge-up' : 'badge-down'}>
                      {formatPercent(grain.changePercent24h)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grain Cards Grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-[#1a1a0e]">All Markets</h2>
            <button
              onClick={() => navigate('/markets')}
              className="text-sm text-[#9a9a44] hover:text-[#1a1a0e] font-medium flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
            {grains.map((grain) => (
              <GrainCard key={grain.id} grain={grain} />
            ))}
          </div>
        </div>

        {/* Recent Trades */}
        <div className="card p-4 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#1a1a0e]">Recent Transactions</h2>
            <button
              onClick={() => navigate('/portfolio')}
              className="text-sm text-[#9a9a44] hover:text-[#1a1a0e] font-medium flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="overflow-x-auto -mx-4 lg:mx-0 px-4 lg:px-0">
            <TransactionTable trades={trades} limit={5} />
          </div>
        </div>
      </div>
      </div>
    </>
  );
};