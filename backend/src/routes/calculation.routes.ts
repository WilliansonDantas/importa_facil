import { Router } from 'express';
import { calculate, getExchangeRate, getExchangeRateHistory } from '../controllers/calculation.controller';
import { lookupProduct } from '../controllers/product.controller';
import { optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Cálculo de importação (autenticação opcional — salva no histórico se autenticado)
router.post('/calculate', optionalAuth, calculate);

// Câmbio atual
router.get('/exchange-rate', getExchangeRate);

// Histórico de câmbio
router.get('/exchange-rate/history', getExchangeRateHistory);

// Busca de produto por URL (scraping)
router.get('/products/lookup', lookupProduct);

export default router;
