import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GrainIndex, Portfolio, Trade, User, Notification, TradeType, PriceAlert, AlertCondition } from '@/types';
import { GRAINS, getLivePrice } from '@/services/marketData';

// ─── Market Store ─────────────────────────────────────────────────────────────
interface MarketStore {
  grains: GrainIndex[];
  updatePrices: () => void;
}

export const useMarketStore = create<MarketStore>((set) => ({
  grains: GRAINS,
  updatePrices: () => set((state) => ({ grains: state.grains.map((g) => getLivePrice(g)) })),
}));

// ─── Auth Store ───────────────────────────────────────────────────────────────
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  justLoggedIn: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearJustLoggedIn: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      justLoggedIn: false,
      login: async (email: string, _password: string) => {
        await new Promise((r) => setTimeout(r, 800));
        const user: User = {
          id: 'usr_' + Math.random().toString(36).slice(2),
          email,
          name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          createdAt: Date.now(),
        };
        set({ user, isAuthenticated: true, justLoggedIn: true });
        return true;
      },
      register: async (name: string, email: string, _password: string) => {
        await new Promise((r) => setTimeout(r, 1000));
        const user: User = { id: 'usr_' + Math.random().toString(36).slice(2), email, name, createdAt: Date.now() };
        set({ user, isAuthenticated: true, justLoggedIn: true });
        return true;
      },
      logout: () => set({ user: null, isAuthenticated: false, justLoggedIn: false }),
      clearJustLoggedIn: () => set({ justLoggedIn: false }),
    }),
    { name: 'auth-store' }
  )
);

// ─── Portfolio Store ──────────────────────────────────────────────────────────
interface PortfolioStore {
  portfolio: Portfolio;
  trades: Trade[];
  notifications: Notification[];
  alerts: PriceAlert[];
  executeTrade: (grainId: string, type: TradeType, quantity: number, price: number) => boolean;
  addAlert: (grainId: string, grainSymbol: string, condition: AlertCondition, targetPrice: number, note?: string) => void;
  removeAlert: (id: string) => void;
  checkAlerts: (grains: GrainIndex[]) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  refreshPortfolio: (grains: GrainIndex[]) => void;
  depositFunds: (amount: number) => void;
  withdrawFunds: (amount: number) => boolean;
  resetPortfolio: () => void;
}

export const INITIAL_BALANCE = 50_000;

const FRESH_PORTFOLIO: Portfolio = {
  cashBalance: INITIAL_BALANCE,
  totalValue: INITIAL_BALANCE,
  totalPnl: 0,
  totalPnlPercent: 0,
  holdings: [],
};

/** Safe recalc helper — prevents NaN from propagating */
function recalc(cashBalance: number, holdings: Portfolio['holdings']) {
  const holdingsValue = holdings.reduce((s, h) => s + (isFinite(h.currentValue) ? h.currentValue : 0), 0);
  const totalValue    = (isFinite(cashBalance) ? cashBalance : 0) + holdingsValue;
  const totalPnl      = totalValue - INITIAL_BALANCE;
  const totalPnlPercent = (totalPnl / INITIAL_BALANCE) * 100;
  return { holdingsValue, totalValue, totalPnl, totalPnlPercent };
}

export const usePortfolioStore = create<PortfolioStore>()(
  persist(
    (set, get) => ({
      portfolio: { ...FRESH_PORTFOLIO },
      trades: [],
      notifications: [],
      alerts: [],

      executeTrade: (grainId, type, quantity, price) => {
        const { portfolio } = get();
        const total = quantity * price;
        const fee   = parseFloat((total * 0.001).toFixed(2));
        const grain = GRAINS.find((g) => g.id === grainId);

        if (type === 'BUY') {
          if (portfolio.cashBalance < total + fee) return false;

          const existing = portfolio.holdings.find((h) => h.grainId === grainId);
          let newHoldings;
          if (existing) {
            const totalQty = existing.quantity + quantity;
            const avgPrice = (existing.avgBuyPrice * existing.quantity + price * quantity) / totalQty;
            newHoldings = portfolio.holdings.map((h) =>
              h.grainId === grainId
                ? { ...h, quantity: totalQty, avgBuyPrice: avgPrice, currentValue: totalQty * price, pnl: (price - avgPrice) * totalQty, pnlPercent: ((price - avgPrice) / avgPrice) * 100 }
                : h
            );
          } else {
            newHoldings = [...portfolio.holdings, {
              grainId, quantity, avgBuyPrice: price,
              currentValue: quantity * price, pnl: 0, pnlPercent: 0,
            }];
          }

          const newCash = portfolio.cashBalance - total - fee;
          const { totalValue, totalPnl, totalPnlPercent } = recalc(newCash, newHoldings);

          const trade: Trade = {
            id: 'trd_' + Date.now(), grainId,
            grainSymbol: grain?.symbol ?? grainId.toUpperCase(),
            grainName: grain?.name ?? grainId,
            type: 'BUY', quantity, price, total, fee, status: 'FILLED', timestamp: Date.now(),
          };
          const notif: Notification = {
            id: 'ntf_' + Date.now(), type: 'trade', title: 'Buy Order Filled',
            message: `Bought ${quantity} ${grain?.symbol} @ ₱${price.toFixed(2)} — Total ₱${(total + fee).toFixed(2)} incl. fee`,
            timestamp: Date.now(), read: false,
          };

          set((s) => ({
            portfolio: { ...s.portfolio, cashBalance: newCash, totalValue, totalPnl, totalPnlPercent, holdings: newHoldings },
            trades: [trade, ...s.trades],
            notifications: [notif, ...s.notifications],
          }));

        } else {
          const holding = portfolio.holdings.find((h) => h.grainId === grainId);
          if (!holding || holding.quantity < quantity) return false;

          const newQty = holding.quantity - quantity;
          const pnlOnSale = (price - holding.avgBuyPrice) * quantity;
          const newHoldings = newQty === 0
            ? portfolio.holdings.filter((h) => h.grainId !== grainId)
            : portfolio.holdings.map((h) =>
                h.grainId === grainId
                  ? { ...h, quantity: newQty, currentValue: newQty * price, pnl: (price - h.avgBuyPrice) * newQty, pnlPercent: ((price - h.avgBuyPrice) / h.avgBuyPrice) * 100 }
                  : h
              );

          const newCash = portfolio.cashBalance + total - fee;
          const { totalValue, totalPnl, totalPnlPercent } = recalc(newCash, newHoldings);

          const trade: Trade = {
            id: 'trd_' + Date.now(), grainId,
            grainSymbol: grain?.symbol ?? grainId.toUpperCase(),
            grainName: grain?.name ?? grainId,
            type: 'SELL', quantity, price, total, fee, status: 'FILLED', timestamp: Date.now(),
          };
          const notif: Notification = {
            id: 'ntf_' + Date.now(), type: 'trade', title: 'Sell Order Filled',
            message: `Sold ${quantity} ${grain?.symbol} @ ₱${price.toFixed(2)} — P&L ${pnlOnSale >= 0 ? '+' : ''}₱${pnlOnSale.toFixed(2)}`,
            timestamp: Date.now(), read: false,
          };

          set((s) => ({
            portfolio: { ...s.portfolio, cashBalance: newCash, totalValue, totalPnl, totalPnlPercent, holdings: newHoldings },
            trades: [trade, ...s.trades],
            notifications: [notif, ...s.notifications],
          }));
        }
        return true;
      },

      addAlert: (grainId, grainSymbol, condition, targetPrice, note) => {
        const alert: PriceAlert = {
          id: 'alr_' + Date.now(), grainId, grainSymbol, condition,
          targetPrice, triggered: false, createdAt: Date.now(), note,
        };
        set((s) => ({ alerts: [alert, ...s.alerts] }));
      },

      removeAlert: (id) => set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) })),

      checkAlerts: (grains) => {
        const { alerts } = get();
        const triggered: string[] = [];
        const newNotifs: Notification[] = [];
        alerts.forEach((alert) => {
          if (alert.triggered) return;
          const grain = grains.find((g) => g.id === alert.grainId);
          if (!grain) return;
          const hit =
            (alert.condition === 'ABOVE' && grain.price >= alert.targetPrice) ||
            (alert.condition === 'BELOW' && grain.price <= alert.targetPrice);
          if (hit) {
            triggered.push(alert.id);
            newNotifs.push({
              id: 'ntf_' + Date.now() + alert.id, type: 'alert',
              title: `Price Alert: ${alert.grainSymbol}`,
              message: `${alert.grainSymbol} has ${alert.condition === 'ABOVE' ? 'risen above' : 'fallen below'} ₱${alert.targetPrice.toFixed(2)} — now at ₱${grain.price.toFixed(2)}${alert.note ? `. Note: ${alert.note}` : ''}`,
              timestamp: Date.now(), read: false,
            });
          }
        });
        if (triggered.length > 0) {
          set((s) => ({
            alerts: s.alerts.map((a) => triggered.includes(a.id) ? { ...a, triggered: true, triggeredAt: Date.now() } : a),
            notifications: [...newNotifs, ...s.notifications],
          }));
        }
      },

      refreshPortfolio: (grains) => {
        set((state) => {
          // Guard: if cashBalance is corrupt (NaN/undefined), restore from INITIAL_BALANCE minus all buys
          const safeCash = isFinite(state.portfolio.cashBalance) ? state.portfolio.cashBalance : INITIAL_BALANCE;

          const updatedHoldings = state.portfolio.holdings.map((h) => {
            const grain = grains.find((g) => g.id === h.grainId);
            if (!grain) return h;
            const currentValue = h.quantity * grain.price;
            const costBasis    = h.avgBuyPrice * h.quantity;
            const pnl          = currentValue - costBasis;
            const pnlPercent   = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
            return { ...h, currentValue, pnl, pnlPercent };
          });

          const { totalValue, totalPnl, totalPnlPercent } = recalc(safeCash, updatedHoldings);

          return {
            portfolio: {
              ...state.portfolio,
              cashBalance: safeCash,
              holdings: updatedHoldings,
              totalValue,
              totalPnl,
              totalPnlPercent,
            },
          };
        });
      },

      depositFunds: (amount) => {
        if (!isFinite(amount) || amount <= 0) return;
        set((s) => {
          const newCash = s.portfolio.cashBalance + amount;
          const { totalValue, totalPnl, totalPnlPercent } = recalc(newCash, s.portfolio.holdings);
          const notif: Notification = {
            id: 'ntf_' + Date.now(), type: 'system', title: 'Deposit Successful',
            message: `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })} added to your cash balance.`,
            timestamp: Date.now(), read: false,
          };
          return {
            portfolio: { ...s.portfolio, cashBalance: newCash, totalValue, totalPnl, totalPnlPercent },
            notifications: [notif, ...s.notifications],
          };
        });
      },

      withdrawFunds: (amount) => {
        if (!isFinite(amount) || amount <= 0) return false;
        const { portfolio } = get();
        if (portfolio.cashBalance < amount) return false;
        set((s) => {
          const newCash = s.portfolio.cashBalance - amount;
          const { totalValue, totalPnl, totalPnlPercent } = recalc(newCash, s.portfolio.holdings);
          const notif: Notification = {
            id: 'ntf_' + Date.now(), type: 'system', title: 'Withdrawal Initiated',
            message: `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })} withdrawn from your cash balance.`,
            timestamp: Date.now(), read: false,
          };
          return {
            portfolio: { ...s.portfolio, cashBalance: newCash, totalValue, totalPnl, totalPnlPercent },
            notifications: [notif, ...s.notifications],
          };
        });
        return true;
      },

      resetPortfolio: () => set({
        portfolio: { ...FRESH_PORTFOLIO },
        trades: [],
        notifications: [],
        alerts: [],
      }),

      markNotificationRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => n.id === id ? { ...n, read: true } : n) })),
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'portfolio-store',
      version: 4,
      migrate: (_state: unknown, version: number) => {
        // Wipe any store older than version 3 — start clean with $50k
        if (version < 4) {
          return {
            portfolio: { ...FRESH_PORTFOLIO },
            trades: [],
            notifications: [],
            alerts: [],
          };
        }
        return _state;
      },
    }
  )
);