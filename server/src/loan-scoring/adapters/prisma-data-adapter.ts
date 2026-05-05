import { prisma } from '../../lib/prisma.js';
import type { IFinancialDataPort, FinancialData } from '../ports/data-port.js';
import type { FraudFlag } from '../domain/types.js';

export class PrismaFinancialDataAdapter implements IFinancialDataPort {
  async getFinancialData(userId: string): Promise<FinancialData> {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const [accounts, transactions, budgets, fraudSignals] = await Promise.all([
      prisma.account.findMany({
        where: { userId, isActive: true },
        select: { id: true, currentBalance: true },
      }),
      prisma.transaction.findMany({
        where: { account: { userId } },
        select: { amount: true, date: true },
        orderBy: { date: 'asc' },
      }),
      prisma.budget.findMany({
        where: {
          userId,
          startDate: { lte: new Date() },
          OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
        },
        select: { category: true, amount: true },
      }),
      prisma.fraudSignal.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    const totalBalance = accounts.reduce((s, a) => s + Number(a.currentBalance), 0);
    const tx90 = transactions.filter((t) => t.date >= ninetyDaysAgo);
    const transactionCount90d = tx90.length;
    const totalSpend90d = tx90.filter((t) => Number(t.amount) < 0).reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
    const totalCredits90d = tx90.filter((t) => Number(t.amount) > 0).reduce((s, t) => s + Number(t.amount), 0);

    const monthlyCredits: number[] = [];
    const monthlyDebits: number[] = [];
