import { query, queryOne, withTransaction } from '../utils/db';
import { PortfolioModel, HoldingModel, TradeModel } from '../models/types';
import { PoolClient } from 'pg';

const INITIAL_BALANCE = 50000.00;
const TRADE_FEE_RATE = 0.001; // 0.1%

export class PortfolioRepository {
  async findOrCreateByUserId(userId: string): Promise<PortfolioModel> {
    let portfolio = await queryOne<PortfolioModel>(
      'SELECT * FROM portfolios WHERE user_id = $1',
      [userId]
    );
    if (!portfolio) {
      const rows = await query<PortfolioModel>(
        'INSERT INTO portfolios (user_id, cash_balance) VALUES ($1, $2) RETURNING *',
        [userId, INITIAL_BALANCE]
      );
      portfolio = rows[0];
    }
    return portfolio;
  }

  async getHoldings(portfolioId: string): Promise<HoldingModel[]> {
    return query<HoldingModel>(
      'SELECT * FROM holdings WHERE portfolio_id = $1 AND quantity > 0',
      [portfolioId]
    );
  }

  async getTrades(userId: string, limit = 50): Promise<TradeModel[]> {
    return query<TradeModel>(
      'SELECT * FROM trades WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [userId, limit]
    );
  }

  async executeBuy(
    userId: string,
    grainId: string,
    grainSymbol: string,
    grainName: string,
    quantity: number,
    price: number
  ): Promise<{ trade: TradeModel; portfolio: PortfolioModel }> {
    return withTransaction(async (client: PoolClient) => {
      const total = quantity * price;
      const fee = parseFloat((total * TRADE_FEE_RATE).toFixed(4));
      const totalCost = total + fee;

      // Lock and check portfolio
      const { rows: portfolioRows } = await client.query(
        'SELECT * FROM portfolios WHERE user_id = $1 FOR UPDATE',
        [userId]
      );
      const portfolio: PortfolioModel = portfolioRows[0];
      if (!portfolio || parseFloat(portfolio.cash_balance as any) < totalCost) {
        throw new Error('Insufficient balance');
      }

      // Deduct cash
      const { rows: updatedPortfolio } = await client.query(
        'UPDATE portfolios SET cash_balance = cash_balance - $1, updated_at = NOW() WHERE user_id = $2 RETURNING *',
        [totalCost, userId]
      );

      // Upsert holding
      await client.query(
        `INSERT INTO holdings (portfolio_id, grain_id, quantity, avg_buy_price)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (portfolio_id, grain_id)
         DO UPDATE SET
           avg_buy_price = (holdings.avg_buy_price * holdings.quantity + $4 * $3) / (holdings.quantity + $3),
           quantity = holdings.quantity + $3,
           updated_at = NOW()`,
        [portfolio.id, grainId, quantity, price]
      );

      // Record trade
      const { rows: tradeRows } = await client.query(
        `INSERT INTO trades (user_id, grain_id, grain_symbol, grain_name, type, quantity, price, total, fee, status)
         VALUES ($1, $2, $3, $4, 'BUY', $5, $6, $7, $8, 'FILLED') RETURNING *`,
        [userId, grainId, grainSymbol, grainName, quantity, price, total, fee]
      );

      return { trade: tradeRows[0], portfolio: updatedPortfolio[0] };
    });
  }

  async executeSell(
    userId: string,
    grainId: string,
    grainSymbol: string,
    grainName: string,
    quantity: number,
    price: number
  ): Promise<{ trade: TradeModel; portfolio: PortfolioModel }> {
    return withTransaction(async (client: PoolClient) => {
      const total = quantity * price;
      const fee = parseFloat((total * TRADE_FEE_RATE).toFixed(4));
      const proceeds = total - fee;

      // Get portfolio with lock
      const { rows: portfolioRows } = await client.query(
        'SELECT * FROM portfolios WHERE user_id = $1 FOR UPDATE',
        [userId]
      );
      const portfolio: PortfolioModel = portfolioRows[0];

      // Check holding
      const { rows: holdingRows } = await client.query(
        'SELECT * FROM holdings WHERE portfolio_id = $1 AND grain_id = $2 FOR UPDATE',
        [portfolio.id, grainId]
      );
      const holding: HoldingModel = holdingRows[0];
      if (!holding || parseFloat(holding.quantity as any) < quantity) {
        throw new Error('Insufficient holdings');
      }

      // Update holding
      const newQty = parseFloat(holding.quantity as any) - quantity;
      await client.query(
        'UPDATE holdings SET quantity = $1, updated_at = NOW() WHERE id = $2',
        [newQty, holding.id]
      );

      // Credit cash
      const { rows: updatedPortfolio } = await client.query(
        'UPDATE portfolios SET cash_balance = cash_balance + $1, updated_at = NOW() WHERE user_id = $2 RETURNING *',
        [proceeds, userId]
      );

      // Record trade
      const { rows: tradeRows } = await client.query(
        `INSERT INTO trades (user_id, grain_id, grain_symbol, grain_name, type, quantity, price, total, fee, status)
         VALUES ($1, $2, $3, $4, 'SELL', $5, $6, $7, $8, 'FILLED') RETURNING *`,
        [userId, grainId, grainSymbol, grainName, quantity, price, total, fee]
      );

      return { trade: tradeRows[0], portfolio: updatedPortfolio[0] };
    });
  }
}
