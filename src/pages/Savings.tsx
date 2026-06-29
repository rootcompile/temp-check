      <div className="space-y-4">
        {goals.map((g) => {
          const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0
          return (
            <Card key={g.id}>
              <div className="flex justify-between items-start mb-2">
                <p className="font-medium text-surface-900">{g.name}</p>
                <p className="text-sm text-surface-500">
                  ${g.currentAmount.toLocaleString()} / ${g.targetAmount.toLocaleString()}
                </p>
              </div>
              <div className="h-2 rounded-full bg-surface-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary-600 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-surface-500 mt-2">{pct.toFixed(0)}% complete</p>
            </Card>
          )
        })}
      </div>

      <p className="text-sm text-surface-500 text-center">
        Connect your accounts to track contributions automatically.
      </p>
    </div>
  )
}
