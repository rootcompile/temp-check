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
      where: { id: req.user!.userId },
      select: { id: true, walletAddress: true, email: true, firstName: true, lastName: true, role: true },
    });
    if (!user) throw new AppError(404, 'User not found', 'NOT_FOUND');
    res.json({
      id: user.id,
      walletAddress: user.walletAddress,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
