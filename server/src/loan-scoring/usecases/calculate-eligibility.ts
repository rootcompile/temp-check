      ? Math.max(0, ((avgMonthlyCredits - avgMonthlySpend) / avgMonthlyCredits) * 100)
      : 0;
  const discretionarySpendPct =
    avgMonthlyCredits > 0 ? Math.min(100, (avgMonthlySpend / avgMonthlyCredits) * 100) : 100;

  const incomeVariancePct = computeVariancePct(data.monthlyCredits);
  const consecutivePositive = countConsecutivePositiveMonths(
    data.monthlyCredits,
    data.monthlyDebits
  );

  const input: EligibilityInput = {
    monthlyIncomeEstimate,
    spendingBehavior: {
      avgMonthlySpend,
      discretionarySpendPct,
      savingsRatePct,
      overdraftCount: data.overdraftCount,
      budgetAdherencePct: data.budgetCount > 0 ? data.budgetAdherencePct : undefined,
    },
    cashflowStability: {
      incomeVariancePct,
      consecutivePositiveMonths: consecutivePositive,
      negativeBalanceDays: data.negativeBalanceDays,
      transactionVolume90d: data.transactionCount90d,
    },
    fraudFlags: data.fraudFlags,
  };

  const result = calculateEligibility(input);
  let attestation: {
    txHash: string;
    attestationId: string;
    contractAddress: string;
    chainId: number;
    mode: string;
  } | null = null;

  if (options.persistResult !== false) {
    const record = await prisma.loanEligibilityResult.create({
      data: {
        userId,
        riskScore: result.riskScore,
        decision: result.decision,
        reasonCodes: JSON.stringify(result.reasonCodes),
        factors: JSON.stringify(result.factors),
        recommendedLimit: result.recommendedLimit,
        modelVersion: result.modelVersion,
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { walletAddress: true },
    });

    if (user?.walletAddress) {
      try {
        const chainResult = await attestTrustScore({
          subjectAddress: user.walletAddress,
          riskScore: result.riskScore,
          decision: result.decision,
          reasonCodes: result.reasonCodes,
          factors: result.factors,
          modelVersion: result.modelVersion,
        });
        if (chainResult) {
          await prisma.loanEligibilityResult.update({
            where: { id: record.id },
            data: {
              chainId: chainResult.chainId,
              attestationContract: chainResult.contractAddress,
              attestationId: chainResult.onChainId,
              attestationTxHash: chainResult.txHash,
            },
          });
          attestation = {
            txHash: chainResult.txHash,
            attestationId: chainResult.onChainId,
            contractAddress: chainResult.contractAddress,
            chainId: chainResult.chainId,
            mode: chainResult.mode,
          };
        }
      } catch (err) {
        console.error('attestation failed, score still saved:', err);
      }
    }
  }

  return { ...result, attestation };
}
