import { prisma } from '../../lib/prisma.js';
import type { IFinancialDataPort } from '../ports/data-port.js';
import type { EligibilityInput, EligibilityResult } from '../domain/types.js';
import { calculateEligibility } from '../domain/scoring.js';
import { attestTrustScore } from '../../blockchain/blockchain.service.js';

export interface CalculateEligibilityOptions {
  dataPort: IFinancialDataPort;
  monthlyIncomeOverride?: number;
  persistResult?: boolean;
}

export async function calculateEligibilityUseCase(
  userId: string,
  options: CalculateEligibilityOptions
): Promise<EligibilityResult & {
  attestation?: {
    txHash: string;
    attestationId: string;
    contractAddress: string;
    chainId: number;
    mode: string;
  } | null;
}> {
  const data = await options.dataPort.getFinancialData(userId);

  const monthlyIncomeEstimate =
    options.monthlyIncomeOverride ?? deriveMonthlyIncome(data);

  const avgMonthlySpend = data.totalSpend90d / 3;
  const avgMonthlyCredits = data.totalCredits90d / 3;
  const savingsRatePct =
    avgMonthlyCredits > 0
