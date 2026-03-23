import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
  totalValue?: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({ data, totalValue }) => {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-[#9a9a70] text-sm">
        No holdings yet
      </div>
    );
  }

  // Format the center label cleanly — no Recharts label prop, just a CSS overlay
  const centerLabel =
    totalValue !== undefined
      ? totalValue >= 1_000_000
        ? `₱${(totalValue / 1_000_000).toFixed(2)}M`
        : totalValue >= 1_000
        ? `₱${(totalValue / 1_000).toFixed(1)}K`
        : `₱${totalValue.toFixed(0)}`
      : null;

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={62}
            outerRadius={88}
            paddingAngle={3}
            dataKey="value"
            labelLine={false}
            label={false}
            startAngle={90}
            endAngle={-270}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, name: string) => [`₱${Number(value).toFixed(2)}`, name]}
            contentStyle={{
              background: '#1a1a0e',
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontSize: '13px',
              padding: '8px 12px',
            }}
            itemStyle={{ color: 'white' }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ color: '#5a5a40', fontSize: '12px' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center label — pure CSS overlay, no SVG text collision */}
      {centerLabel && (
        <div
          className="absolute pointer-events-none flex flex-col items-center justify-center"
          style={{ top: 0, left: 0, right: 0, height: 220 }}
        >
          {/* nudge up slightly to sit in the donut hole, above the legend */}
          <div style={{ marginTop: '-28px' }}>
            <p className="text-xl font-semibold text-[#1a1a0e] font-mono text-center leading-tight">
              {centerLabel}
            </p>
            <p className="text-[11px] text-[#9a9a70] text-center mt-0.5">Total Value</p>
          </div>
        </div>
      )}
    </div>
  );
};