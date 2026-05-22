import axios from 'axios';
import prisma from '../config/database';

const AWESOME_API_URL = 'https://economia.awesomeapi.com.br/json/last/USD-BRL';

let cachedRate: { bid: number; ask: number; high: number; low: number; fetchedAt: Date } | null = null;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos

export async function getCurrentExchangeRate(): Promise<{
  bid: number;
  ask: number;
  high: number;
  low: number;
}> {
  // Verificar cache em memória
  if (cachedRate && Date.now() - cachedRate.fetchedAt.getTime() < CACHE_TTL_MS) {
    return cachedRate;
  }

  try {
    const response = await axios.get(AWESOME_API_URL, { timeout: 5000 });
    const data = response.data['USDBRL'];

    const rate = {
      bid: parseFloat(data.bid),
      ask: parseFloat(data.ask),
      high: parseFloat(data.high),
      low: parseFloat(data.low),
      fetchedAt: new Date(),
    };

    cachedRate = rate;

    // Persistir no banco para histórico
    await prisma.exchangeRate.create({
      data: {
        bid: rate.bid,
        ask: rate.ask,
        high: rate.high,
        low: rate.low,
      },
    });

    return rate;
  } catch (error) {
    console.error('[ExchangeService] Falha ao buscar câmbio da API externa:', error);

    // Tentar recuperar última taxa do banco
    const lastRate = await prisma.exchangeRate.findFirst({
      orderBy: { timestamp: 'desc' },
    });

    if (lastRate) {
      console.warn('[ExchangeService] Usando última taxa do banco de dados.');
      return {
        bid: Number(lastRate.bid),
        ask: Number(lastRate.ask),
        high: Number(lastRate.high),
        low: Number(lastRate.low),
      };
    }

    // Fallback para taxa aproximada
    console.warn('[ExchangeService] Usando taxa de fallback (5.20).');
    return { bid: 5.20, ask: 5.22, high: 5.25, low: 5.18 };
  }
}

export async function getExchangeHistory(days: number = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  return prisma.exchangeRate.findMany({
    where: { timestamp: { gte: since } },
    orderBy: { timestamp: 'asc' },
    select: { bid: true, timestamp: true },
  });
}
