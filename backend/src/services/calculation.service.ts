import prisma from '../config/database';
import { getCurrentExchangeRate } from './exchange.service';
import { getTaxRule } from './tax.service';
import { CalculationInput, CalculationResult } from '../types';

/**
 * Calcula o custo total de importação de um produto dos EUA para o Brasil.
 *
 * Regras tributárias aplicadas (Receita Federal BR):
 * - Remessa Conforme (empresas cadastradas):
 *     ≤ USD 50: isento de II, 20% ICMS
 *     USD 50.01–3000: 20% II + 20% ICMS
 * - Regime padrão (geral):
 *     ≤ USD 50: isento de II, 20% ICMS
 *     USD 50.01–3000: 60% II + 20% ICMS
 * - IOF: 0,38% sobre o valor convertido em BRL
 * - Taxa de despacho postal (Correios): R$ 15 quando aplicável
 */
export async function calculateImport(input: CalculationInput): Promise<CalculationResult> {
  const { priceUsd, quantity, freightUsd, regime, brazilPrice, productName } = input;

  // 1. Câmbio atual
  const exchangeData = await getCurrentExchangeRate();
  const rate = exchangeData.ask; // usar taxa de venda (ask)

  // 2. Valor total em USD (produto × quantidade + frete)
  const productTotalUsd = priceUsd * quantity;
  const totalUsd = productTotalUsd + freightUsd;

  // 3. Buscar regras tributárias
  const taxRule = await getTaxRule(totalUsd, regime);

  // 4. Conversão para BRL
  const productBrl = productTotalUsd * rate;
  const freightBrl = freightUsd * rate;
  const baseBrl = productBrl + freightBrl;

  // 5. Imposto de Importação (II)
  const importTax = productBrl * (taxRule.importTaxPct / 100);

  // 6. ICMS (calculado por dentro: ICMS = alíquota × (base + II + frete) / (1 - alíquota))
  // Base de cálculo ICMS = (produto BRL + II + frete BRL) / (1 - 0.20)
  const icmsBase = (productBrl + importTax + freightBrl) / (1 - taxRule.icmsPct / 100);
  const icms = icmsBase * (taxRule.icmsPct / 100);

  // 7. IOF (sobre o valor em BRL da operação de câmbio)
  const iof = baseBrl * taxRule.iofPct;

  // 8. Taxa de despacho postal
  const postalFee = taxRule.postalFee;

  // 9. Custo total
  const totalCostBrl = productBrl + freightBrl + importTax + icms + iof + postalFee;

  // 10. Comparativo com mercado brasileiro
  let savings: number | undefined;
  let savingsPct: number | undefined;

  if (brazilPrice) {
    savings = brazilPrice - totalCostBrl;
    savingsPct = (savings / brazilPrice) * 100;
  }

  const taxRegimeLabel =
    regime === 'remessa_conforme' ? 'Remessa Conforme' : 'Regime Padrão (60% II)';

  return {
    productName,
    priceUsd,
    quantity,
    freightUsd,
    exchangeRate: rate,
    productBrl: round2(productBrl),
    freightBrl: round2(freightBrl),
    importTax: round2(importTax),
    icms: round2(icms),
    iof: round2(iof),
    postalFee: round2(postalFee),
    totalCostBrl: round2(totalCostBrl),
    brazilPrice,
    savings: savings !== undefined ? round2(savings) : undefined,
    savingsPct: savingsPct !== undefined ? round2(savingsPct) : undefined,
    regime,
    taxRegimeLabel,
  };
}

/**
 * Persiste o resultado no banco e retorna o ID
 */
export async function saveCalculation(
  result: CalculationResult,
  userId: string | undefined,
  productUrl?: string
): Promise<string> {
  // Upsert do produto
  const product = await prisma.product.upsert({
    where: { id: productUrl || result.productName },
    create: {
      id: productUrl || result.productName,
      name: result.productName,
      priceUsd: result.priceUsd,
      url: productUrl,
      source: productUrl ? 'url' : 'manual',
    },
    update: {
      priceUsd: result.priceUsd,
    },
  });

  const calculation = await prisma.importCalculation.create({
    data: {
      userId: userId || null,
      productId: product.id,
      productName: result.productName,
      priceUsd: result.priceUsd,
      quantity: result.quantity,
      freightUsd: result.freightUsd,
      exchangeRate: result.exchangeRate,
      importTax: result.importTax,
      icms: result.icms,
      iof: result.iof,
      postalFee: result.postalFee,
      totalCostBrl: result.totalCostBrl,
      brazilPrice: result.brazilPrice ?? null,
      savings: result.savings ?? null,
      savingsPct: result.savingsPct ?? null,
      taxRegime: result.regime,
    },
  });

  return calculation.id;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
