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
