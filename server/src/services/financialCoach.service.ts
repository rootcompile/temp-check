    prisma.account.aggregate({
      where: { userId, isActive: true },
      _sum: { currentBalance: true },
    }),
  ]);

  const monthlySpending = transactionsForSpending.filter((t) => t.date >= startOfMonth);
  const spendingByCategory = Object.entries(
    transactionsForSpending.reduce<Record<string, number>>((acc, t) => {
      const cat = t.category || 'Uncategorized';
      acc[cat] = (acc[cat] || 0) + Math.abs(Number(t.amount));
      return acc;
    }, {})
  )
    .map(([category, total]) => ({ category, total: String(total) }))
    .sort((a, b) => parseFloat(b.total) - parseFloat(a.total));

  const budgetWithSpent = budgets.map((b) => {
    const cat = (b.category || '').toLowerCase();
    const spent = cat
      ? monthlySpending
          .filter((t) => {
            const tCat = (t.category || '').toLowerCase();
            return tCat === cat || tCat.startsWith(cat + ':') || tCat.includes(cat);
          })
          .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0)
      : 0;
    return { category: b.category, amount: b.amount, spent: String(spent) };
  });

  const totalSpentThisMonth = monthlySpending.reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
  const totalBalance = accountAgg._sum.currentBalance ?? 0;

  const context = buildFinancialContext(
    budgetWithSpent,
    spendingByCategory,
    String(totalSpentThisMonth),
    String(totalBalance)
  );

  const systemContent = `${SYSTEM_PROMPT}\n\n## User's financial context (anonymized)\n${context}`;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemContent },
    ...history.slice(-8).map((m) => ({
      role: m.role as 'system' | 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: userMessage },
  ];

  let rawMessage = '';
  let loopCount = 0;
  const maxToolLoops = 5;
