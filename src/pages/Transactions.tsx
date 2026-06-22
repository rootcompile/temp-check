              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-surface-100 flex items-center justify-center text-lg">
                  {t.category === 'Food' ? '🍔' : t.category === 'Transport' ? '🚗' : t.category === 'Shopping' ? '🛒' : '📦'}
                </div>
                <div>
                  <p className="font-medium text-surface-900 dark:text-slate-50">{label(t)}</p>
                  <p className="text-sm text-surface-500 dark:text-slate-400">
                    {fmtDate(t.date)} {t.category && `• ${t.category}`}
                  </p>
                </div>
              </div>
              <p className={`font-semibold ${Number(t.amount) < 0 ? 'text-red-600' : 'text-green-600'}`}>
                {Number(t.amount) < 0 ? '-' : '+'}${Math.abs(Number(t.amount)).toFixed(2)}
              </p>
            </Card>
          ))}
        </div>
      </DataState>
    </div>
  )
}
