import { Router } from 'express';
import {
  getHistory,
  getCalculationById,
  deleteCalculation,
  createAlert,
  getAlerts,
  deleteAlert,
} from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Todas as rotas de usuário requerem autenticação
router.use(authenticate);

// Histórico de simulações
router.get('/history', getHistory);
router.get('/history/:id', getCalculationById);
router.delete('/history/:id', deleteCalculation);

// Alertas de câmbio
router.post('/alerts', createAlert);
router.get('/alerts', getAlerts);
router.delete('/alerts/:id', deleteAlert);

export default router;
