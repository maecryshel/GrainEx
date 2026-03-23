import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import { TradeService } from '../services/TradeService';
import { AuthRequest } from '../middleware/auth';
import * as R from '../utils/response';

const tradeService = new TradeService();

export const tradeValidation = [
  body('grainId').notEmpty().withMessage('grainId required'),
  body('type').isIn(['BUY', 'SELL']).withMessage('type must be BUY or SELL'),
  body('quantity').isFloat({ min: 0.0001 }).withMessage('quantity must be > 0'),
];

export async function executeTrade(req: AuthRequest, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    R.badRequest(res, 'Validation failed', errors.array().map((e) => e.msg));
    return;
  }
  try {
    const { grainId, type, quantity } = req.body;
    const result = await tradeService.executeTrade(req.userId!, grainId, type, parseFloat(quantity));
    R.created(res, result, `${type} order filled`);
  } catch (err: any) {
    if (err.message === 'Insufficient balance' || err.message === 'Insufficient holdings') {
      R.badRequest(res, err.message);
    } else if (err.message?.startsWith('Unknown grain')) {
      R.badRequest(res, err.message);
    } else {
      console.error(err);
      R.serverError(res);
    }
  }
}

export async function getPortfolio(req: AuthRequest, res: Response): Promise<void> {
  try {
    const portfolio = await tradeService.getPortfolio(req.userId!);
    R.ok(res, portfolio);
  } catch (err) {
    console.error(err);
    R.serverError(res);
  }
}
