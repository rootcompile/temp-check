    recommendedLimit,
    modelVersion: MODEL_VERSION,
    timestamp: new Date().toISOString(),
  };
}
    ? computeRecommendedLimit(riskScore, input.monthlyIncomeEstimate)
    : undefined;

  return buildResult(riskScore, decision, factors, reasonCodes, recommendedLimit);
}

function getWeights() {
  return { income: 0.3, spending: 0.35, cashflow: 0.25 };
}

function computeFraudPenalty(
  flags: EligibilityInput['fraudFlags'],
  reasonCodes: ReasonCode[]
): number {
  if (flags.length === 0) {
    reasonCodes.push({ ...REASON_CODES.NO_FRAUD_FLAGS, description: REASON_CODES.NO_FRAUD_FLAGS.description });
    return 0;
  }

  let penalty = 0;
  for (const f of flags) {
    switch (f.severity) {
      case 'critical':
        reasonCodes.push({ ...REASON_CODES.FRAUD_FLAG_CRITICAL, description: f.description || REASON_CODES.FRAUD_FLAG_CRITICAL.description });
        return 100;
      case 'high':
        penalty += 40;
        reasonCodes.push({ ...REASON_CODES.FRAUD_FLAG_HIGH, description: f.description || REASON_CODES.FRAUD_FLAG_HIGH.description });
        break;
      case 'medium':
        penalty += 25;
        reasonCodes.push({ ...REASON_CODES.FRAUD_FLAG_MEDIUM, description: f.description || REASON_CODES.FRAUD_FLAG_MEDIUM.description });
        break;
      case 'low':
        penalty += 10;
        reasonCodes.push({ ...REASON_CODES.FRAUD_FLAG_LOW, description: f.description || REASON_CODES.FRAUD_FLAG_LOW.description });
        break;
      default:
        penalty += 15;
    }
  }
  return Math.min(99, penalty);
}

function computeIncomeScore(monthlyIncome: number, reasonCodes: ReasonCode[]): number {
  if (monthlyIncome >= MIN_INCOME) {
    reasonCodes.push({ ...REASON_CODES.INCOME_SUFFICIENT, description: REASON_CODES.INCOME_SUFFICIENT.description });
    return Math.min(100, 50 + (monthlyIncome - MIN_INCOME) / 100);
  }
  reasonCodes.push({ ...REASON_CODES.INCOME_INSUFFICIENT, description: REASON_CODES.INCOME_INSUFFICIENT.description });
  return Math.max(0, (monthlyIncome / MIN_INCOME) * 50);
}

function computeSpendingScore(
  spending: EligibilityInput['spendingBehavior'],
  income: number,
  } else if (stability.incomeVariancePct > 30) {
    reasonCodes.push({ ...REASON_CODES.UNSTABLE_CASHFLOW, description: REASON_CODES.UNSTABLE_CASHFLOW.description });
    score -= 20;
  }

  if ((stability.negativeBalanceDays ?? 0) > 0) {
    reasonCodes.push({ ...REASON_CODES.NEGATIVE_BALANCE, description: REASON_CODES.NEGATIVE_BALANCE.description });
    score -= 15 * Math.min(5, stability.negativeBalanceDays);
  }

  return Math.max(0, Math.min(100, score));
}

function computeRecommendedLimit(riskScore: number, monthlyIncome: number): number {
  const maxByIncome = monthlyIncome * 0.25;
  const maxByRisk = 5000 - (riskScore / 100) * 3000;
  return Math.round(Math.min(5000, Math.max(500, Math.min(maxByIncome, maxByRisk))));
}

function buildResult(
  riskScore: number,
  decision: EligibilityResult['decision'],
  factors: ScoreFactors,
  reasonCodes: ReasonCode[],
  recommendedLimit?: number
): EligibilityResult {
  return {
    riskScore,
    decision,
    reasonCodes,
    factors,
