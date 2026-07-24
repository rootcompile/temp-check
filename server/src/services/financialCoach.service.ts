    prisma.account.aggregate({
      where: { userId, isActive: true },
      _sum: { currentBalance: true },
    }),
  ]);

  const monthlySpending = transactionsForSpending.filter((t) => t.date >= startOfMonth);
  const spendingByCategory = Object.entries(
    transactionsForSpending.reduce<Record<string, number>>((acc, t) => {
      const cat = t.category || 'Uncategorized';
      acc[cat] = (acc[cat] || 0) + Math.abs(Number(t.amount));
      return acc;
    }, {})
  )
    .map(([category, total]) => ({ category, total: String(total) }))
    .sort((a, b) => parseFloat(b.total) - parseFloat(a.total));

  const budgetWithSpent = budgets.map((b) => {
    const cat = (b.category || '').toLowerCase();
    const spent = cat
      ? monthlySpending
          .filter((t) => {
            const tCat = (t.category || '').toLowerCase();
            return tCat === cat || tCat.startsWith(cat + ':') || tCat.includes(cat);
          })
          .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0)
      : 0;
    return { category: b.category, amount: b.amount, spent: String(spent) };
  });

  const totalSpentThisMonth = monthlySpending.reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
  const totalBalance = accountAgg._sum.currentBalance ?? 0;

  const context = buildFinancialContext(
    budgetWithSpent,
    spendingByCategory,
    String(totalSpentThisMonth),
    String(totalBalance)
  );

  const systemContent = `${SYSTEM_PROMPT}\n\n## User's financial context (anonymized)\n${context}`;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemContent },
    ...history.slice(-8).map((m) => ({
      role: m.role as 'system' | 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: userMessage },
  ];

  let rawMessage = '';
  let loopCount = 0;
  const maxToolLoops = 5;
  history: { role: string; content: string }[] = []
): Promise<CoachResponse> {
  const apiKey = env.openai?.apiKey ?? process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.length < 10) {
    return {
      message:
        'The AI financial coach is not configured. Please set OPENAI_API_KEY in your environment to enable this feature.',
      disclaimer:
        'This is educational information only, not financial advice. Consult a licensed advisor for decisions about your money.',
      sourcesUsed: [],
    };
  }

  const openai = new OpenAI({ apiKey });

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const [budgets, transactionsForSpending, accountAgg] = await Promise.all([
    prisma.budget.findMany({
      where: { userId, startDate: { lte: new Date() }, OR: [{ endDate: null }, { endDate: { gte: new Date() } }] },
      select: { category: true, amount: true },
    }),
    prisma.transaction.findMany({
      where: {
        account: { userId },
        date: { gte: ninetyDaysAgo },
        amount: { lt: 0 },
      },
      select: { category: true, amount: true, date: true },
    }),
import OpenAI from 'openai';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';

const DISCLAIMER =
  '\n\n---\n*This is educational information only, not financial advice. Consult a licensed advisor for decisions about your money.*';

const SYSTEM_PROMPT = `You are a helpful AI financial coach within the VeriFi AI app. Your role is to provide general guidance only.

## Rules (strict)
1. NEVER give specific investment recommendations, buy/sell advice, or tax advice.
2. NEVER guarantee outcomes or returns.
3. Base advice on the user's anonymized data (budgets, spending by category) when provided.
4. Be explainable: briefly state why you suggest something (e.g. "Because your spending on X is above your budget...").
5. Keep answers concise (2–4 short paragraphs). Use bullet points when listing steps.
6. If you lack context, ask the user to add accounts/budgets or clarify their situation.
7. Always stay supportive and non-judgmental.
8. Do NOT output the disclaimer yourself—it is appended automatically.
9. Use the available tools to fetch real data when users ask about their balance, budgets, spending, or transactions.`;

const TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'get_account_balance',
      description: 'Get total balance across all linked accounts',
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_budget_summary',
      description: 'Get budgets and how much has been spent vs limit for each category this month',
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_spending_by_category',
        description: t.merchantName || t.name || 'Unknown',
        amount: Math.abs(Number(t.amount)),
        category: t.category,
      }));
      return JSON.stringify(list);
    }
    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
}

function buildFinancialContext(
  budgets: { category: string; amount: unknown; spent: string }[],
  spendingByCategory: { category: string | null; total: string }[],
  totalSpent: string,
  accountBalance: string
): string {
  const lines: string[] = [];

  if (budgets.length > 0) {
    lines.push('User budgets (this month):');
    for (const b of budgets) {
      const spent = parseFloat(b.spent || '0');
      const limit = Number(b.amount) || 0;
      const pct = limit > 0 ? ((spent / limit) * 100).toFixed(0) : '—';
      lines.push(`- ${b.category}: $${limit.toFixed(2)} limit, spent $${spent.toFixed(2)} (${pct}%)`);
    }
  } else {
    lines.push('User has no budgets set.');
  }

  if (spendingByCategory.length > 0) {
    lines.push('\nSpending by category (last 90 days):');
    spendingByCategory.slice(0, 10).forEach((s) => {
      const cat = s.category || 'Uncategorized';
      const total = parseFloat(s.total || '0').toFixed(2);
      lines.push(`- ${cat}: $${total}`);
    });
  }

  lines.push(`\nTotal spent (this month): $${parseFloat(totalSpent || '0').toFixed(2)}`);
  lines.push(`Total account balance (approx): $${parseFloat(accountBalance || '0').toFixed(2)}`);

  return lines.join('\n');
}

export interface CoachResponse {
  message: string;
  disclaimer: string;
  sourcesUsed: string[];
}

export async function getCoachResponse(
  userId: string,
  userMessage: string,
      description: 'Get spending totals by category. Optional: limit to a specific category or time range (e.g. last 7 days, this month).',
      parameters: {
        type: 'object',
        properties: {
          category: { type: 'string', description: 'Filter by category name, e.g. "Groceries"' },
          days: { type: 'number', description: 'Last N days (default: 30)' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_recent_transactions',
      description: 'Get recent transactions. Use when user asks what they spent on, latest purchases, etc.',
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number', description: 'Max number of transactions (default 10, max 20)' },
          category: { type: 'string', description: 'Filter by category' },
        },
      },
    },
  },
];

async function runTool(name: string, args: Record<string, unknown>, userId: string): Promise<string> {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  switch (name) {
    case 'get_account_balance': {
      const agg = await prisma.account.aggregate({
        where: { userId, isActive: true },
        _sum: { currentBalance: true },
      });
      const total = agg._sum.currentBalance ?? 0;
      return JSON.stringify({ totalBalance: total, currency: 'USD' });
