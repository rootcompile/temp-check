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
