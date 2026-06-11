          <p className="text-lg sm:text-xl font-semibold tabular-nums text-surface-900 dark:text-white leading-tight">
            {money(total)}
          </p>
        </div>
      </div>

      <ul className="w-full space-y-2 sm:space-y-2.5 min-w-0">
        {slices.slice(0, 5).map((s) => (
          <li key={s.name} className="flex items-center gap-2 sm:gap-2.5 text-sm min-w-0">
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
            <span className="flex-1 truncate text-surface-600 dark:text-surface-300 min-w-0">{s.name}</span>
            <span className="tabular-nums font-medium text-surface-900 dark:text-white shrink-0 text-xs sm:text-sm">
              {money(s.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface TrendPoint {
  month: string
  spent: number
  credits: number
}

export function TrendBars({ data }: { data: TrendPoint[] }) {
  const max = Math.max(...data.flatMap((d) => [d.spent, d.credits]), 1)

  return (
    <div className="space-y-3 sm:space-y-4 min-w-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-surface-500 dark:text-surface-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-primary-500" />
          Spent
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-emerald-500" />
          Credits
        </span>
      </div>

