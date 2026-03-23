import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  subValueColor?: 'green' | 'red' | 'neutral';
  icon?: LucideIcon;
  iconColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subValue,
  subValueColor = 'neutral',
  icon: Icon,
  iconColor = '#9a9a44',
}) => {
  const subColors = {
    green: 'text-[#16a34a]',
    red: 'text-[#dc2626]',
    neutral: 'text-[#9a9a70]',
  };

  return (
    <div className="card p-4 lg:p-5">
      <div className="flex items-start justify-between mb-2 lg:mb-3">
        <p className="text-[10px] lg:text-xs font-medium text-[#9a9a70] uppercase tracking-wider leading-tight">{label}</p>
        {Icon && (
          <div
            className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${iconColor}15` }}
          >
            <Icon size={13} style={{ color: iconColor }} />
          </div>
        )}
      </div>
      <p className="text-lg lg:text-2xl font-semibold text-[#1a1a0e] font-mono leading-tight truncate">{value}</p>
      {subValue && (
        <p className={`text-xs font-medium mt-1 truncate ${subColors[subValueColor]}`}>{subValue}</p>
      )}
    </div>
  );
};
