export interface ProductLookupResult {
  name: string;
  priceUsd: number;
  currency: string;
  source: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface CalculationInput {
  productName: string;
  productUrl?: string;
  priceUsd: number;
  quantity: number;
  freightUsd: number;
  regime: 'remessa_conforme' | 'standard';
  brazilPrice?: number;
  saveResult?: boolean;
}

export interface CalculationResult {
  calculationId?: string;
  productName: string;
  priceUsd: number;
  quantity: number;
  freightUsd: number;
  exchangeRate: number;
  productBrl: number;
  freightBrl: number;
  importTax: number;
  icms: number;
  iof: number;
  postalFee: number;
  totalCostBrl: number;
  brazilPrice?: number;
  savings?: number;
  savingsPct?: number;
  regime: string;
  taxRegimeLabel: string;
}

export interface HistoryItem {
  id: string;
  productName: string;
  priceUsd: string;
  quantity: number;
  totalCostBrl: string;
  exchangeRate: string;
  savings?: string;
  savingsPct?: string;
  taxRegime: string;
  createdAt: string;
}

export interface ExchangeRate {
  bid: number;
  ask: number;
  high: number;
  low: number;
}

export interface ExchangeAlert {
  id: string;
  targetRate: string;
  direction: 'above' | 'below';
  active: boolean;
  triggeredAt?: string;
  createdAt: string;
}
