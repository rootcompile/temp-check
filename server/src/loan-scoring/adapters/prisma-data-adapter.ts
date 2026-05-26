    for (let i = 2; i >= 0; i--) {
      const start = new Date();
      start.setMonth(start.getMonth() - i);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      const monthTx = tx90.filter((t) => t.date >= start && t.date < end);
      monthlyCredits.push(monthTx.filter((t) => Number(t.amount) > 0).reduce((s, t) => s + Number(t.amount), 0));
      monthlyDebits.push(monthTx.filter((t) => Number(t.amount) < 0).reduce((s, t) => s + Math.abs(Number(t.amount)), 0));
    }

    const overdraftCount = 0;
    const negativeBalanceDays = totalBalance < 0 ? 30 : 0;

    let budgetAdherencePct = 0;
    if (budgets.length > 0) {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const monthSpend = tx90.filter((t) => t.date >= startOfMonth && Number(t.amount) < 0);
      let underBudget = 0;
      for (const b of budgets) {
        const spent = monthSpend.reduce((s, t) => s + Math.abs(Number(t.amount)), 0) / budgets.length;
        if (spent <= Number(b.amount)) underBudget++;
      }
      budgetAdherencePct = Math.round((underBudget / budgets.length) * 100);
    }

    const fraudFlags: FraudFlag[] = fraudSignals.map((f) => ({
      code: f.signalType,
      severity: f.severity as FraudFlag['severity'],
      description: f.description ?? undefined,
    }));

    return {
      totalBalance,
      transactionCount90d,
      totalSpend90d,
      totalCredits90d,
      monthlyCredits,
      monthlyDebits,
      overdraftCount,
