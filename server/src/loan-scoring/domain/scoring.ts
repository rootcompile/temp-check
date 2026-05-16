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
