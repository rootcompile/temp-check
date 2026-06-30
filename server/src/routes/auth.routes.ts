    if (!user) {
      user = await createWalletUser(addr);
    }

    const token = signWalletToken(user);
    await logAudit({ userId: user.id, action: 'login', ipAddress: req.ip });

    res.json({
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      token,
      expiresIn: 900,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
