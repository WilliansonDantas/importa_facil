import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding tax rules...');

  // Remover regras existentes
  await prisma.taxRule.deleteMany();

  // Regras Remessa Conforme (empresas cadastradas no programa)
  await prisma.taxRule.createMany({
    data: [
      {
        name: 'Remessa Conforme - Até USD 50',
        regime: 'remessa_conforme',
        minValueUsd: 0,
        maxValueUsd: 50,
        importTaxPct: 0,    // Isento de II
        icmsPct: 20,         // 20% ICMS
        iofPct: 0.0038,
        postalFee: 0,
      },
      {
        name: 'Remessa Conforme - USD 50.01 a USD 3000',
        regime: 'remessa_conforme',
        minValueUsd: 50.01,
        maxValueUsd: 3000,
        importTaxPct: 20,   // 20% II (taxa reduzida)
        icmsPct: 20,
        iofPct: 0.0038,
        postalFee: 15,
      },
    ],
  });

  // Regras padrão (regime geral)
  await prisma.taxRule.createMany({
    data: [
      {
        name: 'Padrão - Até USD 50 (pessoa física)',
        regime: 'standard',
        minValueUsd: 0,
        maxValueUsd: 50,
        importTaxPct: 0,
        icmsPct: 20,
        iofPct: 0.0038,
        postalFee: 0,
      },
      {
        name: 'Padrão - USD 50.01 a USD 3000',
        regime: 'standard',
        minValueUsd: 50.01,
        maxValueUsd: 3000,
        importTaxPct: 60,   // 60% II
        icmsPct: 20,
        iofPct: 0.0038,
        postalFee: 15,
      },
    ],
  });

  console.log('✅ Tax rules seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
