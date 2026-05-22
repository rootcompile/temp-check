}

type Rule = {
  category: Category;
  subcategory?: string;
  keywords: string[];
  confidence: number;
  amountRange?: [number, number];
};

const RULES: Rule[] = [
  // Food
  { category: 'Food', subcategory: 'Restaurants', keywords: ['restaurant', 'cafe', 'diner', 'bistro', 'grill', 'pizzeria', 'sushi', 'mcdonald', 'burger', 'wendy', 'taco', 'chipotle', 'panera'], confidence: 0.95 },
  { category: 'Food', subcategory: 'Coffee', keywords: ['starbucks', 'dunkin', 'coffee', 'espresso', 'costa'], confidence: 0.95 },
  { category: 'Food', subcategory: 'Groceries', keywords: ['whole foods', 'trader joe', 'safeway', 'kroger', 'albertsons', 'publix', 'costco', 'walmart', 'target', 'grocery', 'supermarket'], confidence: 0.9 },
  { category: 'Food', subcategory: 'Fast Food', keywords: ['mcdonald', 'burger king', 'wendy', 'kfc', 'subway', 'domino', 'papa john', 'pizza hut'], confidence: 0.92 },
  { category: 'Food', subcategory: 'Alcohol', keywords: ['liquor', 'wine', 'beer', 'bar ', 'pub ', 'tavern'], confidence: 0.9 },

  // Rent
  { category: 'Rent', keywords: ['rent', 'lease', 'landlord', 'apartment', 'housing'], confidence: 0.95 },
  { category: 'Rent', keywords: ['zillow', 'apartments.com', 'redfin'], confidence: 0.85 },

  // Transport
  { category: 'Transport', subcategory: 'Fuel', keywords: ['shell', 'chevron', 'exxon', 'bp ', 'gas station', 'fuel', 'esso', 'mobil'], confidence: 0.95 },
  { category: 'Transport', subcategory: 'Rideshare', keywords: ['uber', 'lyft', 'grab'], confidence: 0.98 },
  { category: 'Transport', subcategory: 'Transit', keywords: ['metro', 'bus ', 'train', 'transit', 'mta', 'barta', 'tfl'], confidence: 0.9 },
  { category: 'Transport', subcategory: 'Parking', keywords: ['parking', 'parkmobile', 'spothero'], confidence: 0.9 },
  { category: 'Transport', subcategory: 'Tolls', keywords: ['toll', 'ezpass', 'fastrak', 'sunpass'], confidence: 0.95 },

  // Shopping

function buildFeatures(input: CategorizeInput): CategorizationFeatures {
  const merchant = (input.merchantName || '').trim();
  const desc = (input.description || '').trim();
  const combined = [merchant, desc].filter(Boolean).join(' ').toLowerCase();
  const amount = Number(input.amount);

  return {
    merchantName: merchant,
    merchantNameLower: merchant.toLowerCase(),
    merchantTokens: tokenize(merchant),
    description: desc,
    descriptionTokens: tokenize(desc),
    amount,
    amountAbs: Math.abs(amount),
    amountBucket: getAmountBucket(amount),
    isCredit: amount > 0,
    combinedText: combined,
  };
}

/**
 * Rule-based categorization. Returns ML-ready result.
 */
export function categorize(input: CategorizeInput): CategorizationResult {
  const features = buildFeatures(input);
  const text = features.combinedText;

  if (!text || text.length < 2) {
    return {
      category: 'Other',
      subcategory: null,
      confidence: 0.2,
      method: 'rule',
      features,
    };
  }

  for (const rule of RULES) {
    if (rule.amountRange) {
      const [min, max] = rule.amountRange;
      const abs = features.amountAbs;
      if (features.isCredit && (abs < min || abs > max)) continue;
    }

    const matched = rule.keywords.some((kw) => text.includes(kw.toLowerCase()));
    if (matched) {
      return {
        category: rule.category,
        subcategory: rule.subcategory ?? null,
        confidence: rule.confidence,
        method: 'rule',
