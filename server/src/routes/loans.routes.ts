    }
    res.json(serializeLoan(loan));
  } catch (err) {
    next(err);
  }
});

export default router;
              contractAddress: onChain.contractAddress,
              onChainLoanId: onChain.onChainId,
              createTxHash: onChain.txHash,
            },
          });
        }
      } catch (chainErr) {
        console.error('chain create failed, loan still in db:', chainErr);
      }
    }

    await logAudit({
      userId: req.user!.userId,
      action: 'loan_apply',
      resourceType: 'loan',
      resourceId: loan.id,
      details: {
        amount: principal,
        termMonths: term,
        onChain: onChain
          ? { txHash: onChain.txHash, onChainLoanId: onChain.onChainId, mode: onChain.mode }
          : null,
      },
      ipAddress: req.ip,
    });

    const refreshed = await prisma.loan.findUnique({ where: { id: loan.id } });

    res.status(201).json({
      ...serializeLoan(refreshed!),
      message: onChain
        ? "We've got your application (and a copy on-chain). We'll get back to you soon."
        : "We've got your application. We'll review it and get back to you soon.",
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const loans = await prisma.loan.findMany({
      where: { userId: req.user!.userId },
      orderBy: { appliedAt: 'desc' },
    });
    res.json(loans.map(serializeLoan));
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const loan = await prisma.loan.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!loan) {
      const { AppError } = await import('../middleware/error.middleware.js');
      throw new AppError(404, "We couldn't find that loan.", 'NOT_FOUND');
        userId: req.user!.userId,
        amount: principal,
        interestRatePct: ratePct,
        termMonths: term,
        monthlyPayment: Math.round(monthlyPayment * 100) / 100,
        status: 'pending',
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { walletAddress: true },
    });

    let onChain: Awaited<ReturnType<typeof createOnChainLoan>> = null;
    if (user?.walletAddress) {
      try {
        onChain = await createOnChainLoan({
          loanId: loan.id,
          borrowerAddress: user.walletAddress,
          amount: loan.amount,
          interestRatePct: loan.interestRatePct,
          termMonths: loan.termMonths,
          monthlyPayment: loan.monthlyPayment,
        });
        if (onChain) {
          await prisma.loan.update({
            where: { id: loan.id },
            data: {
              chainId: onChain.chainId,
  if (annualRatePct === 0) return principal / termMonths;
  const monthlyRate = annualRatePct / 100 / 12;
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
    (Math.pow(1 + monthlyRate, termMonths) - 1);
}

router.get('/eligibility', validate(eligibilityQueryValidation), async (req, res, next) => {
  try {
    const override = req.query.monthlyIncomeOverride ? parseFloat(String(req.query.monthlyIncomeOverride)) : undefined;
    const result = await scoreLoanEligibility(req.user!.userId, { monthlyIncomeOverride: override });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/eligibility', validate(eligibilityBodyValidation), async (req, res, next) => {
  try {
    const override = req.body.monthlyIncomeOverride ? parseFloat(req.body.monthlyIncomeOverride) : undefined;
    const result = await scoreLoanEligibility(req.user!.userId, { monthlyIncomeOverride: override });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/apply', validate(applyValidation), async (req, res, next) => {
  try {
    const { amount, termMonths } = req.body;
    const principal = parseFloat(amount);
    const term = parseInt(termMonths, 10);

    const ratePct = 12.99;
    const monthlyPayment = calculateMonthlyPayment(principal, ratePct, term);

    const loan = await prisma.loan.create({
      data: {
