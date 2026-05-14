          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-100 bg-surface-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-surface-500">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-surface-500">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-surface-500">Term</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-surface-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-surface-500">Chain</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-surface-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id} className="border-b border-surface-50 last:border-0">
                    <td className="px-4 py-3 text-sm text-surface-900 font-mono text-xs">{l.user ? userLabel(l.user) : '—'}</td>
                    <td className="px-4 py-3 text-sm font-medium">${Number(l.amount).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-surface-700">{l.termMonths} mo</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        l.status === 'approved' || l.status === 'disbursed' ? 'bg-green-100 text-green-700' :
                        l.status === 'rejected' || l.status === 'defaulted' ? 'bg-red-100 text-red-700' :
                        'bg-surface-100 text-surface-600'
                      }`}>{l.status}</span>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-surface-500">
                      {l.onChainLoanId ? `#${l.onChainLoanId}` : '—'}
                    </td>
                    <td className="px-4 py-3">
