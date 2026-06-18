    setError(null)
    api.get<InsightsData>('/insights/monthly')
      .then(setInsights)
      .catch((err) => {
        setInsights(null)
        setError(err instanceof Error ? err.message : "We couldn't load your insights. Try again in a moment.")
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
        <Text className="text-slate-500 dark:text-slate-400">Loading your insights…</Text>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-6">
        <p className="font-medium text-red-700 dark:text-red-300">Oops, something went wrong</p>
        <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
      </div>
    )
  }

  if (!insights) return null

  const monthName = new Date(insights.year, insights.month - 1).toLocaleString('default', { month: 'long' })
  const donutData = insights.byCategory
    .filter((c) => c.spent > 0)
    .map((c) => ({ name: c.category || 'Other', value: c.spent }))
  const trendData = insights.monthlyTrend ?? []

  return (
    <div className="space-y-8">
  )
}
      <div>
        <Title className="text-surface-900 dark:text-slate-50">Monthly Insights</Title>
        <Text className="text-slate-500 dark:text-slate-400 mt-1">{monthName} {insights.year}</Text>
      </div>

      <Flex flexDirection="row" justifyContent="start" className="flex-wrap gap-6">
        <Card className="max-w-xs">
          <Text className="text-slate-500 dark:text-slate-400">Total Spent</Text>
          <Metric className="text-surface-900 dark:text-slate-50">${insights.totalSpent.toFixed(2)}</Metric>
        </Card>
        <Card className="max-w-xs">
          <Text className="text-slate-500 dark:text-slate-400">Total Budgeted</Text>
          <Metric className="text-blue-600 dark:text-blue-400">${insights.totalBudgeted.toFixed(2)}</Metric>
          <Text className={`mt-2 text-sm ${insights.totalSpent > insights.totalBudgeted ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
            {insights.totalBudgeted > 0
              ? `${((insights.totalSpent / insights.totalBudgeted) * 100).toFixed(0)}% of budget used`
              : 'No budgets set'}
          </Text>
        </Card>
      </Flex>

      <Card>
        <Title className="mb-4">Spending trend</Title>
        {trendData.length > 0 ? (
          <BarChart
            data={trendData}
            index="month"
            categories={['spent', 'credits']}
            colors={['blue', 'emerald']}
            valueFormatter={valueFormatter}
            showLegend
            className="h-56"
          />
        ) : (
          <p className="text-slate-500 dark:text-slate-400 py-8 text-center">Connect an account and add transactions to see your trends here.</p>
        )}
      </Card>

      <Card>
        <Title className="mb-4">Spending by category</Title>
        {donutData.length > 0 ? (
          <DonutChart
            data={donutData}
            index="name"
            category="value"
            variant="donut"
            valueFormatter={valueFormatter}
            colors={['blue', 'cyan', 'indigo', 'violet', 'fuchsia', 'slate']}
            className="h-64"
          />
        ) : (
          <p className="text-slate-500 dark:text-slate-400 py-8 text-center">Connect an account to see your spending by category.</p>
        )}
