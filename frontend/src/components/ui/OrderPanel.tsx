import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { GrainIndex, TradeType } from '@/types';
import { usePortfolioStore } from '@/store';
import { formatCurrency, formatNumber } from '@/utils/format';

interface OrderPanelProps {
  grain: GrainIndex;
}

export const OrderPanel: React.FC<OrderPanelProps> = ({ grain }) => {
  const [side, setSide] = useState<TradeType>('BUY');
  const [quantity, setQuantity] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const { portfolio, executeTrade } = usePortfolioStore();

  // Parse quantity — allow any positive number the user types
  const qty = Number(quantity);
  const validQty = !isNaN(qty) && qty > 0;

  const total = validQty ? qty * grain.price : 0;
  const fee = validQty ? parseFloat((total * 0.001).toFixed(2)) : 0;
  const totalWithFee = side === 'BUY' ? total + fee : total - fee;

  const holding = portfolio.holdings.find((h) => h.grainId === grain.id);
  const maxSell = holding?.quantity ?? 0;

  const canAfford = side === 'BUY'
    ? portfolio.cashBalance >= total + fee
    : maxSell >= qty;

  const handleQuickPercent = (pct: number) => {
    if (side === 'BUY') {
      const maxQty = (portfolio.cashBalance * (pct / 100)) / (grain.price * 1.001);
      setQuantity(Math.max(0, maxQty).toFixed(4));
    } else {
      setQuantity((maxSell * (pct / 100)).toFixed(4));
    }
    setFeedback(null);
  };

  const handleSubmit = async () => {
    if (!validQty) return;
    if (!canAfford) {
      setFeedback({
        type: 'error',
        msg: side === 'BUY' ? 'Insufficient cash balance.' : 'Not enough holdings to sell.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    await new Promise((r) => setTimeout(r, 600));

    const success = executeTrade(grain.id, side, qty, grain.price);
    setIsSubmitting(false);

    if (success) {
      setFeedback({
        type: 'success',
        msg: `${side} order filled — ${qty} ${grain.symbol} @ ${formatCurrency(grain.price)}`,
      });
      setQuantity('');
      setTimeout(() => setFeedback(null), 4000);
    } else {
      setFeedback({
        type: 'error',
        msg: side === 'BUY' ? 'Insufficient cash balance.' : 'Not enough holdings to sell.',
      });
    }
  };

  const isDisabled = !validQty || isSubmitting || !canAfford;

  return (
    <div className="card p-4 lg:p-5 space-y-4">
      <h3 className="font-semibold text-[#1a1a0e]">Place Order</h3>

      {/* Buy / Sell Toggle */}
      <div className="grid grid-cols-2 gap-2 bg-[#f4f4ec] rounded-xl p-1">
        {(['BUY', 'SELL'] as TradeType[]).map((s) => (
          <button
            key={s}
            onClick={() => { setSide(s); setQuantity(''); setFeedback(null); }}
            className={`py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
              side === s
                ? s === 'BUY'
                  ? 'bg-[#16a34a] text-white shadow-sm'
                  : 'bg-[#dc2626] text-white shadow-sm'
                : 'text-[#9a9a70] hover:text-[#5a5a40]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Balance Info */}
      <div className="bg-[#f4f4ec] rounded-xl px-4 py-3 flex justify-between text-xs">
        <span className="text-[#9a9a70]">{side === 'BUY' ? 'Available Cash' : 'Your Holdings'}</span>
        <span className="font-semibold font-mono text-[#1a1a0e]">
          {side === 'BUY'
            ? formatCurrency(portfolio.cashBalance)
            : `${formatNumber(maxSell, 4)} ${grain.symbol}`}
        </span>
      </div>

      {/* Quantity Input */}
      <div>
        <label className="text-xs font-medium text-[#9a9a70] uppercase tracking-wider block mb-1.5">
          Quantity ({grain.symbol})
        </label>
        <div className="relative">
          <input
            type="text"
            inputMode="decimal"
            value={quantity}
            onChange={(e) => {
              // Only allow valid numeric input
              const val = e.target.value;
              if (val === '' || /^\d*\.?\d*$/.test(val)) {
                setQuantity(val);
                setFeedback(null);
              }
            }}
            placeholder="0.0000"
            className="input-field font-mono pr-20"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#9a9a70] font-medium pointer-events-none">
            {grain.symbol}
          </span>
        </div>
        {/* Inline affordability warning */}
        {validQty && !canAfford && (
          <p className="text-[11px] text-[#dc2626] mt-1.5 flex items-center gap-1">
            <AlertCircle size={11} />
            {side === 'BUY' ? `Need ${formatCurrency(total + fee - portfolio.cashBalance)} more cash` : 'Not enough holdings'}
          </p>
        )}
      </div>

      {/* Quick % Buttons */}
      <div className="grid grid-cols-4 gap-1.5">
        {[25, 50, 75, 100].map((pct) => (
          <button
            key={pct}
            onClick={() => handleQuickPercent(pct)}
            className="text-xs py-1.5 rounded-lg border border-[#e2e2d0] text-[#5a5a40] hover:border-[#9a9a44] hover:text-[#1a1a0e] transition-all font-medium"
          >
            {pct}%
          </button>
        ))}
      </div>

      {/* Order Summary */}
      <div className="space-y-2 text-sm border-t border-[#f4f4ec] pt-3">
        {[
          { label: 'Price',      value: formatCurrency(grain.price) },
          { label: 'Subtotal',   value: formatCurrency(total) },
          { label: 'Fee (0.1%)', value: formatCurrency(fee) },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between text-[#5a5a40]">
            <span>{label}</span>
            <span className="font-mono">{value}</span>
          </div>
        ))}
        <div className="flex justify-between font-semibold text-[#1a1a0e] pt-1 border-t border-[#f4f4ec]">
          <span>Total</span>
          <span className="font-mono">{formatCurrency(totalWithFee)}</span>
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={isDisabled}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
          side === 'BUY'
            ? 'bg-[#16a34a] text-white hover:bg-[#15803d]'
            : 'bg-[#dc2626] text-white hover:bg-[#b91c1c]'
        }`}
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 size={15} className="animate-spin" /> Processing…
          </span>
        ) : (
          `${side} ${grain.symbol}`
        )}
      </button>

      {/* Feedback */}
      {feedback && (
        <div
          className={`flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs font-medium animate-fade-in ${
            feedback.type === 'success' ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'
          }`}
        >
          {feedback.type === 'success'
            ? <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
            : <AlertCircle size={14} className="shrink-0 mt-0.5" />}
          <span className="break-words">{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};
