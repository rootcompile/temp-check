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
