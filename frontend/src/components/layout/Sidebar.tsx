import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, TrendingUp, Briefcase, BarChart2,
  LogOut, Bell, Settings, Wheat, X, Globe2, BellRing,
  ChevronDown, Lightbulb, Sprout, Truck, ShieldCheck, Wallet,
} from 'lucide-react';
import { useAuthStore, usePortfolioStore } from '@/store';
import { WalletPopup } from '@/components/ui/WalletPopup';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard',   path: '/dashboard' },
  { icon: TrendingUp,      label: 'Trade',        path: '/trade' },
  { icon: Briefcase,       label: 'Portfolio',    path: '/portfolio' },
  { icon: BarChart2,       label: 'Markets',      path: '/markets' },
  { icon: Globe2,          label: 'Intelligence', path: '/intelligence' },
  { icon: BellRing,        label: 'Price Alerts', path: '/alerts' },
];

const USE_CASES = [
  { icon: Wheat,       title: 'Global Grain Indices', desc: 'Trade world essentials like rice and wheat through specialized indices.', color: '#d97706', bg: 'rgba(217,119,6,0.08)' },
  { icon: Sprout,      title: 'Harvest Forecasting',  desc: 'AI-driven yield predictions to position before seasonal shifts.',         color: '#16a34a', bg: 'rgba(22,163,74,0.08)' },
  { icon: Truck,       title: 'Supply Chain Intel',   desc: 'Real-time logistics data surfaces transport disruption risk.',             color: '#2563eb', bg: 'rgba(37,99,235,0.08)' },
  { icon: ShieldCheck, title: 'Hedge & Protect',      desc: 'Use index options to hedge against commodity price volatility.',           color: '#7c3aed', bg: 'rgba(124,58,237,0.08)' },
];

interface SidebarProps { onClose?: () => void; }

export const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuthStore();
  const { notifications, alerts, portfolio } = usePortfolioStore();
  const unreadCount  = notifications.filter(n => !n.read).length;
  const activeAlerts = alerts.filter(a => !a.triggered).length;
  const [ideaOpen,   setIdeaOpen]   = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);

  const go = (path: string) => { navigate(path); onClose?.(); };
  const handleLogout = () => { logout(); navigate('/login'); onClose?.(); };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n);

  return (
    <aside className="w-64 h-screen flex flex-col bg-white border-r border-[#e2e2d0] shrink-0 overflow-hidden relative">

      {/* Brand */}
      <div className="flex items-center justify-between px-5 pt-6 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#1a1a0e] rounded-xl flex items-center justify-center shadow-sm">
            <Wheat size={17} className="text-[#d97706]" />
          </div>
          <div>
            <span className="text-[#1a1a0e] font-display font-semibold text-[17px] leading-none">GrainEx</span>
            <p className="text-[9px] text-[#9a9a70] tracking-[0.12em] uppercase mt-0.5">Indices Platform</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#9a9a70] hover:text-[#1a1a0e] hover:bg-[#f4f4ec] transition-all">
            <X size={15} />
          </button>
        )}
      </div>

      {/* Wallet balance strip */}
      <button
        onClick={() => setWalletOpen(v => !v)}
        className={`mx-3 mb-3 px-3 py-2.5 rounded-xl border transition-all duration-150 flex items-center gap-2.5
          ${walletOpen ? 'border-[#1a1a0e] bg-[#1a1a0e]' : 'border-[#e2e2d0] bg-[#f4f4ec] hover:border-[#c8c8a0] hover:bg-white'}`}
      >
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors
          ${walletOpen ? 'bg-[#d97706]/20' : 'bg-white'}`}>
          <Wallet size={14} className={walletOpen ? 'text-[#d97706]' : 'text-[#5a5a40]'} />
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className={`text-[9px] uppercase tracking-wider font-semibold transition-colors ${walletOpen ? 'text-white/50' : 'text-[#9a9a70]'}`}>
            Portfolio Value
          </p>
          <p className={`text-[13px] font-semibold font-mono leading-tight transition-colors ${walletOpen ? 'text-white' : 'text-[#1a1a0e]'}`}>
            {fmt(portfolio.totalValue)}
          </p>
          <p className={`text-[10px] font-mono transition-colors ${walletOpen ? 'text-white/40' : 'text-[#9a9a70]'}`}>
            {fmt(portfolio.cashBalance)} cash
          </p>
        </div>
        <ChevronDown size={13} className={`shrink-0 transition-all duration-200 ${walletOpen ? 'rotate-180 text-white/50' : 'text-[#b0b090]'}`} />
      </button>

      {/* Scrollable nav */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3 flex flex-col gap-1
                      [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full
                      [&::-webkit-scrollbar-thumb]:bg-[#e2e2d0] [&::-webkit-scrollbar-track]:transparent">

        <p className="px-3 pt-1 pb-1 text-[10px] font-semibold tracking-[0.1em] uppercase text-[#b0b090]">
          Navigation
        </p>

        {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
          const active = pathname.startsWith(path);
          return (
            <button key={path} onClick={() => go(path)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl w-full text-left text-sm font-medium transition-all duration-150
                ${active ? 'bg-[#1a1a0e] text-white shadow-sm' : 'text-[#5a5a40] hover:bg-[#f4f4ec] hover:text-[#1a1a0e]'}`}>
              <Icon size={16} className="shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {path === '/alerts' && activeAlerts > 0 && (
                <span className={`text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shrink-0
                  ${active ? 'bg-white text-[#1a1a0e]' : 'bg-[#d97706] text-white'}`}>
                  {activeAlerts}
                </span>
              )}
            </button>
          );
        })}

        {/* Ideation & Use Cases */}
        <div className="mt-3">
          <button onClick={() => setIdeaOpen(v => !v)}
            className="flex items-center gap-2.5 px-3 py-2 w-full rounded-xl text-left
                       text-[#5a5a40] hover:bg-[#f4f4ec] hover:text-[#1a1a0e] transition-all duration-150 group">
            <Lightbulb size={15} className="shrink-0 text-[#d97706]" />
            <span className="flex-1 text-[10px] font-semibold tracking-[0.08em] uppercase text-[#9a9a70] group-hover:text-[#5a5a40]">
              Ideation &amp; Use Cases
            </span>
            <ChevronDown size={13} className={`shrink-0 text-[#b0b090] transition-transform duration-200 ${ideaOpen ? 'rotate-180' : ''}`} />
          </button>

          {ideaOpen && (
            <div className="mt-1 space-y-1 animate-fade-in">
              {USE_CASES.map(({ icon: Icon, title, desc, color, bg }) => (
                <div key={title}
                  className="mx-1 px-3 py-2.5 rounded-xl border border-[#e8e8d4] bg-[#fafaf7]
                             hover:border-[#d4d4a8] hover:bg-white transition-all duration-150 cursor-default">
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: bg }}>
                      <Icon size={12} style={{ color }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-semibold text-[#1a1a0e] leading-tight truncate">{title}</p>
                      <p className="text-[10px] text-[#9a9a70] leading-relaxed mt-0.5 line-clamp-2">{desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[#e2e2d0] px-3 pt-3 pb-4 space-y-0.5 shrink-0">
        <button onClick={() => go('/notifications')}
          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl w-full text-left text-sm font-medium transition-all
            ${pathname === '/notifications' ? 'bg-[#1a1a0e] text-white' : 'text-[#5a5a40] hover:bg-[#f4f4ec] hover:text-[#1a1a0e]'}`}>
          <Bell size={16} />
          <span className="flex-1">Notifications</span>
          {unreadCount > 0 && (
            <span className="bg-[#dc2626] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <button className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl w-full text-left text-sm font-medium text-[#5a5a40] hover:bg-[#f4f4ec] hover:text-[#1a1a0e] transition-all">
          <Settings size={16} /> <span>Settings</span>
        </button>

        <div className="flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl bg-[#f4f4ec]">
          <div className="w-8 h-8 rounded-full bg-[#1a1a0e] flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11.5px] font-semibold text-[#1a1a0e] truncate">{user?.name}</p>
            <p className="text-[10px] text-[#9a9a70] truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="text-[#9a9a70] hover:text-[#dc2626] transition-colors p-1 rounded-lg hover:bg-white">
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {/* Wallet modal */}
      {walletOpen && <WalletPopup onClose={() => setWalletOpen(false)} />}
    </aside>
  );
};