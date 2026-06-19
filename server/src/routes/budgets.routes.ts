});

router.post('/', validate(createValidation), async (req, res, next) => {
  try {
    const budget = await prisma.budget.create({
      data: {
        userId: req.user!.userId,
        name: req.body.name,
        category: req.body.category,
        amount: req.body.amount,
        period: req.body.period ?? 'monthly',
        startDate: new Date(req.body.startDate),
        endDate: req.body.endDate ? new Date(req.body.endDate) : null,
      },
    });
    res.status(201).json(budget);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', validate([param('id').isUUID()]), async (req, res, next) => {
  try {
    const budget = await prisma.budget.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    if (!budget) throw new AppError(404, 'Budget not found', 'NOT_FOUND');
    res.json(budget);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', validate(updateValidation), async (req, res, next) => {
  try {
    const { name, amount, endDate } = req.body;
    const budget = await prisma.budget.updateMany({
      where: { id: req.params.id, userId: req.user!.userId },
      data: {
