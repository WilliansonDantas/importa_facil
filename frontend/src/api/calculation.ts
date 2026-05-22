import api from './client';
import { CalculationInput, CalculationResult, ExchangeRate, HistoryItem, ExchangeAlert, ProductLookupResult } from '../types';

export async function calculate(input: CalculationInput): Promise<CalculationResult> {
  const { data } = await api.post<CalculationResult>('/calculate', input);
  return data;
}

export async function getExchangeRate(): Promise<ExchangeRate> {
  const { data } = await api.get<ExchangeRate>('/exchange-rate');
  return data;
}

export async function getExchangeHistory(days = 30) {
  const { data } = await api.get<Array<{ bid: string; timestamp: string }>>(`/exchange-rate/history?days=${days}`);
  return data;
}

export async function getHistory(page = 1, limit = 10) {
  const { data } = await api.get<{ data: HistoryItem[]; pagination: any }>(`/user/history?page=${page}&limit=${limit}`);
  return data;
}

export async function getCalculationById(id: string) {
  const { data } = await api.get(`/user/history/${id}`);
  return data;
}

export async function deleteCalculation(id: string) {
  await api.delete(`/user/history/${id}`);
}

export async function getAlerts(): Promise<ExchangeAlert[]> {
  const { data } = await api.get<ExchangeAlert[]>('/user/alerts');
  return data;
}

export async function createAlert(targetRate: number, direction: 'above' | 'below') {
  const { data } = await api.post('/user/alerts', { targetRate, direction });
  return data;
}

export async function deleteAlert(id: string) {
  await api.delete(`/user/alerts/${id}`);
}

export async function lookupProduct(url: string): Promise<ProductLookupResult> {
  const { data } = await api.get<ProductLookupResult>(
    `/products/lookup?url=${encodeURIComponent(url)}`,
  );
  return data;
}
