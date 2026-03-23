import React from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/utils/format';

interface MiniChartProps {
  data: { value: number }[];
  color?: string;
  height?: number;
}

export const MiniChart: React.FC<MiniChartProps> = ({ data, color = '#16a34a', height = 48 }) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`mini-grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Tooltip
          content={({ active, payload }: any) =>
            active && payload?.length ? (
              <div className="bg-[#1a1a0e] text-white rounded-lg px-2 py-1 text-xs font-mono">
                {formatCurrency(payload[0].value)}
              </div>
            ) : null
          }
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#mini-grad-${color.replace('#', '')})`}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
