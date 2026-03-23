import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Activity, BarChart2, Zap } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { PriceChart } from '@/components/charts/PriceChart';
import { OrderPanel } from '@/components/ui/OrderPanel';
import { StatCard } from '@/components/ui/StatCard';
import { useMarketStore } from '@/store';
import { formatCurrency, formatPercent, formatVolume } from '@/utils/format';

export const MarketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { grains } = useMarketStore();
  const grain = grains.find((g) => g.id === id);

  if (!grain) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-[#9a9a70] mb-4">Market not found.</p>
          <button onClick={() => navigate('/markets')} className="btn-primary">Back to Markets</button>
        </div>
      </div>
    );
  }

  const isUp = grain.changePercent24h >= 0;
  const volatility = ((grain.high24h - grain.low24h) / grain.price) * 100;

  return (
    <div className="animate-fade-in">
      {/* Custom header with back button */}
      <div className="flex items-center gap-3 px-4 lg:px-8 pt-4 lg:pt-6 pb-4 border-b border-[#e2e2d0] bg-white/90 backdrop-blur-sm sticky top-0 lg:top-0 z-20">
        <button
          onClick={() => navigate('/markets')}
          className="p-2 rounded-xl border border-[#e2e2d0] text-[#5a5a40] hover:bg-[#f4f4ec] transition-all shrink-0"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex items-center gap-2 lg:gap-3 flex-1 min-w-0">
          <span className="text-2xl shrink-0">{grain.emoji}</span>
          <div className="min-w-0">
            <h1 className="text-base lg:text-xl font-semibold text-[#1a1a0e] truncate">{grain.name}</h1>
            <p className="text-xs text-[#9a9a70] hidden sm:block">{grain.symbol} · {grain.unit}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-lg lg:text-2xl font-mono font-semibold text-[#1a1a0e]">
            {formatCurrency(grain.price)}
          </span>
          <span className={`text-sm font-semibold hidden sm:block ${isUp ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
            {formatPercent(grain.changePercent24h)}
          </span>
        </div>
      </div>

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 lg:space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <StatCard
            label="24h Change"
            value={`${isUp ? '+' : ''}${formatCurrency(grain.change24h)}`}
            subValue={formatPercent(grain.changePercent24h)}
            subValueColor={isUp ? 'green' : 'red'}
            icon={isUp ? TrendingUp : TrendingDown}
            iconColor={isUp ? '#16a34a' : '#dc2626'}
          />
          <StatCard
            label="24h Volume"
            value={formatVolume(grain.volume)}
            subValue="Trading volume"
            icon={Activity}
            iconColor="#2563eb"
          />
          <StatCard
            label="Market Cap"
            value={`₱${(grain.marketCap / 1e9).toFixed(2)}B`}
            subValue="Total market cap"
            icon={BarChart2}
            iconColor="#9a9a44"
          />
          <StatCard
            label="Volatility"
            value={`${volatility.toFixed(2)}%`}
            subValue="24h price range %"
            icon={Zap}
            iconColor="#d97706"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
          {/* Chart + Info */}
          <div className="xl:col-span-2 space-y-4">
            <div className="card p-4 lg:p-6">
              <h2 className="font-semibold text-[#1a1a0e] mb-4">Price History</h2>
              <PriceChart grainId={grain.id} color={grain.color} showVolume />
            </div>

            <div className="card p-4 lg:p-6">
              <h2 className="font-semibold text-[#1a1a0e] mb-4">Market Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                {[
                  { label: '24h High', value: formatCurrency(grain.high24h) },
                  { label: '24h Low', value: formatCurrency(grain.low24h) },
                  { label: 'Current Price', value: formatCurrency(grain.price) },
                  { label: '24h Change $', value: `${isUp ? '+' : ''}${formatCurrency(grain.change24h)}` },
                  { label: 'Volume', value: formatVolume(grain.volume) },
                  { label: 'Market Cap', value: `₱${(grain.marketCap / 1e9).toFixed(2)}B` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2.5 border-b border-[#f4f4ec]">
                    <span className="text-sm text-[#9a9a70]">{label}</span>
                    <span className="text-sm font-mono font-semibold text-[#1a1a0e]">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-4 lg:p-6">
              <h2 className="font-semibold text-[#1a1a0e] mb-2">About {grain.symbol}</h2>
              <p className="text-sm text-[#5a5a40] leading-relaxed">{grain.description}</p>
            </div>
          </div>

          {/* Order Panel */}
          <div>
            <OrderPanel grain={grain} />
          </div>
        </div>
      </div>
    </div>
  );
};