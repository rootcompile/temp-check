  sql += ` ORDER BY al.created_at DESC LIMIT $${i}`;
  params.push(Math.min(parseInt(String(limit), 10) || 100, 500));

  const result = await query(sql, params);
  res.json(result.rows);
});

export default router;
