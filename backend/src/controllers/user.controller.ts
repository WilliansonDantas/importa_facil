import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getHistory(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.user!.userId;
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
  const skip = (page - 1) * limit;

  const [calculations, total] = await Promise.all([
    prisma.importCalculation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        productName: true,
        priceUsd: true,
        quantity: true,
        totalCostBrl: true,
        exchangeRate: true,
        savings: true,
        savingsPct: true,
        taxRegime: true,
        createdAt: true,
      },
    }),
    prisma.importCalculation.count({ where: { userId } }),
  ]);

  res.json({
    data: calculations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

export async function getCalculationById(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const userId = req.user!.userId;

  const calculation = await prisma.importCalculation.findFirst({
    where: { id, userId },
  });

  if (!calculation) {
    res.status(404).json({ error: 'Cálculo não encontrado.' });
    return;
  }

  res.json(calculation);
}

export async function deleteCalculation(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const userId = req.user!.userId;

  const existing = await prisma.importCalculation.findFirst({ where: { id, userId } });
  if (!existing) {
    res.status(404).json({ error: 'Cálculo não encontrado.' });
    return;
  }

  await prisma.importCalculation.delete({ where: { id } });
  res.status(204).send();
}

export async function createAlert(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.user!.userId;
  const { targetRate, direction } = req.body;

  if (!targetRate || !direction || !['above', 'below'].includes(direction)) {
    res.status(400).json({ error: 'targetRate e direction (above|below) são obrigatórios.' });
    return;
  }

  const alert = await prisma.exchangeAlert.create({
    data: { userId, targetRate, direction },
  });

  res.status(201).json(alert);
}

export async function getAlerts(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.user!.userId;

  const alerts = await prisma.exchangeAlert.findMany({
    where: { userId, active: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json(alerts);
}

export async function deleteAlert(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const userId = req.user!.userId;

  const existing = await prisma.exchangeAlert.findFirst({ where: { id, userId } });
  if (!existing) {
    res.status(404).json({ error: 'Alerta não encontrado.' });
    return;
  }

  await prisma.exchangeAlert.delete({ where: { id } });
  res.status(204).send();
}
