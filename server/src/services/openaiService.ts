  let context = '';
  if (contextResult.rows.length > 0) {
    context = 'User\'s current budgets and spending this month:\n' + contextResult.rows
      .map((r: { category: string; amount: string; spent: string }) => 
        `- ${r.category}: budget $${r.amount}, spent ~$${parseFloat(r.spent).toFixed(2)}`)
      .join('\n');
  } else {
    context = 'User has not set up budgets yet.';
  }

  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: `${SYSTEM_PROMPT}\n\n${context}` },
    ...history.slice(-6).map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    { role: 'user', content: userMessage },
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 500,
  });

  return {
    message: completion.choices[0]?.message?.content || 'Unable to generate response.',
  };
};
