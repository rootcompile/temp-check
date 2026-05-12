      mo = m + 12;
      y -= 1;
    } else if (m > 12) {
      mo = m - 12;
      y += 1;
    }
    const start = new Date(y, mo - 1, 1);
    const end = new Date(y, mo, 1);
    const txs = await prisma.transaction.findMany({
      where: {
        accountId: { in: accountIds },
        date: { gte: start, lt: end },
      },
      select: { amount: true },
    });
    const spent = txs.filter((t) => Number(t.amount) < 0).reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
    const credits = txs.filter((t) => Number(t.amount) > 0).reduce((s, t) => s + Number(t.amount), 0);
    result.push({
      month: new Date(y, mo - 1).toLocaleString('en-US', { month: 'short' }),
      spent: Math.round(spent * 100) / 100,
      credits: Math.round(credits * 100) / 100,
    });
  }
  return result;
}

export default router;
