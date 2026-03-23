import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useMarketStore } from '@/store';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { updatePrices } = useMarketStore();

  return (
    <header className="flex items-center justify-between py-4 lg:py-6 px-4 lg:px-8 border-b border-[#e2e2d0] bg-white/90 backdrop-blur-sm sticky top-0 lg:top-0 z-20">
      <div className="min-w-0 flex-1">
        <h1 className="text-lg lg:text-xl font-semibold text-[#1a1a0e] truncate">{title}</h1>
        {subtitle && <p className="text-xs lg:text-sm text-[#9a9a70] mt-0.5 hidden sm:block">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 ml-3">
        <button
          onClick={updatePrices}
          className="p-2 rounded-xl border border-[#e2e2d0] text-[#5a5a40] hover:bg-[#f4f4ec] transition-all"
          title="Refresh prices"
        >
          <RefreshCw size={15} />
        </button>
      </div>
    </header>
  );
};
