import prisma from '../config/database';

interface TaxRuleData {
  importTaxPct: number;
  icmsPct: number;
  iofPct: number;
  postalFee: number;
}

/**
 * Retorna as regras tributárias aplicáveis com base no valor total e regime
 */
export async function getTaxRule(
  totalValueUsd: number,
  regime: 'remessa_conforme' | 'standard'
): Promise<TaxRuleData> {
  const rule = await prisma.taxRule.findFirst({
    where: {
      regime,
      active: true,
      minValueUsd: { lte: totalValueUsd },
      OR: [
        { maxValueUsd: null },
        { maxValueUsd: { gte: totalValueUsd } },
      ],
    },
    orderBy: { minValueUsd: 'desc' },
  });

  if (rule) {
    return {
      importTaxPct: Number(rule.importTaxPct),
      icmsPct: Number(rule.icmsPct),
      iofPct: Number(rule.iofPct),
      postalFee: Number(rule.postalFee),
    };
  }

  // Fallback manual caso o banco não tenha regras
  if (regime === 'remessa_conforme') {
    if (totalValueUsd <= 50) {
      return { importTaxPct: 0, icmsPct: 20, iofPct: 0.0038, postalFee: 0 };
    }
    return { importTaxPct: 20, icmsPct: 20, iofPct: 0.0038, postalFee: 15 };
  }

  // standard
  if (totalValueUsd <= 50) {
    return { importTaxPct: 0, icmsPct: 20, iofPct: 0.0038, postalFee: 0 };
  }
  return { importTaxPct: 60, icmsPct: 20, iofPct: 0.0038, postalFee: 15 };
}

/**
 * Estima frete internacional com base no peso estimado (em kg)
 * Tabela simplificada USPS/FedEx para Brasil
 */
export function estimateFreight(weightKg: number = 0.5, expedited: boolean = false): number {
  const base = expedited ? 45 : 20;
  const perKg = expedited ? 15 : 8;
  return Math.max(base, base + (weightKg - 0.5) * perKg);
}
