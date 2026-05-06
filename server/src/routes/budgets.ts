  const { name, amount, endDate } = req.body;
  const result = await query(
    `UPDATE budgets SET name = COALESCE($2, name), amount = COALESCE($3, amount), end_date = COALESCE($4, end_date)
     WHERE user_id = $1 AND id = $5
     RETURNING *`,
    [req.user!.userId, name, amount, endDate, req.params.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: 'Budget not found' });
  res.json(result.rows[0]);
});

router.delete('/:id', async (req, res) => {
  const result = await query('DELETE FROM budgets WHERE user_id = $1 AND id = $2 RETURNING id', [
    req.user!.userId,
    req.params.id,
  ]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'Budget not found' });
  res.status(204).send();
});

export default router;
