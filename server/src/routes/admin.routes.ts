          reasonCodes: parseJson(r.reasonCodes),
          factors: parseJson(r.factors),
        };
      })
    );
    res.json(withUser);
  } catch (err) {
    next(err);
  }
});

router.get('/fraud-alerts', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(String(req.query.limit || 50), 10) || 50, 200);
    const signals = await prisma.fraudSignal.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    const withUser = await Promise.all(
      signals.map(async (s) => {
        const user = await prisma.user.findUnique({
          where: { id: s.userId },
          select: { walletAddress: true, email: true },
        });
        return { ...s, user };
      })
    );
    res.json(withUser);
  } catch (err) {
    next(err);
  }
});

function parseJson<T = unknown>(s: string | null | undefined): T | null {
  if (!s || typeof s !== 'string') return null;
  try { return JSON.parse(s) as T; } catch { return null; }
}

const statusActionMap = {
  approve: { status: 'approved', chainAction: 'approve' as const, setApprovedAt: true },
  reject: { status: 'rejected', chainAction: 'reject' as const, setApprovedAt: false },
  disburse: { status: 'disbursed', chainAction: 'disburse' as const, setApprovedAt: false },
  repay: { status: 'repaid', chainAction: 'repay' as const, setApprovedAt: false },
  default: { status: 'defaulted', chainAction: 'default' as const, setApprovedAt: false },
};

router.post(
  '/loans/:id/status',
  validate([
    param('id').isUUID(),
    body('action').isIn(['approve', 'reject', 'disburse', 'repay', 'default']),
  ]),
  async (req, res, next) => {
    try {
      const action = req.body.action as keyof typeof statusActionMap;
      const mapping = statusActionMap[action];
      const loan = await prisma.loan.findUnique({ where: { id: req.params.id } });
