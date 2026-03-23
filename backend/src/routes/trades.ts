import { Router } from 'express';
import { executeTrade, getPortfolio, tradeValidation } from '../controllers/tradesController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.post('/', tradeValidation, executeTrade);
router.get('/portfolio', getPortfolio);

export default router;
