import React, { useState } from 'react';
import { Bell, Plus, Trash2, CheckCircle2, Clock, BellOff } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useMarketStore, usePortfolioStore } from '@/store';
import { AlertCondition } from '@/types';
import { formatCurrency, formatDate } from '@/utils/format';

export const AlertsPage: React.FC = () => {
  const { grains } = useMarketStore();
  const { alerts, addAlert, removeAlert } = usePortfolioStore();
  const [grainId, setGrainId] = useState(grains[0]?.id ?? '');
  const [condition, setCondition] = useState<AlertCondition>('ABOVE');
  const [targetPrice, setTargetPrice] = useState('');
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);

  const selectedGrain = grains.find(g => g.id === grainId);

  const handleAdd = () => {
    const tp = parseFloat(targetPrice);
    if (!tp || tp <= 0 || !grainId) return;
    addAlert(grainId, selectedGrain?.symbol ?? grainId.toUpperCase(), condition, tp, note || undefined);
    setTargetPrice('');
    setNote('');
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const active = alerts.filter(a => !a.triggered);
  const triggered = alerts.filter(a => a.triggered);

  return (
    <div className="animate-fade-in">
      <Header title="Price Alerts" subtitle="Get notified when grain prices hit your targets." />
      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-6">

        {/* Create alert */}
        <div className="card p-5">
          <h2 className="font-semibold text-[#1a1a0e] mb-4">Create Alert</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Grain */}
            <div>
              <label className="text-xs font-medium text-[#9a9a70] uppercase tracking-wider block mb-1.5">Grain</label>
              <select value={grainId} onChange={e => setGrainId(e.target.value)} className="input-field text-sm">
                {grains.map(g => <option key={g.id} value={g.id}>{g.emoji} {g.name} ({g.symbol})</option>)}
              </select>
            </div>
            {/* Condition */}
            <div>
              <label className="text-xs font-medium text-[#9a9a70] uppercase tracking-wider block mb-1.5">Condition</label>
              <select value={condition} onChange={e => setCondition(e.target.value as AlertCondition)} className="input-field text-sm">
                <option value="ABOVE">Price rises above</option>
                <option value="BELOW">Price falls below</option>
              </select>
            </div>
            {/* Target */}
            <div>
              <label className="text-xs font-medium text-[#9a9a70] uppercase tracking-wider block mb-1.5">
                Target Price {selectedGrain ? `(${selectedGrain.unit})` : ''}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9a9a70] text-sm">$</span>
                <input type="number" value={targetPrice} onChange={e => setTargetPrice(e.target.value)} placeholder={selectedGrain ? selectedGrain.price.toFixed(2) : '0.00'} className="input-field pl-7 text-sm font-mono" />
              </div>
              {selectedGrain && (
                <p className="text-[10px] text-[#9a9a70] mt-1">Current: <span className="font-mono font-medium">{formatCurrency(selectedGrain.price)}</span></p>
              )}
            </div>
            {/* Note */}
            <div>
              <label className="text-xs font-medium text-[#9a9a70] uppercase tracking-wider block mb-1.5">Note (optional)</label>
              <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Consider selling" className="input-field text-sm" />
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <button onClick={handleAdd} disabled={!targetPrice || parseFloat(targetPrice) <= 0} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} /> Set Alert
            </button>
            {added && <span className="text-xs text-[#16a34a] flex items-center gap-1 font-medium"><CheckCircle2 size={13} /> Alert created!</span>}
          </div>
        </div>

        {/* Active Alerts */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={16} className="text-[#1a1a0e]" />
            <h2 className="font-semibold text-[#1a1a0e]">Active Alerts ({active.length})</h2>
          </div>
          {active.length === 0 ? (
            <div className="text-center py-10">
              <BellOff size={28} className="text-[#e2e2d0] mx-auto mb-2" />
              <p className="text-sm text-[#9a9a70]">No active alerts.</p>
              <p className="text-xs text-[#9a9a70] mt-1">Set a price target above to get notified.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {active.map((alert) => {
                const grain = grains.find(g => g.id === alert.grainId);
                const isAbove = alert.condition === 'ABOVE';
                const dist = grain ? ((alert.targetPrice - grain.price) / grain.price * 100) : 0;
                return (
                  <div key={alert.id} className="flex items-center gap-3 p-3 lg:p-4 rounded-xl bg-[#fafaf7] border border-[#e2e2d0]">
                    <span className="text-xl shrink-0">{grain?.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[#1a1a0e]">{alert.grainSymbol}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${isAbove ? 'bg-[#dcfce7] text-[#16a34a]' : 'bg-[#fee2e2] text-[#dc2626]'}`}>
                          {isAbove ? '↑ Above' : '↓ Below'} {formatCurrency(alert.targetPrice)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-[#9a9a70]">
                        <span className="flex items-center gap-1"><Clock size={10} /> {formatDate(alert.createdAt)}</span>
                        {grain && <span className="font-mono">Current: {formatCurrency(grain.price)} ({dist >= 0 ? '+' : ''}{dist.toFixed(2)}% away)</span>}
                        {alert.note && <span className="italic truncate max-w-[160px]">"{alert.note}"</span>}
                      </div>
                    </div>
                    <button onClick={() => removeAlert(alert.id)} className="p-2 rounded-lg text-[#9a9a70] hover:text-[#dc2626] hover:bg-[#fee2e2] transition-all shrink-0">
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Triggered Alerts */}
        {triggered.length > 0 && (
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 size={16} className="text-[#16a34a]" />
              <h2 className="font-semibold text-[#1a1a0e]">Triggered ({triggered.length})</h2>
            </div>
            <div className="space-y-2">
              {triggered.map((alert) => {
                const grain = grains.find(g => g.id === alert.grainId);
                return (
                  <div key={alert.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0]">
                    <span className="text-xl shrink-0">{grain?.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[#1a1a0e]">{alert.grainSymbol}</span>
                        <span className="text-xs bg-[#dcfce7] text-[#16a34a] px-2 py-0.5 rounded-full font-semibold">Triggered ✓</span>
                        <span className="text-xs text-[#9a9a70]">{alert.condition} {formatCurrency(alert.targetPrice)}</span>
                      </div>
                      {alert.triggeredAt && <p className="text-xs text-[#9a9a70] mt-0.5">{formatDate(alert.triggeredAt)}</p>}
                    </div>
                    <button onClick={() => removeAlert(alert.id)} className="p-2 rounded-lg text-[#9a9a70] hover:text-[#dc2626] transition-all shrink-0"><Trash2 size={14} /></button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
