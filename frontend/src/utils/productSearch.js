const SYNONYM_GROUPS = [
  ['woman', 'women', 'womens', 'female', 'ladies', 'lady', 'girl', 'girls'],
  ['man', 'men', 'mens', 'male', 'guys', 'gentleman'],
  ['teen', 'teens', 'youth', 'streetwear', 'street'],
  ['kid', 'kids', 'child', 'children', 'junior', 'toddler', 'playwear', 'romper'],
  ['tshirt', 'tshirts', 'tee', 'tees', 'polo', 'henley'],
  ['shirt', 'shirts', 'overshirt', 'blouse', 'tunic', 'kurta', 'top', 'tops'],
  ['dress', 'dresses', 'midi', 'maxi', 'sundress', 'anarkali', 'frock', 'gown'],
  ['ethnic', 'kurta', 'anarkali', 'dupatta', 'chanderi', 'festive', 'traditional'],
  ['western', 'blazer', 'cardigan', 'jeans', 'dress', 'top', 'tops', 'shirt', 'overshirt'],
  ['jean', 'jeans', 'denim', 'pant', 'pants', 'trouser', 'trousers', 'chino', 'chinos', 'cargo', 'jogger', 'joggers', 'culotte', 'bottom', 'bottoms'],
  ['footwear', 'shoe', 'shoes', 'sneaker', 'sneakers', 'boot', 'boots', 'mule', 'mules', 'heel', 'heels', 'sandal', 'sandals', 'flat', 'flats', 'espadrille', 'espadrilles'],
  ['jacket', 'jackets', 'blazer', 'hoodie', 'hoodies', 'sweatshirt', 'windbreaker', 'cardigan', 'vest', 'coat', 'outerwear', 'layers'],
  ['bag', 'bags', 'tote', 'totes', 'backpack', 'crossbody', 'duffle', 'wallet', 'wallets', 'passport'],
  ['watch', 'watches', 'timepiece', 'chronograph'],
  ['eyewear', 'sunglass', 'sunglasses', 'glasses', 'frame', 'frames'],
  ['jewelry', 'jewellery', 'earring', 'earrings', 'hoop', 'hoops', 'necklace', 'chain'],
  ['belt', 'belts', 'strap'],
  ['skincare', 'serum', 'cleanser', 'cream', 'moisturizer', 'sunscreen', 'mask', 'oil', 'lip', 'beauty', 'facial'],
  ['fragrance', 'perfume', 'parfum', 'mist', 'cologne', 'scent', 'toilette', 'eau'],
  ['home', 'decor', 'vase', 'cushion', 'pillow', 'throw', 'blanket', 'dohar', 'linen', 'ceramic', 'stoneware', 'dinnerware', 'lamp', 'mirror', 'rug', 'candle', 'planter', 'basket', 'bedding', 'dining', 'kitchen', 'table'],
  ['accessory', 'accessories', 'cap', 'hat', 'scarf', 'watch', 'bag', 'belt', 'wallet', 'sunglasses'],
];

const SYNONYM_LOOKUP = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    const existing = SYNONYM_LOOKUP.get(term) || new Set();
    group.forEach((g) => existing.add(g));
    SYNONYM_LOOKUP.set(term, existing);
  }
}

export function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[-_&/]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemToken(token) {
  if (token.length <= 3) return token;
  if (token.endsWith('ies') && token.length > 4) return `${token.slice(0, -3)}y`;
  if (token.endsWith('es') && token.length > 4 && /(ches|shes|xes|zes|sses)$/.test(token)) {
    return token.slice(0, -2);
  }
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) {
    return token.slice(0, -1);
  }
  return token;
}

function tokenize(text) {
  const norm = normalizeSearchText(text);
  if (!norm) return [];
  const compact = norm.replace(/\s+/g, '');
  const rawTokens = norm.split(' ').filter(Boolean);
  const tokens = new Set(rawTokens);
  rawTokens.forEach((t) => tokens.add(stemToken(t)));
  // Handle collapsed compound terms like "tshirt" <-> "t shirt"
  if (rawTokens.length === 2 && rawTokens[0].length === 1) {
    tokens.add(`${rawTokens[0]}${rawTokens[1]}`);
  }
  if (compact === 'tshirt' || compact === 'tshirts') {
    tokens.add('tshirt');
    tokens.add('tee');
  }
  return Array.from(tokens);
}

function expandToken(token) {
  const stemmed = stemToken(token);
  const expanded = new Set([token, stemmed]);
  const directSyns = SYNONYM_LOOKUP.get(token);
  if (directSyns) directSyns.forEach((s) => expanded.add(s));
  const stemSyns = SYNONYM_LOOKUP.get(stemmed);
  if (stemSyns) stemSyns.forEach((s) => expanded.add(s));
  return Array.from(expanded);
}

function editDistanceWithin(a, b, maxDist) {
  if (Math.abs(a.length - b.length) > maxDist) return false;
  if (a === b) return true;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let i = 0; i < rows; i += 1) dp[i][0] = i;
  for (let j = 0; j < cols; j += 1) dp[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    let rowMin = Infinity;
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (dp[i][j] < rowMin) rowMin = dp[i][j];
    }
    if (rowMin > maxDist) return false;
  }
  return dp[a.length][b.length] <= maxDist;
}

function buildSearchIndex(product) {
  const nameNorm = normalizeSearchText(product.name);
  const categoryNorm = normalizeSearchText(product.category);
  const descNorm = normalizeSearchText(product.description);
  const nameCompact = nameNorm.replace(/\s+/g, '');

  const nameTokens = tokenize(product.name);
  const categoryTokens = tokenize(product.category);
  const descTokens = tokenize(product.description);
  const allWords = Array.from(new Set([...nameTokens, ...categoryTokens, ...descTokens]));

  return {
    nameNorm,
    categoryNorm,
    descNorm,
    nameCompact,
    nameTokens,
    categoryTokens,
    descTokens,
    allWords,
  };
}

export function scoreProductMatch(product, rawQuery) {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) return { matched: true, score: 0, tokensMatched: 0, totalTokens: 0 };

  const idx = buildSearchIndex(product);
  const queryCompact = normQuery.replace(/\s+/g, '');
  const queryWords = normQuery.split(' ').filter(Boolean);

  let score = 0;

  // Phrase / compact boosts
  if (idx.nameNorm.includes(normQuery) || idx.nameCompact.includes(queryCompact)) score += 110;
  if (idx.categoryNorm.includes(normQuery)) score += 85;
  if (idx.descNorm.includes(normQuery)) score += 45;

  let tokensMatched = 0;

  for (const rawToken of queryWords) {
    const token = stemToken(rawToken);
    const expanded = expandToken(rawToken);
    let tokenScore = 0;

    // 1. Direct exact/prefix word match
    if (idx.nameTokens.some((w) => w === rawToken || w === token || w.startsWith(rawToken))) {
      tokenScore = Math.max(tokenScore, 36);
    }
    if (idx.categoryTokens.some((w) => w === rawToken || w === token || w.startsWith(rawToken))) {
      tokenScore = Math.max(tokenScore, 30);
    }
    if (idx.descTokens.some((w) => w === rawToken || w === token || w.startsWith(rawToken))) {
      tokenScore = Math.max(tokenScore, 16);
    }

    // 2. Synonym / related-term match
    if (tokenScore === 0) {
      if (idx.nameTokens.some((w) => expanded.includes(w))) tokenScore = Math.max(tokenScore, 22);
      else if (idx.categoryTokens.some((w) => expanded.includes(w))) tokenScore = Math.max(tokenScore, 20);
      else if (idx.descTokens.some((w) => expanded.includes(w))) tokenScore = Math.max(tokenScore, 14);
    }

    // 3. Fuzzy typo match on name/category/description words
    if (tokenScore === 0 && rawToken.length >= 4) {
      const maxDist = rawToken.length >= 6 ? 2 : 1;
      if (idx.nameTokens.some((w) => w.length >= 3 && editDistanceWithin(rawToken, w, maxDist))) {
        tokenScore = 14;
      } else if (
        idx.categoryTokens.some((w) => w.length >= 3 && editDistanceWithin(rawToken, w, maxDist))
      ) {
        tokenScore = 12;
      } else if (
        idx.allWords.some((w) => w.length >= 4 && editDistanceWithin(rawToken, w, maxDist))
      ) {
        tokenScore = 8;
      }
    }

    if (tokenScore > 0) {
      tokensMatched += 1;
      score += tokenScore;
    }
  }

  return {
    matched: tokensMatched === queryWords.length,
    partialMatched: tokensMatched > 0,
    score,
    tokensMatched,
    totalTokens: queryWords.length,
  };
}

export function searchProducts(products, rawQuery) {
  if (!Array.isArray(products) || !products.length) return [];
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) {
    return products.map((product) => ({ product, score: 0 }));
  }

  const scored = products.map((product) => ({
    product,
    ...scoreProductMatch(product, normQuery),
  }));

  const strictMatches = scored
    .filter((entry) => entry.matched)
    .sort((a, b) => b.score - a.score);

  if (strictMatches.length > 0) {
    return strictMatches;
  }

  // Graceful fallback for multi-word queries: return products matching any related token, ranked best-first
  return scored
    .filter((entry) => entry.partialMatched)
    .sort((a, b) => b.tokensMatched - a.tokensMatched || b.score - a.score);
}

export function getSearchSuggestions(products, rawQuery, limit = 6) {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) return { matchingCategories: [], matchingProducts: [], totalMatches: 0 };

  const ranked = searchProducts(products, normQuery);

  // Also surface matching categories
  const categoryCounts = new Map();
  products.forEach((p) => {
    const cat = p.category?.trim();
    if (!cat) return;
    categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
  });

  const queryTokens = normQuery.split(' ').filter(Boolean);
  const matchingCategories = Array.from(categoryCounts.entries())
    .filter(([cat]) => {
      const catNorm = normalizeSearchText(cat);
      return queryTokens.some((tok) => {
        const expanded = expandToken(tok);
        return catNorm.includes(tok) || expanded.includes(catNorm);
      });
    })
    .map(([name, count]) => ({ name, count }))
    .slice(0, 4);

  return {
    matchingCategories,
    matchingProducts: ranked.slice(0, limit).map((r) => r.product),
    totalMatches: ranked.length,
  };
}
