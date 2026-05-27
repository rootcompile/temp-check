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
