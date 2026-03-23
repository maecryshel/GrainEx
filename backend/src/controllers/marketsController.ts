import { Request, Response } from 'express';
import { getMarketProvider } from '../services/MarketDataService';
import * as R from '../utils/response';

const provider = getMarketProvider();

export function getAllMarkets(_req: Request, res: Response): void {
  R.ok(res, provider.getAll());
}

export function getMarketById(req: Request, res: Response): void {
  const grain = provider.getById(req.params.id);
  if (!grain) { R.notFound(res, 'Grain not found'); return; }
  R.ok(res, grain);
}

export function getPriceHistory(req: Request, res: Response): void {
  const grain = provider.getById(req.params.id);
  if (!grain) { R.notFound(res, 'Grain not found'); return; }

  const pointsMap: Record<string, number> = {
    '1D': 48, '7D': 84, '1M': 90, '3M': 90, '1Y': 120,
  };
  const filter = (req.query.filter as string) ?? '1D';
  const points = pointsMap[filter] ?? 48;

  R.ok(res, provider.getPriceHistory(req.params.id, points));
}
