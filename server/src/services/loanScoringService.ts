    [userId, cappedScore, JSON.stringify(factors), recommendedLimit]
  );

  return { score: cappedScore, factors, recommendedLimit };
};

export const getLatestScore = async (userId: string) => {
  const result = await query(
    'SELECT * FROM loan_eligibility WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
    [userId]
  );
  return result.rows[0];
};
