
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import 'dotenv/config';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const plans = [
    {
      name: 'Starter',
      code: 'STARTER',
      description: 'Essential tools for small businesses',
      price: 499,
      currency: 'INR',
      billingInterval: 'MONTHLY' as const,
      trialDays: 14,
    },
    {
      name: 'Pro',
      code: 'PRO',
      description: 'Advanced tools for growing businesses',
      price: 999,
      currency: 'INR',
      billingInterval: 'MONTHLY' as const,
      trialDays: 14,
    },
    {
      name: 'Premium',
      code: 'PREMIUM',
      description: 'Complete business management solution',
      price: 1999,
      currency: 'INR',
      billingInterval: 'MONTHLY' as const,
      trialDays: 14,
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: {
        code: plan.code,
      },
      update: plan,
      create: plan,
    });
  }

  console.log('Subscription plans seeded successfully');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
