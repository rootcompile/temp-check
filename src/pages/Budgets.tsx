          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. Food budget" required />
            <Input label="Category" value={form.category} onChange={(v) => setForm((f) => ({ ...f, category: v }))} placeholder="Food and Drink" required />
            <Input label="Amount ($)" type="number" value={form.amount} onChange={(v) => setForm((f) => ({ ...f, amount: v }))} placeholder="500" required />
            <Button type="submit">Create budget</Button>
          </form>
        </UICard>
      )}

      <Card>
        <Title className="mb-4">Spending overview</Title>
        {donutData.length > 0 ? (
          <>
            <DonutChart
              data={donutData}
              index="name"
              category="value"
              variant="donut"
              valueFormatter={valueFormatter}
              colors={['blue', 'cyan', 'indigo', 'violet', 'fuchsia', 'slate']}
              className="h-64"
            />
            <Flex justifyContent="between" className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
              <Text className="text-slate-500">Spent</Text>
              <Text className="font-semibold">${insights?.totalSpent?.toFixed(2) ?? '0.00'}</Text>
            </Flex>
            <Flex justifyContent="between" className="mt-1">
              <Text className="text-slate-500">Budgeted</Text>
              <Text className="font-semibold">${insights?.totalBudgeted?.toFixed(2) ?? '0.00'}</Text>
            </Flex>
          </>
        ) : (
          <DataState
            empty
            emptyMessage="No spending data yet. Link an account and add a budget to get started."
          >
            {null}
          </DataState>
        )}
      </Card>

      <div>
        <p className="text-sm font-medium text-surface-500 dark:text-surface-400 mb-3">Budgets you've set</p>
        <div className="space-y-2">
          {budgets.length === 0 ? (
            <DataState empty emptyMessage="No budgets yet. Create one above to track spending.">
              {null}
            </DataState>
          ) : (
            budgets.map((b) => (
              <UICard key={b.id} className="flex items-center justify-between">
                <div>
                <p className="font-medium text-surface-900 dark:text-surface-50">{b.name}</p>
                <p className="text-sm text-surface-500 dark:text-surface-400">{b.category}</p>
                </div>
                <p className="font-semibold text-primary-600 dark:text-primary-400">${Number(b.amount).toFixed(2)}</p>
              </UICard>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
