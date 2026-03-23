import { PortfolioRepository } from '../repositories/PortfolioRepository';
import { getMarketProvider } from './MarketDataService';

export class TradeService {
  private portfolioRepo = new PortfolioRepository();
  private market = getMarketProvider();

  async executeTrade(userId: string, grainId: string, type: 'BUY' | 'SELL', quantity: number) {
    const grain = this.market.getById(grainId);
    if (!grain) throw new Error(`Unknown grain: ${grainId}`);
    if (quantity <= 0) throw new Error('Quantity must be positive');

    if (type === 'BUY') {
      return this.portfolioRepo.executeBuy(
        userId, grainId, grain.symbol, grain.name, quantity, grain.price
      );
    } else {
      return this.portfolioRepo.executeSell(
        userId, grainId, grain.symbol, grain.name, quantity, grain.price
      );
    }
  }

  async getPortfolio(userId: string) {
    const portfolio = await this.portfolioRepo.findOrCreateByUserId(userId);
    const holdings = await this.portfolioRepo.getHoldings(portfolio.id);
    const trades = await this.portfolioRepo.getTrades(userId);

    // Enrich holdings with live prices
    const enrichedHoldings = holdings.map((h) => {
      const grain = this.market.getById(h.grain_id);
      const currentPrice = grain?.price ?? 0;
      const currentValue = parseFloat(h.quantity as any) * currentPrice;
      const costBasis = parseFloat(h.quantity as any) * parseFloat(h.avg_buy_price as any);
      const pnl = currentValue - costBasis;
      const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
      return {
        grainId: h.grain_id,
        grainSymbol: grain?.symbol ?? h.grain_id.toUpperCase(),
        grainName: grain?.name ?? h.grain_id,
        quantity: parseFloat(h.quantity as any),
        avgBuyPrice: parseFloat(h.avg_buy_price as any),
        currentPrice,
        currentValue,
        pnl,
        pnlPercent,
      };
    });

    const holdingsValue = enrichedHoldings.reduce((s, h) => s + h.currentValue, 0);
    const cashBalance = parseFloat(portfolio.cash_balance as any);
    const totalValue = cashBalance + holdingsValue;
    const totalPnl = totalValue - 50000;
    const totalPnlPercent = (totalPnl / 50000) * 100;

    return {
      cashBalance,
      totalValue,
      totalPnl,
      totalPnlPercent,
      holdings: enrichedHoldings,
      trades: trades.map((t) => ({
        id: t.id,
        grainId: t.grain_id,
        grainSymbol: t.grain_symbol,
        grainName: t.grain_name,
        type: t.type,
        quantity: parseFloat(t.quantity as any),
        price: parseFloat(t.price as any),
        total: parseFloat(t.total as any),
        fee: parseFloat(t.fee as any),
        status: t.status,
        timestamp: new Date(t.created_at).getTime(),
      })),
    };
  }
}
