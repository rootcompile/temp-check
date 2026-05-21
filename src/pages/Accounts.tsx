            setLinkError(null)
            setLinkModalOpen(true)
          }}
          disabled={loading || linking}
          className="inline-flex items-center justify-center rounded-xl bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white text-sm font-semibold px-4 py-2.5 disabled:opacity-50 shadow-[0_10px_24px_-12px_rgba(0,112,199,0.55)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
        >
          Link account
        </button>
        <p className="text-xs text-surface-400 dark:text-surface-500">
          Demo link adds sample data so you can explore the app.
        </p>
      </div>

      <div className="animate-login-rise-late">
        <DataState
          loading={loading}
          error={error}
          empty={!loading && !error && accounts.length === 0}
          emptyMessage="No accounts yet."
          emptyAction={
            <button
              type="button"
              onClick={() => setLinkModalOpen(true)}
              disabled={linking}
              className="rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              Link account
            </button>
          }
        >
          <div className="grid gap-3">
            {accounts.map((a, i) => (
              <div
                key={a.id}
                className="surface-card flex items-center justify-between gap-4 p-4 sm:p-5 hover:-translate-y-0.5 transition-all duration-200 animate-login-rise"
                style={{ animationDelay: `${0.05 * i}s` }}
              >
                <div className="min-w-0">
                  <h3 className="font-medium text-surface-900 dark:text-white truncate">{a.institutionName}</h3>
                  <p className="text-sm text-surface-500 dark:text-surface-400 truncate">
                    {a.accountName ?? 'Account'} ···· {a.mask ?? '****'}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-base sm:text-lg font-semibold tabular-nums text-surface-900 dark:text-white">
                    ${Number(a.currentBalance ?? 0).toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSync(a.id)}
                    className="rounded-lg border border-surface-200 dark:border-surface-600 px-3 py-1.5 text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors"
                  >
                    Sync
                  </button>
