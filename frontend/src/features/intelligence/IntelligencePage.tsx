import React, { useState } from 'react';
import { CloudRain, TrendingDown, Globe2, Newspaper, AlertTriangle, CheckCircle, Info, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useMarketStore } from '@/store';
import { getWeatherRisks, getSupplyDemand, getMarketNews, getTradeFlows } from '@/services/marketData';
import { GrainIndex, MarketNewsItem, WeatherRiskEvent } from '@/types';
import { formatDate } from '@/utils/format';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const SEVERITY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  NORMAL:   { bg: 'bg-[#f0fdf4]', text: 'text-[#16a34a]', border: 'border-[#bbf7d0]' },
  WATCH:    { bg: 'bg-[#fffbeb]', text: 'text-[#d97706]', border: 'border-[#fde68a]' },
  WARNING:  { bg: 'bg-[#fff7ed]', text: 'text-[#ea580c]', border: 'border-[#fed7aa]' },
  CRITICAL: { bg: 'bg-[#fef2f2]', text: 'text-[#dc2626]', border: 'border-[#fecaca]' },
};
const EVENT_LABELS: Record<string, string> = { DROUGHT: '☀️ Drought', FLOOD: '🌊 Flood', FROST: '❄️ Frost', HEATWAVE: '🔥 Heatwave', PEST: '🐛 Pest', NORMAL: '✅ Normal' };

export const IntelligencePage: React.FC = () => {
  const { grains } = useMarketStore();
  const [activeTab, setActiveTab] = useState<'weather' | 'supply' | 'trade' | 'news'>('weather');
  const [selectedGrain, setSelectedGrain] = useState<string>('all');

  const weatherRisks = getWeatherRisks(selectedGrain === 'all' ? undefined : selectedGrain);
  const news = getMarketNews(selectedGrain === 'all' ? undefined : selectedGrain);
  const displayGrainId = selectedGrain !== 'all' ? selectedGrain : 'wheat';
  const supplyData = getSupplyDemand(displayGrainId);
  const tradeFlows = getTradeFlows(displayGrainId);
  const displayGrain = grains.find(g => g.id === displayGrainId);

  const criticalCount = getWeatherRisks().filter(w => w.severity === 'CRITICAL' || w.severity === 'WARNING').length;

  const tabs = [
    { id: 'weather' as const, label: 'Weather Risk', icon: <CloudRain size={14} />, badge: criticalCount },
    { id: 'supply' as const, label: 'Supply & Demand', icon: <TrendingDown size={14} /> },
    { id: 'trade' as const, label: 'Trade Flows', icon: <Globe2 size={14} /> },
    { id: 'news' as const, label: 'Market News', icon: <Newspaper size={14} /> },
  ];

  return (
    <div className="animate-fade-in">
      <Header title="Market Intelligence" subtitle="Real-world supply, weather, and trade flow data for informed trading." />
      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-5">

        {criticalCount > 0 && (
          <div className="flex items-center gap-3 bg-[#fef2f2] border border-[#fecaca] rounded-xl px-4 py-3">
            <AlertTriangle size={15} className="text-[#dc2626] shrink-0" />
            <p className="text-sm text-[#dc2626] font-medium">{criticalCount} active weather event{criticalCount > 1 ? 's' : ''} may impact grain production — review before trading.</p>
          </div>
        )}

        {/* Grain filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button onClick={() => setSelectedGrain('all')} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shrink-0 ${selectedGrain === 'all' ? 'bg-[#1a1a0e] text-white border-[#1a1a0e]' : 'bg-white text-[#5a5a40] border-[#e2e2d0] hover:border-[#9a9a44]'}`}>All</button>
          {grains.map((g) => (
            <button key={g.id} onClick={() => setSelectedGrain(g.id)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shrink-0 ${selectedGrain === g.id ? 'bg-[#1a1a0e] text-white border-[#1a1a0e]' : 'bg-white text-[#5a5a40] border-[#e2e2d0] hover:border-[#9a9a44]'}`}>
              <span>{g.emoji}</span>{g.symbol}
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-[#f4f4ec] rounded-xl p-1 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${activeTab === tab.id ? 'bg-white text-[#1a1a0e] shadow-sm' : 'text-[#9a9a70] hover:text-[#5a5a40]'}`}>
              {tab.icon} {tab.label}
              {'badge' in tab && (tab as any).badge > 0 && <span className="ml-1 bg-[#dc2626] text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{tab.badge}</span>}
            </button>
          ))}
        </div>

        {/* WEATHER */}
        {activeTab === 'weather' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {weatherRisks.map((risk) => {
              const s = SEVERITY_STYLES[risk.severity];
              const grain = grains.find(g => g.id === risk.grainId);
              return (
                <div key={risk.id} className={`rounded-2xl border p-4 lg:p-5 ${s.bg} ${s.border}`}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{grain?.emoji}</span>
                      <div>
                        <p className="font-semibold text-[#1a1a0e] text-sm">{risk.region}</p>
                        <p className="text-xs text-[#5a5a40]">{risk.country} · {grain?.symbol}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${s.text} ${s.border}`}>{risk.severity}</span>
                      <span className="text-xs text-[#9a9a70]">{EVENT_LABELS[risk.eventType]}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#1a1a0e] leading-relaxed mb-3">{risk.description}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div><p className="text-[#9a9a70]">Yield Impact</p><p className={`font-bold font-mono mt-0.5 ${risk.impactPercent < 0 ? 'text-[#dc2626]' : risk.impactPercent > 0 ? 'text-[#16a34a]' : 'text-[#5a5a40]'}`}>{risk.impactPercent > 0 ? '+' : ''}{risk.impactPercent}%</p></div>
                    <div><p className="text-[#9a9a70]">Area</p><p className="font-semibold text-[#1a1a0e] mt-0.5">{(risk.affectedAreaHa / 1_000_000).toFixed(1)}M ha</p></div>
                    <div><p className="text-[#9a9a70]">Since</p><p className="font-semibold text-[#1a1a0e] mt-0.5">{risk.startDate}</p></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SUPPLY */}
        {activeTab === 'supply' && (
          <div className="space-y-5">
            <div className="card p-5">
              <h3 className="font-semibold text-[#1a1a0e] mb-1">Production vs Consumption — {displayGrain?.name}</h3>
              <p className="text-xs text-[#9a9a70] mb-4">Stock-to-use ratio below 25% signals food security risk (FAO threshold). Data: USDA WASDE / FAO AMIS.</p>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={supplyData} margin={{ top: 0, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0e4" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#9a9a70' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9a9a70' }} tickLine={false} axisLine={false} width={44} />
                  <Tooltip contentStyle={{ background: '#1a1a0e', border: 'none', borderRadius: '12px', color: 'white', fontSize: '12px' }} itemStyle={{ color: 'white' }} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#5a5a40', fontSize: '11px' }}>{v}</span>} />
                  <Bar dataKey="productionMT" name="Production" fill="#16a34a" radius={[3,3,0,0]} />
                  <Bar dataKey="consumptionMT" name="Consumption" fill="#d97706" radius={[3,3,0,0]} />
                  <Bar dataKey="stocksMT" name="End Stocks" fill="#2563eb" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {supplyData.slice(-1).map((d) => (
              <div key={d.year} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Production 2024', value: `${d.productionMT}M MT`, sub: 'Global harvest estimate', color: '#16a34a' },
                  { label: 'Consumption 2024', value: `${d.consumptionMT}M MT`, sub: 'Food, feed & industrial', color: '#d97706' },
                  { label: 'End Stocks', value: `${d.stocksMT}M MT`, sub: 'Carryover reserves', color: '#2563eb' },
                  { label: 'Stock/Use Ratio', value: `${d.stockToUseRatio}%`, sub: d.stockToUseRatio < 25 ? '⚠️ Below FAO threshold' : '✅ Within safe range', color: d.stockToUseRatio < 25 ? '#dc2626' : '#16a34a' },
                ].map(({ label, value, sub, color }) => (
                  <div key={label} className="card p-4">
                    <p className="text-[10px] font-medium text-[#9a9a70] uppercase tracking-wider">{label}</p>
                    <p className="text-lg lg:text-xl font-mono font-semibold mt-1" style={{ color }}>{value}</p>
                    <p className="text-[10px] text-[#9a9a70] mt-0.5">{sub}</p>
                  </div>
                ))}
              </div>
            ))}
            {/* FAO Food Security Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {grains.filter(g => g.faoFoodSecurityFlag).map((g) => (
                <div key={g.id} className="card p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{g.emoji}</span>
                    <div>
                      <p className="font-semibold text-sm text-[#1a1a0e]">{g.name}</p>
                      <span className="text-[10px] bg-[#fffbeb] text-[#d97706] border border-[#fde68a] rounded-full px-2 py-0.5 font-semibold">FAO Food Security</span>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    {[
                      ['People reliant', g.peopleReliant],
                      ['Production', `${g.globalProductionMT}M MT`],
                      ['Top producers', g.topProducers.slice(0,2).join(', ')],
                    ].map(([l, v]) => (
                      <div key={l} className="flex justify-between"><span className="text-[#9a9a70]">{l}</span><span className="font-semibold text-[#1a1a0e]">{v}</span></div>
                    ))}
                    <div className="flex justify-between">
                      <span className="text-[#9a9a70]">Supply risk</span>
                      <span className={`font-bold ${g.supplyRiskLevel === 'HIGH' ? 'text-[#dc2626]' : g.supplyRiskLevel === 'MEDIUM' ? 'text-[#d97706]' : 'text-[#16a34a]'}`}>{g.supplyRiskLevel}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRADE FLOWS */}
        {activeTab === 'trade' && (
          <div className="card p-5">
            <h3 className="font-semibold text-[#1a1a0e] mb-1">Global Trade Flows — {displayGrain?.symbol}</h3>
            <p className="text-xs text-[#9a9a70] mb-5">Annual export/import volumes (million MT). Source: USDA FAS, FAO AMIS.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { role: 'EXPORTER' as const, label: 'Top Exporters', color: '#16a34a', icon: <ArrowUpRight size={13} className="text-[#16a34a]" /> },
                { role: 'IMPORTER' as const, label: 'Top Importers', color: '#dc2626', icon: <ArrowDownRight size={13} className="text-[#dc2626]" /> },
              ].map(({ role, label, color, icon }) => (
                <div key={role}>
                  <p className="text-xs font-semibold text-[#9a9a70] uppercase tracking-wider mb-4 flex items-center gap-1.5">{icon} {label}</p>
                  <div className="space-y-3">
                    {tradeFlows.filter(t => t.role === role).map((t) => (
                      <div key={t.country}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="flex items-center gap-1.5 font-medium text-[#1a1a0e]">{t.flag} {t.country}</span>
                          <span className="font-mono text-xs text-[#1a1a0e]">{t.volumeMT}M MT <span className="text-[#9a9a70]">({t.sharePercent}%)</span></span>
                        </div>
                        <div className="h-2 bg-[#f4f4ec] rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(t.sharePercent * 2.5, 100)}%`, backgroundColor: color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NEWS */}
        {activeTab === 'news' && (
          <div className="space-y-3">
            {news.map((item) => {
              const ss = item.sentiment === 'BULLISH' ? { bg: 'bg-[#f0fdf4]', text: 'text-[#16a34a]', label: '↑ Bullish' }
                : item.sentiment === 'BEARISH' ? { bg: 'bg-[#fef2f2]', text: 'text-[#dc2626]', label: '↓ Bearish' }
                : { bg: 'bg-[#f4f4ec]', text: 'text-[#9a9a70]', label: '→ Neutral' };
              return (
                <div key={item.id} className="card p-4 lg:p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {item.grainIds.map(id => { const g = grains.find(g=>g.id===id); return g ? <span key={id}>{g.emoji}</span> : null; })}
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${ss.bg} ${ss.text}`}>{ss.label}</span>
                    <span className="text-xs text-[#9a9a70]">{item.region}</span>
                  </div>
                  <h3 className="font-semibold text-[#1a1a0e] text-sm leading-snug mb-1.5">{item.headline}</h3>
                  <p className="text-xs text-[#5a5a40] leading-relaxed">{item.summary}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-[#9a9a70]">
                    <span className="font-medium text-[#1a1a0e]">{item.source}</span>
                    <span>·</span>
                    <span>{formatDate(item.timestamp)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
