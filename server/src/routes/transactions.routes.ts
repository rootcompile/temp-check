async function checkAccount(userId: string, accountId: string) {
  const acc = await prisma.account.findFirst({ where: { id: accountId, userId } });
  if (!acc) throw new AppError(404, 'Account not found', 'NOT_FOUND');
  return acc;
}

router.get('/', validate(listValidation), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { accountId, startDate, endDate, category, limit = 50 } = req.query as Record<string, string | undefined>;

    const accounts = await prisma.account.findMany({
      where: { userId },
      select: { id: true },
    });
    const accountIds = accounts.map((a) => a.id);

    if (accountIds.length === 0) {
      return res.json([]);
    }

    if (accountId && !accountIds.includes(accountId)) {
      throw new AppError(403, 'Access denied to account', 'FORBIDDEN');
    }

    const where: { accountId: string | { in: string[] }; date?: { gte?: Date; lte?: Date }; category?: string } = {
      accountId: accountId ?? { in: accountIds },
    };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }
    if (category) where.category = category;

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      take: Math.min(parseInt(limit ?? '50', 10) || 50, 200),
      include: { account: { select: { institutionName: true, mask: true } } },
    });

    res.json(transactions);
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(createValidation), async (req, res, next) => {
  try {
    await checkAccount(req.user!.userId, req.body.accountId);

    let category = req.body.category;
    let subcategory = req.body.subcategory;
    if (category == null || category === '') {
      const result = categorize({
        merchantName: req.body.merchantName || req.body.name || 'Unknown',
        amount: parseFloat(req.body.amount),
        description: req.body.notes,
      });
      category = result.category;
      subcategory = result.subcategory ?? undefined;
    }

    const tx = await prisma.transaction.create({
