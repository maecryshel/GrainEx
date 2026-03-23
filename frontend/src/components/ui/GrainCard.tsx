import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { GrainIndex } from '@/types';
import { formatCurrency, formatPercent } from '@/utils/format';
import { usePriceDirection } from '@/hooks/useMarket';

interface GrainCardProps {
  grain: GrainIndex;
  compact?: boolean;
}

export const GrainCard: React.FC<GrainCardProps> = ({ grain, compact = false }) => {
  const navigate = useNavigate();
  const direction = usePriceDirection(grain.price);
  const isUp = grain.changePercent24h >= 0;

  return (
    <div
      className="card-hover cursor-pointer p-4 lg:p-5 animate-fade-in"
      onClick={() => navigate(`/markets/${grain.id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ backgroundColor: `${grain.color}15` }}
          >
            {grain.emoji}
          </div>
          <div>
            <p className="font-semibold text-[#1a1a0e] text-sm leading-tight">{grain.name}</p>
            <p className="text-xs text-[#9a9a70] font-mono">{grain.symbol}</p>
          </div>
        </div>
        <span className={isUp ? 'badge-up' : 'badge-down'}>
          {isUp ? '+' : ''}{grain.changePercent24h.toFixed(2)}%
        </span>
      </div>

      {/* Price */}
      <div className="mb-3">
        <p
          className={`text-xl lg:text-2xl font-semibold font-mono transition-colors duration-300 ${
            direction === 'up' ? 'text-[#16a34a]' : direction === 'down' ? 'text-[#dc2626]' : 'text-[#1a1a0e]'
          }`}
        >
          {formatCurrency(grain.price)}
        </p>
        <div className="flex items-center gap-1.5 mt-0.5">
          {isUp ? (
            <TrendingUp size={12} className="text-[#16a34a]" />
          ) : (
            <TrendingDown size={12} className="text-[#dc2626]" />
          )}
          <span className={`text-xs font-medium ${isUp ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
            {isUp ? '+' : ''}{formatCurrency(grain.change24h)} today
          </span>
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#f4f4ec]">
          <div>
            <p className="text-[10px] font-medium text-[#9a9a70] uppercase tracking-wider">Volume</p>
            <p className="text-xs font-medium text-[#1a1a0e] font-mono mt-0.5">
              {grain.volume >= 1_000_000
                ? `${(grain.volume / 1_000_000).toFixed(2)}M`
                : grain.volume >= 1_000
                ? `${(grain.volume / 1_000).toFixed(1)}K`
                : grain.volume.toString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-[#9a9a70] uppercase tracking-wider">24h Range</p>
            <p className="text-xs font-medium text-[#1a1a0e] font-mono mt-0.5">
              {formatCurrency(grain.low24h, 2)}–{formatCurrency(grain.high24h, 2)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
