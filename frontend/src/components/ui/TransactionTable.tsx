import React from 'react';
import { ArrowUpRight, ArrowDownLeft, CheckCircle2 } from 'lucide-react';
import { Trade } from '@/types';
import { formatCurrency, formatDate } from '@/utils/format';

interface TransactionTableProps {
  trades: Trade[];
  limit?: number;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({ trades, limit }) => {
  const displayed = limit ? trades.slice(0, limit) : trades;

  if (displayed.length === 0) {
    return (
      <div className="text-center py-10 text-[#9a9a70]">
        <p className="text-sm">No transactions yet.</p>
        <p className="text-xs mt-1">Your trades will appear here.</p>
      </div>
    );
  }

  return (
    <div className="min-w-[560px]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#f4f4ec]">
            {['Asset', 'Type', 'Qty', 'Price', 'Total', 'Date', 'Status'].map((h) => (
              <th key={h} className="text-left pb-3 px-2 text-xs font-medium text-[#9a9a70] uppercase tracking-wider whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f4f4ec]">
          {displayed.map((trade) => (
            <tr key={trade.id} className="hover:bg-[#fafaf7] transition-colors">
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${trade.type === 'BUY' ? 'bg-[#dcfce7]' : 'bg-[#fee2e2]'}`}>
                    {trade.type === 'BUY'
                      ? <ArrowDownLeft size={12} className="text-[#16a34a]" />
                      : <ArrowUpRight size={12} className="text-[#dc2626]" />}
                  </div>
                  <span className="font-semibold text-[#1a1a0e] text-xs">{trade.grainSymbol}</span>
                </div>
              </td>
              <td className="py-3 px-2">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${trade.type === 'BUY' ? 'bg-[#dcfce7] text-[#16a34a]' : 'bg-[#fee2e2] text-[#dc2626]'}`}>
                  {trade.type}
                </span>
              </td>
              <td className="py-3 px-2 font-mono text-[#1a1a0e] text-xs whitespace-nowrap">{trade.quantity.toFixed(4)}</td>
              <td className="py-3 px-2 font-mono text-[#1a1a0e] text-xs whitespace-nowrap">{formatCurrency(trade.price)}</td>
              <td className="py-3 px-2 font-mono font-semibold text-[#1a1a0e] text-xs whitespace-nowrap">{formatCurrency(trade.total)}</td>
              <td className="py-3 px-2 text-[#9a9a70] text-xs whitespace-nowrap">{formatDate(trade.timestamp)}</td>
              <td className="py-3 px-2">
                <div className="flex items-center gap-1 text-[#16a34a]">
                  <CheckCircle2 size={12} />
                  <span className="text-xs">{trade.status}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
