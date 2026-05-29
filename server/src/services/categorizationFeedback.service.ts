    where,
    orderBy: { createdAt: 'desc' },
    take: 10000,
  });
  return rows.map((r) => ({
    merchantName: r.merchantName,
    amount: String(r.amount),
    description: r.description,
    label: r.userCategory,
    sublabel: r.userSubcategory,
  }));
}
