import { Request, Response } from 'express';
import { z } from 'zod';
import { calculateImport, saveCalculation } from '../services/calculation.service';
import { getCurrentExchangeRate, getExchangeHistory } from '../services/exchange.service';
import { AuthRequest } from '../middleware/auth.middleware';

const calculationSchema = z.object({
  productName: z.string().min(2, 'Nome do produto obrigatório'),
  productUrl: z.string().url().optional().or(z.literal('')),
  priceUsd: z.number().positive('Preço deve ser positivo'),
  quantity: z.number().int().min(1).default(1),
  freightUsd: z.number().min(0).default(20),
  regime: z.enum(['remessa_conforme', 'standard']).default('standard'),
  brazilPrice: z.number().positive().optional(),
  saveResult: z.boolean().default(true),
});

export async function calculate(req: AuthRequest, res: Response): Promise<void> {
  const parsed = calculationSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  const input = parsed.data;

  const result = await calculateImport({
    productName: input.productName,
    productUrl: input.productUrl || undefined,
    priceUsd: input.priceUsd,
    quantity: input.quantity,
    freightUsd: input.freightUsd,
    regime: input.regime,
    brazilPrice: input.brazilPrice,
  });

  let calculationId: string | undefined;

  if (input.saveResult) {
    calculationId = await saveCalculation(result, req.user?.userId, input.productUrl || undefined);
  }

  res.json({ ...result, calculationId });
}

export async function getExchangeRate(_req: Request, res: Response): Promise<void> {
  const rate = await getCurrentExchangeRate();
  res.json(rate);
}

export async function getExchangeRateHistory(req: Request, res: Response): Promise<void> {
  const days = parseInt(req.query.days as string) || 30;
  const history = await getExchangeHistory(Math.min(days, 90));
  res.json(history);
}
