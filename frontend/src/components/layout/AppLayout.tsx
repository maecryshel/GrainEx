import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { useLivePrices } from '@/hooks/useMarket';

export const AppLayout: React.FC = () => {
  useLivePrices(4000);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#fafaf7]">
      {/* Desktop sidebar — sticky, never scrolls */}
      <div className="hidden lg:flex lg:shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-50 w-72 h-full">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content — this scrolls, sidebar does not */}
      <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden pb-20 lg:pb-0">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-[#e2e2d0] sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#1a1a0e] rounded-lg flex items-center justify-center text-xs">
              🌾
            </div>
            <span className="font-display font-semibold text-[#1a1a0e] text-base">GrainEx</span>
          </div>
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl border border-[#e2e2d0] text-[#5a5a40] hover:bg-[#f4f4ec] transition-all"
            aria-label="Open menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>

        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <MobileNav />
    </div>
  );
};
