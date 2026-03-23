import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, TrendingUp, TrendingDown } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useMarketStore } from '@/store';
import { formatCurrency, formatPercent, formatVolume } from '@/utils/format';
import { MiniChart } from '@/components/charts/MiniChart';
import { getChartData } from '@/services/marketData';

type SortKey = 'name' | 'price' | 'change' | 'volume';

export const MarketsPage: React.FC = () => {
  const { grains } = useMarketStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('change');

  const filtered = grains
    .filter((g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.symbol.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'price') return b.price - a.price;
      if (sortBy === 'change') return b.changePercent24h - a.changePercent24h;
      if (sortBy === 'volume') return b.volume - a.volume;
      return a.name.localeCompare(b.name);
    });

  const SortBtn = ({ field, label }: { field: SortKey; label: string }) => (
    <button
      onClick={() => setSortBy(field)}
      className={`text-xs font-medium px-2.5 py-1.5 rounded-lg transition-all ${
        sortBy === field ? 'bg-[#1a1a0e] text-white' : 'text-[#9a9a70] hover:text-[#5a5a40] hover:bg-[#f4f4ec]'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="animate-fade-in">
      <Header title="Markets" subtitle="All global grain indices in one place." />

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 lg:space-y-6">
        {/* Summary Cards - horizontal scroll on mobile */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {grains.map((grain) => (
            <button
              key={grain.id}
              onClick={() => navigate(`/markets/${grain.id}`)}
              className="card-hover p-3 lg:p-4 text-left"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base lg:text-lg">{grain.emoji}</span>
                <span className="text-xs font-semibold text-[#9a9a70] font-mono">{grain.symbol}</span>
                <span className={`ml-auto text-xs font-semibold ${grain.changePercent24h >= 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                  {formatPercent(grain.changePercent24h)}
                </span>
              </div>
              <p className="text-base lg:text-lg font-mono font-semibold text-[#1a1a0e]">{formatCurrency(grain.price)}</p>
              <div className="mt-2">
                <MiniChart
                  data={getChartData(grain.id, '1D').map((d) => ({ value: d.price }))}
                  color={grain.changePercent24h >= 0 ? '#16a34a' : '#dc2626'}
                  height={36}
                />
              </div>
            </button>
          ))}
        </div>

        {/* Markets Table */}
        <div className="card p-4 lg:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
            <div className="relative flex-1 max-w-xs">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9a9a70]" />
              <input
                type="text"
                placeholder="Search markets…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-xs text-[#9a9a70] mr-1">Sort:</span>
              <SortBtn field="change" label="Change" />
              <SortBtn field="price" label="Price" />
              <SortBtn field="volume" label="Volume" />
              <SortBtn field="name" label="Name" />
            </div>
          </div>

          {/* Mobile card list */}
          <div className="space-y-2 sm:hidden">
            {filtered.map((grain, idx) => {
              const isUp = grain.changePercent24h >= 0;
              return (
                <button
                  key={grain.id}
                  onClick={() => navigate(`/markets/${grain.id}`)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-[#f4f4ec] transition-all text-left"
                >
                  <span className="text-sm text-[#9a9a70] w-4 shrink-0">{idx + 1}</span>
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                    style={{ backgroundColor: `${grain.color}15` }}
                  >
                    {grain.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#1a1a0e]">{grain.symbol}</p>
                    <p className="text-xs text-[#9a9a70] truncate">{grain.name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold text-sm text-[#1a1a0e]">{formatCurrency(grain.price)}</p>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      {isUp ? <TrendingUp size={11} className="text-[#16a34a]" /> : <TrendingDown size={11} className="text-[#dc2626]" />}
                      <span className={`text-xs font-semibold ${isUp ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                        {formatPercent(grain.changePercent24h)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#f4f4ec]">
                  {['#', 'Asset', 'Price', '24h Change', 'Volume', 'Mkt Cap', '7D Trend', ''].map((h, i) => (
                    <th key={i} className="text-left pb-3 px-2 lg:px-3 text-xs font-medium text-[#9a9a70] uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4f4ec]">
                {filtered.map((grain, idx) => {
                  const trendData = getChartData(grain.id, '7D').map((d) => ({ value: d.price }));
                  const isUp = grain.changePercent24h >= 0;
                  return (
                    <tr
                      key={grain.id}
                      className="hover:bg-[#fafaf7] cursor-pointer transition-colors group"
                      onClick={() => navigate(`/markets/${grain.id}`)}
                    >
                      <td className="py-3 px-2 lg:px-3 text-sm text-[#9a9a70]">{idx + 1}</td>
                      <td className="py-3 px-2 lg:px-3">
                        <div className="flex items-center gap-2 lg:gap-3">
                          <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-xl flex items-center justify-center text-base lg:text-lg" style={{ backgroundColor: `${grain.color}15` }}>
                            {grain.emoji}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-[#1a1a0e]">{grain.symbol}</p>
                            <p className="text-xs text-[#9a9a70] hidden lg:block">{grain.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 lg:px-3 font-mono font-semibold text-sm text-[#1a1a0e] whitespace-nowrap">{formatCurrency(grain.price)}</td>
                      <td className="py-3 px-2 lg:px-3">
                        <div className="flex items-center gap-1">
                          {isUp ? <TrendingUp size={13} className="text-[#16a34a]" /> : <TrendingDown size={13} className="text-[#dc2626]" />}
                          <span className={`text-sm font-semibold ${isUp ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>{formatPercent(grain.changePercent24h)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 lg:px-3 text-sm font-mono text-[#5a5a40] whitespace-nowrap">{formatVolume(grain.volume)}</td>
                      <td className="py-3 px-2 lg:px-3 text-sm font-mono text-[#5a5a40] whitespace-nowrap">${(grain.marketCap / 1e9).toFixed(1)}B</td>
                      <td className="py-3 px-2 lg:px-3 w-24">
                        <MiniChart data={trendData} color={isUp ? '#16a34a' : '#dc2626'} height={36} />
                      </td>
                      <td className="py-3 px-2 lg:px-3">
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate('/trade'); }}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#1a1a0e] text-white hover:bg-[#2a2a1e] transition-all opacity-0 group-hover:opacity-100"
                        >
                          Trade
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
