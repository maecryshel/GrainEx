import React, { useState, useEffect, useRef } from 'react';
import {
  Wallet, TrendingUp, TrendingDown, ArrowDownLeft, ArrowUpRight,
  Plus, Minus, X, ChevronRight, Clock, CheckCircle2,
} from 'lucide-react';
import { usePortfolioStore } from '@/store';
import { INITIAL_BALANCE } from '@/store';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }).format(n);

const QUICK_AMOUNTS = [500, 1000, 5000, 10000];

type Tab = 'overview' | 'deposit' | 'withdraw';

interface WalletPopupProps {
  onClose: () => void;
}

export const WalletPopup: React.FC<WalletPopupProps> = ({ onClose }) => {
  const { portfolio, trades, resetPortfolio, depositFunds, withdrawFunds } = usePortfolioStore();
  const [tab, setTab]       = useState<Tab>('overview');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [withdrawError, setWithdrawError] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const recentTrades  = trades.slice(0, 5);
  const invested      = portfolio.totalValue - portfolio.cashBalance;
  const investedPct   = portfolio.totalValue > 0 ? (invested / portfolio.totalValue) * 100 : 0;
  const cashPct       = 100 - investedPct;

  const handleAction = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;

    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);

    if (tab === 'deposit') {
      depositFunds(val);
      setSuccess(`${fmt(val)} deposited successfully`);
    } else {
      const ok = withdrawFunds(val);
      if (!ok) {
        setSuccess('');
        setLoading(false);
        // show inline error
        setWithdrawError(`Insufficient cash. Available: ${fmt(portfolio.cashBalance)}`);
        return;
      }
      setSuccess(`${fmt(val)} withdrawal successful`);
    }
    setTimeout(() => { setSuccess(''); setTab('overview'); setAmount(''); }, 2500);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    // Full-screen overlay
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-0 lg:items-center lg:justify-start"
      style={{ backgroundColor: 'rgba(26,26,14,0.45)', backdropFilter: 'blur(4px)' }}
      onClick={handleOverlayClick}
    >
      {/* Modal panel */}
      <div
        ref={modalRef}
        className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-up lg:ml-72"
        style={{ boxShadow: '0 20px 60px rgba(26,26,14,0.25)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* ── Dark header ── */}
        <div className="bg-[#1a1a0e] px-5 pt-5 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#d97706]/20 flex items-center justify-center">
                <Wallet size={15} className="text-[#d97706]" />
              </div>
              <div>
                <p className="text-white font-display font-semibold text-base leading-none">Wallet</p>
                <p className="text-white/40 text-[10px] mt-0.5">Paper trading account</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/40 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
            >
              <X size={15} />
            </button>
          </div>

          {/* Balance */}
          <div className="mb-4">
            <p className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Portfolio Value</p>
            <p className="text-white font-display text-3xl font-semibold leading-none">{fmt(portfolio.totalValue)}</p>
            <div className="flex items-center gap-1.5 mt-2">
              {portfolio.totalPnl >= 0
                ? <TrendingUp size={12} className="text-emerald-400" />
                : <TrendingDown size={12} className="text-red-400" />}
              <span className={`text-[12px] font-medium ${portfolio.totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {portfolio.totalPnl >= 0 ? '+' : ''}{fmt(portfolio.totalPnl)} ({portfolio.totalPnlPercent.toFixed(2)}%) all time
              </span>
            </div>
          </div>

          {/* Cash / Invested pills */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-white/8 rounded-xl px-3 py-2.5">
              <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1">Cash</p>
              <p className="text-white font-semibold text-sm font-mono">{fmt(portfolio.cashBalance)}</p>
              <p className="text-white/30 text-[10px] mt-0.5">{cashPct.toFixed(1)}%</p>
            </div>
            <div className="bg-white/8 rounded-xl px-3 py-2.5">
              <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1">Invested</p>
              <p className="text-white font-semibold text-sm font-mono">{fmt(invested)}</p>
              <p className="text-white/30 text-[10px] mt-0.5">{investedPct.toFixed(1)}%</p>
            </div>
          </div>

          {/* Allocation bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full flex">
                <div className="bg-[#d97706] h-full transition-all duration-700 rounded-l-full"
                  style={{ width: `${cashPct}%` }} />
                <div className="bg-emerald-500 h-full transition-all duration-700 rounded-r-full"
                  style={{ width: `${investedPct}%` }} />
              </div>
            </div>
            <span className="text-white/30 text-[9px] shrink-0">
              <span className="text-[#d97706]">●</span> Cash&nbsp;
              <span className="text-emerald-400">●</span> Invested
            </span>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex border-b border-[#e8e8d4] bg-white">
          {(['overview', 'deposit', 'withdraw'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setAmount(''); setSuccess(''); setWithdrawError(''); }}
              className={`flex-1 py-3 text-[11px] font-semibold capitalize transition-all duration-150
                ${tab === t
                  ? 'text-[#1a1a0e] border-b-2 border-[#1a1a0e] -mb-px bg-white'
                  : 'text-[#9a9a70] hover:text-[#5a5a40] hover:bg-[#fafaf7]'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Tab content ── */}
        <div className="p-4 max-h-[50vh] overflow-y-auto
          [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-[#e2e2d0]">

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-3">
              {/* Recent activity */}
              <div>
                <p className="text-[10px] font-semibold text-[#9a9a70] uppercase tracking-wider mb-2">
                  Recent Activity
                </p>
                {recentTrades.length === 0 ? (
                  <p className="text-[12px] text-[#b0b090] text-center py-6">No trades yet</p>
                ) : (
                  <div className="space-y-1">
                    {recentTrades.map(t => (
                      <div key={t.id} className="flex items-center gap-2.5 py-2 px-2.5 rounded-xl hover:bg-[#f4f4ec] transition-colors">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0
                          ${t.type === 'BUY' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                          {t.type === 'BUY'
                            ? <ArrowDownLeft size={12} className="text-emerald-600" />
                            : <ArrowUpRight size={12} className="text-red-500" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-semibold text-[#1a1a0e] truncate">
                            {t.type} {t.grainSymbol}
                          </p>
                          <p className="text-[10px] text-[#9a9a70]">
                            {t.quantity.toFixed(4)} units · {new Date(t.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`text-[12px] font-semibold shrink-0
                          ${t.type === 'BUY' ? 'text-red-500' : 'text-emerald-600'}`}>
                          {t.type === 'BUY' ? '-' : '+'}{fmt(t.total)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick actions */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => setTab('deposit')}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#1a1a0e] text-white text-[12px] font-semibold hover:bg-[#2a2a1e] transition-all active:scale-95"
                >
                  <Plus size={13} /> Deposit
                </button>
                <button
                  onClick={() => setTab('withdraw')}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#e2e2d0] text-[#5a5a40] text-[12px] font-semibold hover:bg-[#f4f4ec] transition-all active:scale-95"
                >
                  <Minus size={13} /> Withdraw
                </button>
              </div>

              {/* Reset */}
              <button
                onClick={() => { if (window.confirm('Reset portfolio to $50,000 fresh balance?')) { resetPortfolio(); onClose(); } }}
                className="w-full py-2 text-[11px] text-[#9a9a70] hover:text-[#dc2626] border border-[#e8e8d4] hover:border-[#dc2626] rounded-xl transition-all"
              >
                Reset to $50,000 starting balance
              </button>
            </div>
          )}

          {/* DEPOSIT / WITHDRAW */}
          {(tab === 'deposit' || tab === 'withdraw') && (
            <div className="space-y-3">
              {success ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3 animate-fade-in">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center">
                    <CheckCircle2 size={24} className="text-emerald-500" />
                  </div>
                  <p className="text-[13px] font-semibold text-[#1a1a0e] text-center">{success}</p>
                  <p className="text-[11px] text-[#9a9a70] text-center">
                    {tab === 'deposit' ? 'Your balance has been updated.' : 'Processing within 1–3 business days.'}
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-[10px] font-semibold text-[#9a9a70] uppercase tracking-wider">
                      Amount (PHP)
                    </label>
                    <div className="relative mt-1.5">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a9a70] font-semibold text-sm">$</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={amount}
                        onChange={e => {
                          const val = e.target.value;
                          if (val === '' || /^\d*\.?\d*$/.test(val)) { setAmount(val); setWithdrawError(''); }
                        }}
                        placeholder="0.00"
                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-[#e2e2d0] bg-[#f4f4ec] text-[#1a1a0e] text-sm font-semibold font-mono focus:outline-none focus:border-[#1a1a0e] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  {/* Quick amounts */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {QUICK_AMOUNTS.map(q => (
                      <button
                        key={q}
                        onClick={() => setAmount(String(q))}
                        className={`py-2 rounded-lg text-[11px] font-semibold transition-all
                          ${amount === String(q)
                            ? 'bg-[#1a1a0e] text-white'
                            : 'bg-[#f4f4ec] text-[#5a5a40] hover:bg-[#e8e8d4]'}`}
                      >
                        ${q >= 1000 ? `${q / 1000}k` : q}
                      </button>
                    ))}
                  </div>

                  {tab === 'withdraw' && (
                    <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#f4f4ec]">
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} className="text-[#9a9a70]" />
                        <span className="text-[11px] text-[#9a9a70]">Available to withdraw</span>
                      </div>
                      <span className="text-[12px] font-semibold text-[#1a1a0e] font-mono">
                        {fmt(portfolio.cashBalance)}
                      </span>
                    </div>
                  )}

                  <button
                    onClick={handleAction}
                    disabled={!amount || parseFloat(amount) <= 0 || loading}
                    className="w-full py-3 rounded-xl bg-[#1a1a0e] text-white text-[13px] font-semibold
                               hover:bg-[#2a2a1e] transition-all active:scale-95
                               disabled:opacity-40 disabled:cursor-not-allowed
                               flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                    ) : (
                      <>
                        {tab === 'deposit' ? <Plus size={14} /> : <Minus size={14} />}
                        {tab === 'deposit' ? 'Deposit Funds' : 'Withdraw Funds'}
                        <ChevronRight size={14} />
                      </>
                    )}
                  </button>

                  {withdrawError && (
                    <p className="text-[11px] text-[#dc2626] text-center font-medium">{withdrawError}</p>
                  )}

                  <p className="text-[10px] text-[#b0b090] text-center">
                    {tab === 'deposit'
                      ? 'Funds reflect instantly in your cash balance.'
                      : 'Withdrawals process within 1–3 business days.'}
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};