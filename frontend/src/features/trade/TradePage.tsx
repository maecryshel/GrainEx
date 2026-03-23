import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { PriceChart } from '@/components/charts/PriceChart';
import { OrderPanel } from '@/components/ui/OrderPanel';
import { useMarketStore } from '@/store';
import { GrainIndex } from '@/types';
import { formatCurrency, formatPercent } from '@/utils/format';

export const TradePage: React.FC = () => {
  const { grains } = useMarketStore();
  const [selected, setSelected] = useState<GrainIndex>(grains[0]);

  return (
    <div className="animate-fade-in">
      <Header title="Trade Simulator" subtitle="Paper trading — practice without real money." />

      <div className="px-4 lg:px-8 py-4 lg:py-6">
        {/* Mobile: grain selector as horizontal scroll */}
        <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden scrollbar-none mb-4">
          {grains.map((grain) => (
            <button
              key={grain.id}
              onClick={() => setSelected(grain)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border whitespace-nowrap text-sm font-medium transition-all shrink-0 ${
                selected.id === grain.id
                  ? 'border-[#1a1a0e] bg-[#1a1a0e] text-white'
                  : 'border-[#e2e2d0] bg-white text-[#5a5a40] hover:border-[#9a9a44]'
              }`}
            >
              <span>{grain.emoji}</span>
              <span>{grain.symbol}</span>
              <span className={grain.changePercent24h >= 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'}>
                {formatPercent(grain.changePercent24h)}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
          {/* Desktop: Left grain list */}
          <div className="hidden lg:block lg:col-span-1 space-y-2">
            <p className="text-xs font-medium text-[#9a9a70] uppercase tracking-wider px-1 mb-3">Select Asset</p>
            {grains.map((grain) => (
              <button
                key={grain.id}
                onClick={() => setSelected(grain)}
                className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 text-left ${
                  selected.id === grain.id
                    ? 'border-[#1a1a0e] bg-[#1a1a0e] text-white'
                    : 'border-[#e2e2d0] bg-white hover:border-[#9a9a44] hover:bg-[#fafaf7]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{grain.emoji}</span>
                  <div>
                    <p className={`font-semibold text-sm ${selected.id === grain.id ? 'text-white' : 'text-[#1a1a0e]'}`}>
                      {grain.symbol}
                    </p>
                    <p className={`text-xs ${selected.id === grain.id ? 'text-white/60' : 'text-[#9a9a70]'}`}>
                      {grain.unit}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-mono font-semibold ${selected.id === grain.id ? 'text-white' : 'text-[#1a1a0e]'}`}>
                    {formatCurrency(grain.price)}
                  </p>
                  <span className={grain.changePercent24h >= 0 ? 'badge-up' : 'badge-down'}>
                    {formatPercent(grain.changePercent24h)}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Center: Chart */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-4 lg:p-6">
              <div className="flex items-start justify-between mb-4 gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{selected.emoji}</span>
                    <h2 className="font-display font-semibold text-lg lg:text-xl text-[#1a1a0e] truncate">{selected.name}</h2>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-2xl lg:text-3xl font-mono font-semibold text-[#1a1a0e]">
                      {formatCurrency(selected.price)}
                    </span>
                    <span className={selected.changePercent24h >= 0 ? 'badge-up' : 'badge-down'}>
                      {formatPercent(selected.changePercent24h)}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-medium text-[#9a9a70] uppercase tracking-wider">Volume</p>
                  <p className="text-sm font-mono font-medium text-[#1a1a0e] mt-0.5">
                    {selected.volume.toLocaleString()}
                  </p>
                </div>
              </div>
              <PriceChart grainId={selected.id} color={selected.color} showVolume />
            </div>

            {/* Market Stats */}
            <div className="grid grid-cols-3 gap-2 lg:gap-3">
              {[
                { label: '24h High', value: formatCurrency(selected.high24h) },
                { label: '24h Low', value: formatCurrency(selected.low24h) },
                { label: 'Mkt Cap', value: `₱${(selected.marketCap / 1e9).toFixed(1)}B` },
              ].map(({ label, value }) => (
                <div key={label} className="card p-3 lg:p-4 text-center">
                  <p className="text-[10px] lg:text-xs font-medium text-[#9a9a70] uppercase tracking-wider">{label}</p>
                  <p className="text-sm font-mono font-semibold text-[#1a1a0e] mt-1">{value}</p>
                </div>
              ))}
            </div>

            <div className="card p-4 lg:p-5">
              <h3 className="font-semibold text-[#1a1a0e] mb-2 text-sm">About {selected.symbol}</h3>
              <p className="text-sm text-[#5a5a40] leading-relaxed">{selected.description}</p>
            </div>
          </div>

          {/* Right: Order Panel */}
          <div className="lg:col-span-1">
            <OrderPanel grain={selected} />
          </div>
        </div>
      </div>
    </div>
  );
};