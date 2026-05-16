            </div>
            <Button variant="secondary" size="sm" className="mt-3" onClick={loadEligibility}>
              Refresh
            </Button>
          </>
        ) : (
          <>
            <p className="text-surface-500 text-sm mb-3">Connect your accounts and add a few transactions so we can see how you're doing.</p>
            <Button size="sm" onClick={loadEligibility}>Check my eligibility</Button>
          </>
        )}
      </Card>

      <Card>
        <p className="text-sm font-medium text-surface-500 mb-4">Apply for a loan</p>
        {appliedMsg ? (
          <div className="space-y-2">
            <p className="text-green-600 dark:text-green-400 font-medium">{appliedMsg}</p>
            <Button variant="secondary" size="sm" onClick={() => setAppliedMsg(null)}>Apply again</Button>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-4">
            <Input
              label="Loan amount ($)"
              type="number"
              value={applyForm.amount}
              onChange={(v) => setApplyForm((f) => ({ ...f, amount: v }))}
              placeholder="e.g. 1000"
              required
            />
            <div>
              <label className="block text-sm font-medium text-surface-500 mb-1.5">Term (months)</label>
              <select
                value={applyForm.termMonths}
                onChange={(e) => setApplyForm((f) => ({ ...f, termMonths: e.target.value }))}
                className="w-full rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="6">6 months</option>
                <option value="12">12 months</option>
                <option value="24">24 months</option>
                <option value="36">36 months</option>
              </select>
            </div>
            <p className="text-xs text-surface-500">
