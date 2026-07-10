  }
});

router.post('/', validate(createValidation), async (req, res, next) => {
  try {
    const account = await prisma.account.create({
      data: {
        userId: req.user!.userId,
        institutionName: req.body.institutionName,
        accountName: req.body.accountName,
        accountType: req.body.accountType ?? 'checking',
        mask: req.body.mask,
      },
    });
    res.status(201).json(account);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', validate([param('id').isUUID()]), async (req, res, next) => {
  try {
    const account = await prisma.account.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!account) throw new AppError(404, 'Account not found', 'NOT_FOUND');
    res.json(account);
  } catch (err) {
    next(err);
  }
});

export default router;
          amount: amt,
          date: d,
          name: merchants[i % merchants.length],
          merchantName: merchants[i % merchants.length],
          category: cat,
          subcategory: sub,
        },
      });
    }
    res.status(201).json(account);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/sync', validate([param('id').isUUID()]), async (req, res, next) => {
  try {
    const account = await prisma.account.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!account) throw new AppError(404, 'Account not found', 'NOT_FOUND');
    const merchants = ['Amazon', 'Starbucks', 'Walmart', 'Netflix', 'Target'];
    const categories = [['Food and Drink', 'Groceries'], ['Travel', 'Gas'], ['Entertainment', 'Streaming']];
    for (let i = 0; i < 5; i++) {
      const d = new Date();
      d.setDate(d.getDate() - Math.floor(Math.random() * 7));
      const [cat, sub] = categories[i % categories.length];
      await prisma.transaction.create({
        data: {
          accountId: account.id,
          amount: -(Math.floor(Math.random() * 5000) + 100) / 100,
          date: d,
          name: merchants[i],
          merchantName: merchants[i],
          category: cat,
          subcategory: sub,
        },
      });
    }
    res.json({ synced: 5 });
  } catch (err) {
    next(err);
