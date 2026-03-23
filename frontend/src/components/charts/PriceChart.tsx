import React, { useState, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { TimeFilter, ChartDataPoint } from '@/types';
import { getChartData } from '@/services/marketData';
import { formatCurrency } from '@/utils/format';

interface PriceChartProps {
  grainId: string;
  color?: string;
  showVolume?: boolean;
}

const TIME_FILTERS: TimeFilter[] = ['1D', '7D', '1M', '3M', '1Y'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1a1a0e] text-white rounded-xl px-3 py-2.5 shadow-xl text-sm pointer-events-none">
        <p className="text-[#9a9a70] text-xs mb-1">{label}</p>
        <p className="font-mono font-semibold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export const PriceChart: React.FC<PriceChartProps> = ({
  grainId,
  color = '#9a9a44',
  showVolume = false,
}) => {
  const [filter, setFilter] = useState<TimeFilter>('1D');
  const data: ChartDataPoint[] = useMemo(() => getChartData(grainId, filter), [grainId, filter]);

  const isPositive = data.length > 1 && data[data.length - 1].price >= data[0].price;
  const chartColor = isPositive ? '#16a34a' : '#dc2626';
  const gradId = `grad-${grainId}-${filter}`;

  const prices = data.map((d) => d.price);
  const minPrice = Math.min(...prices) * 0.999;
  const maxPrice = Math.max(...prices) * 1.001;

  // Reduce tick count for small screens via interval
  const tickInterval = data.length > 60 ? Math.floor(data.length / 6) : 'preserveStartEnd';

  return (
    <div className="space-y-3">
      {/* Filter Tabs */}
      <div className="flex items-center gap-1 bg-[#f4f4ec] rounded-xl p-1 w-fit">
        {TIME_FILTERS.map((tf) => (
          <button
            key={tf}
            onClick={() => setFilter(tf)}
            className={`px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              filter === tf ? 'bg-white text-[#1a1a0e] shadow-sm' : 'text-[#9a9a70] hover:text-[#5a5a40]'
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Main Chart */}
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartColor} stopOpacity={0.15} />
              <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0e4" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10, fill: '#9a9a70', fontFamily: 'DM Sans' }}
            tickLine={false}
            axisLine={false}
            interval={tickInterval as any}
          />
          <YAxis
            domain={[minPrice, maxPrice]}
            tick={{ fontSize: 10, fill: '#9a9a70', fontFamily: 'JetBrains Mono' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `₱${Number(v).toFixed(0)}`}
            width={54}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="price"
            stroke={chartColor}
            strokeWidth={2}
            fill={`url(#${gradId})`}
            dot={false}
            activeDot={{ r: 4, fill: chartColor, strokeWidth: 2, stroke: 'white' }}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Volume Chart */}
      {showVolume && (
        <div>
          <p className="text-[10px] font-medium text-[#9a9a70] uppercase tracking-wider mb-1.5">Volume</p>
          <ResponsiveContainer width="100%" height={70}>
            <BarChart data={data} margin={{ top: 0, right: 4, left: 0, bottom: 0 }}>
              <XAxis dataKey="time" hide />
              <YAxis hide />
              <Tooltip
                content={({ active, payload }: any) =>
                  active && payload?.length ? (
                    <div className="bg-[#1a1a0e] text-white rounded-lg px-2 py-1.5 text-xs pointer-events-none">
                      {Number(payload[0].value).toLocaleString()}
                    </div>
                  ) : null
                }
              />
              <Bar dataKey="volume" fill={`${chartColor}40`} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};