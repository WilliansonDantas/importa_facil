export interface ProductLookupResult {
  name: string;
  priceUsd: number;
  currency: string;
  source: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
}

export interface ExchangeRateResponse {
  bid: number;
  ask: number;
  high: number;
  low: number;
  timestamp: string;
}

export interface CalculationInput {
  productName: string;
  productUrl?: string;
  priceUsd: number;
  quantity: number;
  freightUsd: number;
  regime: 'remessa_conforme' | 'standard';
  brazilPrice?: number;
}

export interface CalculationResult {
  productName: string;
  priceUsd: number;
  quantity: number;
  freightUsd: number;
  exchangeRate: number;
  // Em BRL
  productBrl: number;
  freightBrl: number;
  importTax: number;
  icms: number;
  iof: number;
  postalFee: number;
  totalCostBrl: number;
  // Comparativo
  brazilPrice?: number;
  savings?: number;
  savingsPct?: number;
  // Flags
  regime: string;
  taxRegimeLabel: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
