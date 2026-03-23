import { Router } from 'express';
import { getAllMarkets, getMarketById, getPriceHistory } from '../controllers/marketsController';

const router = Router();

router.get('/', getAllMarkets);
router.get('/:id', getMarketById);
router.get('/:id/history', getPriceHistory);

export default router;
