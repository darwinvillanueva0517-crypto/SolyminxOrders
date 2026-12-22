import { getItemQuantity } from './orders';

export const MARKET_SETTINGS_KEY = 'solyminx_market_bundle_settings';

export const DEFAULT_MARKET_BUNDLE_SETTINGS = {
  bouquetsPerBundle: 5,
  roseBunchSize: 24,
  carnationBunchSize: 10,
  sunflowerBunchSize: 10
};

const clampInt = (val, fallback, min = 1, max = 100) => {
  const n = parseInt(val, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

export const getMarketBundleSettings = () => {
  try {
    const raw = localStorage.getItem(MARKET_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        bouquetsPerBundle: clampInt(parsed.bouquetsPerBundle, DEFAULT_MARKET_BUNDLE_SETTINGS.bouquetsPerBundle, 1, 30),
        roseBunchSize: clampInt(parsed.roseBunchSize, DEFAULT_MARKET_BUNDLE_SETTINGS.roseBunchSize, 1, 100),
        carnationBunchSize: clampInt(parsed.carnationBunchSize, DEFAULT_MARKET_BUNDLE_SETTINGS.carnationBunchSize, 1, 100),
        sunflowerBunchSize: clampInt(parsed.sunflowerBunchSize, DEFAULT_MARKET_BUNDLE_SETTINGS.sunflowerBunchSize, 1, 100)
      };
    }
    const legacy = localStorage.getItem('solyminx_bouquets_per_bundle');
    if (legacy) {
      return {
        ...DEFAULT_MARKET_BUNDLE_SETTINGS,
        bouquetsPerBundle: clampInt(legacy, DEFAULT_MARKET_BUNDLE_SETTINGS.bouquetsPerBundle, 1, 30)
      };
    }
  } catch {}
  return { ...DEFAULT_MARKET_BUNDLE_SETTINGS };
};

export const saveMarketBundleSettings = (partial) => {
  const current = getMarketBundleSettings();
  const next = {
    bouquetsPerBundle: clampInt(partial?.bouquetsPerBundle ?? current.bouquetsPerBundle, current.bouquetsPerBundle, 1, 30),
    roseBunchSize: clampInt(partial?.roseBunchSize ?? current.roseBunchSize, current.roseBunchSize, 1, 100),
    carnationBunchSize: clampInt(partial?.carnationBunchSize ?? current.carnationBunchSize, current.carnationBunchSize, 1, 100),
    sunflowerBunchSize: clampInt(partial?.sunflowerBunchSize ?? current.sunflowerBunchSize, current.sunflowerBunchSize, 1, 100)
  };
  try {
    localStorage.setItem(MARKET_SETTINGS_KEY, JSON.stringify(next));
    localStorage.setItem('solyminx_bouquets_per_bundle', String(next.bouquetsPerBundle));
  } catch {}
  return next;
};

const TITLE_STOP_WORDS = new Set(['of', 'and', 'with', 'in', 'for']);

const toTitleCase = (str) =>
  String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word, idx) => {
      if (!word) return '';
      const lower = word.toLowerCase();
      if (idx > 0 && TITLE_STOP_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');

export const normalizeFlowerName = (rawName) => {
  let name = String(rawName || '').trim().replace(/\s+/g, ' ');
  if (!name) return '';

  // Remove parenthetical notes like "(Rose Lily)" only if trailing noise? Keep descriptive ones like (Rose Lily) clean
  const lower = name.toLowerCase();

  // Common Solyminx catalog aliases & singular/plural unification
  if (/^gypso(?:phila)?$/.test(lower)) return 'Gypsophila';
  if (/^baby'?s?\s*breath$/.test(lower)) return 'Gypsophila';
  if (/^tulips?$/.test(lower)) return 'Tulips';
  if (/^sunflowers?$/.test(lower)) return 'Sunflower';
  if (/^carnations?$/.test(lower)) return 'Carnation';
  if (/^gerberas?$/.test(lower)) return 'Gerbera';
  if (/^orchids?$/.test(lower)) return 'Orchids';
  if (/^greens?$/.test(lower) || lower === 'greenery') return 'Greens';
  if (/^chrysanthemums?$/.test(lower) || /^mums?$/.test(lower)) return 'Chrysanthemums';

  // Normalize trailing singular "chrysanthemum" -> "Chrysanthemums"
  name = name.replace(/\bchrysanthemum\b/gi, 'Chrysanthemums');
  name = name.replace(/\btulip\b/gi, 'Tulips');

  return toTitleCase(name);
};

export const getFlowerFamily = (flowerName) => {
  const lower = String(flowerName || '').toLowerCase();
  if (lower.includes('china rose')) return 'China Rose';
  if (lower.includes('local') && lower.includes('rose')) return 'Local Rose';
  if (lower.includes('rose')) return 'Rose';
  if (lower.includes('sunflower')) return 'Sunflower';
  if (lower.includes('tulip')) return 'Tulips';
  if (lower.includes('stargazer') || lower.includes('lily')) return 'Lily';
  if (lower.includes('carnation')) return 'Carnation';
  if (lower.includes('gerbera')) return 'Gerbera';
  if (lower.includes('chrysanthemum') || lower.includes('mum')) return 'Chrysanthemums (Mums)';
  if (lower.includes('lisianthus')) return 'Lisianthus';
  if (lower.includes('hydrangea')) return 'Hydrangea';
  if (lower.includes('gypso')) return 'Gypsophila';
  if (lower.includes('chamomile')) return 'Chamomile';
  if (lower.includes('aster')) return 'Aster';
  if (lower.includes('goldenrod')) return 'Goldenrod';
  if (lower.includes('eucalyptus')) return 'Eucalyptus';
  if (lower.includes('snapdragon')) return 'Snapdragon';
  if (lower.includes('statice')) return 'Statice';
  if (lower.includes('alstroemeria')) return 'Alstroemeria';
  if (lower.includes('orchid')) return 'Orchids';
  if (lower.includes('misty')) return 'Misty';
  if (lower.includes('green')) return 'Greens';
  return flowerName || 'Other';
};

const UNIT_NORMALIZE = {
  pc: 'pcs',
  pcs: 'pcs',
  piece: 'pcs',
  pieces: 'pcs',
  stem: 'stems',
  stems: 'stems',
  bud: 'buds',
  buds: 'buds',
  bundle: 'bundles',
  bundles: 'bundles',
  bunch: 'bunches',
  bunches: 'bunches'
};

export const parseFlowerSpec = (raw) => {
  const text = String(raw || '').trim();
  if (!text) return null;

  // Handle money-bouquet entries like "10 pcs Bills (₱150) with 1 fresh sunflower"
  if (/\bbills?\b/i.test(text)) {
    const withFlower = text.match(/with\s+(\d+)\s*(?:fresh\s+)?(.+)$/i);
    if (withFlower) {
      const name = normalizeFlowerName(withFlower[2]);
      return {
        qty: parseInt(withFlower[1], 10),
        unit: 'pcs',
        name,
        family: getFlowerFamily(name),
        hasQty: true
      };
    }
    return null;
  }

  // Skip non-flower wrap strings accidentally listed under fillers
  if (/\bwrap(?:per)?\b/i.test(text)) return null;

  // Match leading quantity + optional unit: "3 pcs Sunflower", "5pcs Red China Rose", "2 buds Stargazer Lily", "8 Sunflower"
  const match = text.match(/^(\d+(?:\.\d+)?)\s*(pcs?|pieces?|stems?|buds?|bundles?|bunches?)?\s+(.+)$/i);
  if (match) {
    const qty = parseFloat(match[1]);
    const rawUnit = (match[2] || 'pcs').toLowerCase();
    const unit = UNIT_NORMALIZE[rawUnit] || 'pcs';
    const name = normalizeFlowerName(match[3]);
    if (!name) return null;
    return {
      qty,
      unit,
      name,
      family: getFlowerFamily(name),
      hasQty: Number.isFinite(qty) && qty > 0
    };
  }

  const name = normalizeFlowerName(text);
  if (!name) return null;
  return {
    qty: null,
    unit: 'pcs',
    name,
    family: getFlowerFamily(name),
    hasQty: false
  };
};

// Market bunch/bundle size hints for main flowers (configurable via Settings)
const getBunchSize = (family, settings = DEFAULT_MARKET_BUNDLE_SETTINGS) => {
  switch (family) {
    case 'Local Rose':
    case 'China Rose':
    case 'Rose': {
      const size = settings.roseBunchSize || 24;
      return { size, label: `bunch (${size}s)` };
    }
    case 'Carnation':
    case 'Gerbera':
    case 'Tulips':
    case 'Lisianthus': {
      const size = settings.carnationBunchSize || 10;
      return { size, label: `bunch (${size}s)` };
    }
    case 'Sunflower': {
      const size = settings.sunflowerBunchSize || 10;
      return { size, label: `bunch (${size}s)` };
    }
    default:
      return null;
  }
};

export const formatMainFlowerQty = (totalQty, unit, family, settings = DEFAULT_MARKET_BUNDLE_SETTINGS) => {
  const rounded = Number.isInteger(totalQty) ? totalQty : Number(totalQty.toFixed(1));
  const base = `${rounded} ${unit}`;
  const bunch = getBunchSize(family, settings);
  if (!bunch || unit === 'bundles' || unit === 'bunches') return base;
  const bunches = Math.ceil(rounded / bunch.size);
  if (rounded >= bunch.size) {
    return `${base} (~${bunches} ${bunches > 1 ? `bunches of ${bunch.size}` : bunch.label})`;
  }
  return base;
};

const stripTrailingCount = (rawName) =>
  String(rawName || '')
    .trim()
    .replace(/\s*\(\d+\)\s*$/, '')
    .trim();

const extractTrailingParenNum = (rawName) => {
  const m = String(rawName || '').trim().match(/\((\d+)\)\s*$/);
  return m ? m[1] : null;
};

export const matchCatalogBouquet = (item, catalogBouquets = []) => {
  if (!item || !Array.isArray(catalogBouquets) || catalogBouquets.length === 0) return null;
  const rawName = typeof item === 'string' ? item : item.name || '';
  const catalogImage = typeof item === 'object' ? item.catalogImage : null;

  // 1. Exact image match (best for distinguishing variants with identical names like Veto Bouquet)
  if (catalogImage) {
    const byImage = catalogBouquets.find((b) => b && b.image && b.image === catalogImage);
    if (byImage) return byImage;
  }

  const baseName = stripTrailingCount(rawName).toLowerCase();
  const parenNum = extractTrailingParenNum(rawName);
  if (!baseName) return null;

  const sameName = catalogBouquets.filter(
    (b) => b && b.name && b.name.trim().toLowerCase() === baseName
  );
  if (sameName.length === 0) return null;

  // 2. Match variant number if catalog entry has `number`
  if (parenNum) {
    const byNum = sameName.find((b) => String(b.number || '').trim() === parenNum);
    if (byNum) return byNum;
  }

  // 3. Prefer a catalog entry that has numeric mainFlowers defined
  const withNumericMain = sameName.find((b) =>
    (b.mainFlowers || []).some((f) => parseFlowerSpec(f)?.hasQty)
  );
  return withNumericMain || sameName[0];
};

export const buildFlowerShoppingList = (orders = [], catalogBouquets = [], options = {}) => {
  const savedSettings = getMarketBundleSettings();
  const settings = {
    ...savedSettings,
    ...options,
    bouquetsPerBundle: Math.max(1, Number(options.bouquetsPerBundle ?? savedSettings.bouquetsPerBundle) || 5)
  };
  const bouquetsPerBundle = settings.bouquetsPerBundle;

  const mainMap = new Map(); // key: `${name.toLowerCase()}::${unit}`
  const fillerMap = new Map(); // key: name.toLowerCase()
  const manualCheck = []; // { orderId, order, customer, bouquetName, qty, reason }
  let totalBouquets = 0;

  for (const order of orders) {
    const orderId = order?.id || `${order?.customer || 'order'}-${order?.deliveryDate || ''}`;
    const orderItems = Array.isArray(order?.items) ? order.items : [];
    for (const item of orderItems) {
      const rawName = typeof item === 'string' ? item : item?.name || '';
      if (!rawName.trim()) continue;
      const qty = getItemQuantity(item);
      totalBouquets += qty;

      const matched = matchCatalogBouquet(item, catalogBouquets);
      if (!matched) {
        manualCheck.push({
          orderId,
          order,
          customer: order.customer || 'Unknown',
          bouquetName: rawName.trim(),
          qty,
          reason: 'Custom / not in catalog'
        });
        continue;
      }

      const mainSpecs = (matched.mainFlowers || []).map(parseFlowerSpec).filter(Boolean);
      const fillerSpecs = (matched.fillers || []).map(parseFlowerSpec).filter(Boolean);

      if (mainSpecs.length === 0 && fillerSpecs.length === 0) {
        manualCheck.push({
          orderId,
          order,
          customer: order.customer || 'Unknown',
          bouquetName: rawName.trim(),
          qty,
          reason: 'No flowers listed in catalog'
        });
        continue;
      }

      // Deduplicate identical main flower entries from multi-tier money bouquets (e.g., Matcha Bouquet)
      const seenMainInRecipe = new Set();
      let hasUnspecifiedMain = false;

      for (const spec of mainSpecs) {
        const dedupeKey = `${spec.name.toLowerCase()}::${spec.unit}`;
        if (seenMainInRecipe.has(dedupeKey)) continue;
        seenMainInRecipe.add(dedupeKey);

        if (spec.hasQty) {
          const existing = mainMap.get(dedupeKey) || {
            name: spec.name,
            family: spec.family,
            unit: spec.unit,
            totalQty: 0,
            bouquetCount: 0,
            orderIds: new Set(),
            orderRefs: [],
            sourcesMap: new Map()
          };
          const addedStems = spec.qty * qty;
          existing.totalQty += addedStems;
          existing.bouquetCount += qty;
          existing.orderIds.add(orderId);
          existing.orderRefs.push({
            orderId,
            order,
            customer: order.customer || 'Unknown',
            bouquetName: rawName.trim(),
            bouquets: qty,
            stems: addedStems
          });
          const srcKey = `${rawName.trim()}::${spec.qty}`;
          const prevSrc = existing.sourcesMap.get(srcKey) || {
            bouquetName: rawName.trim(),
            perBouquet: spec.qty,
            bouquets: 0,
            totalStems: 0
          };
          prevSrc.bouquets += qty;
          prevSrc.totalStems += addedStems;
          existing.sourcesMap.set(srcKey, prevSrc);
          mainMap.set(dedupeKey, existing);
        } else {
          hasUnspecifiedMain = true;
          const fKey = spec.name.toLowerCase();
          const existing = fillerMap.get(fKey) || {
            name: spec.name,
            family: spec.family,
            bouquetCount: 0,
            isUnspecifiedMain: true,
            orderIds: new Set(),
            orderRefs: [],
            sourcesMap: new Map()
          };
          existing.bouquetCount += qty;
          existing.orderIds.add(orderId);
          existing.orderRefs.push({
            orderId,
            order,
            customer: order.customer || 'Unknown',
            bouquetName: rawName.trim(),
            bouquets: qty
          });
          const prevCount = existing.sourcesMap.get(rawName.trim()) || 0;
          existing.sourcesMap.set(rawName.trim(), prevCount + qty);
          fillerMap.set(fKey, existing);
        }
      }

      if (hasUnspecifiedMain) {
        manualCheck.push({
          orderId,
          order,
          customer: order.customer || 'Unknown',
          bouquetName: rawName.trim(),
          qty,
          reason: 'Stem count not set in catalog'
        });
      }

      for (const spec of fillerSpecs) {
        const fKey = spec.name.toLowerCase();
        const existing = fillerMap.get(fKey) || {
          name: spec.name,
          family: spec.family,
          bouquetCount: 0,
          isUnspecifiedMain: false,
          orderIds: new Set(),
          orderRefs: [],
          sourcesMap: new Map()
        };
        existing.bouquetCount += qty;
        existing.orderIds.add(orderId);
        existing.orderRefs.push({
          orderId,
          order,
          customer: order.customer || 'Unknown',
          bouquetName: rawName.trim(),
          bouquets: qty
        });
        const prevCount = existing.sourcesMap.get(rawName.trim()) || 0;
        existing.sourcesMap.set(rawName.trim(), prevCount + qty);
        fillerMap.set(fKey, existing);
      }
    }
  }

  // Sort by (family, name) so colors stay SEPARATE but RIGHT NEXT TO EACH OTHER
  const byFamilyThenName = (a, b) => {
    const famCmp = a.family.localeCompare(b.family);
    if (famCmp !== 0) return famCmp;
    return a.name.localeCompare(b.name);
  };

  const mainFlowers = Array.from(mainMap.values())
    .sort(byFamilyThenName)
    .map(({ sourcesMap, orderIds, orderRefs, ...entry }) => {
      const sources = Array.from(sourcesMap.values());
      const breakdown = sources
        .map((s) => (s.bouquets > 1 ? `${s.bouquetName} (${s.perBouquet}×${s.bouquets})` : `${s.bouquetName} (${s.totalStems})`))
        .join(' + ');
      const bunch = getBunchSize(entry.family, settings);
      const suggestedBundles = bunch ? Math.max(1, Math.ceil(entry.totalQty / bunch.size)) : 1;
      return {
        ...entry,
        orderCount: orderIds.size,
        orderRefs,
        sources,
        breakdown,
        bunchSize: bunch?.size || null,
        suggestedBundles,
        displayQty: formatMainFlowerQty(entry.totalQty, entry.unit, entry.family, settings)
      };
    });

  const fillers = Array.from(fillerMap.values())
    .sort(byFamilyThenName)
    .map(({ sourcesMap, orderIds, orderRefs, ...entry }) => {
      const bundles = Math.max(1, Math.ceil(entry.bouquetCount / bouquetsPerBundle));
      const breakdown = Array.from(sourcesMap.entries())
        .map(([bName, cnt]) => (cnt > 1 ? `${bName} ×${cnt}` : bName))
        .join(', ');
      return {
        ...entry,
        orderCount: orderIds.size,
        orderRefs,
        bundles,
        suggestedBundles: bundles,
        breakdown,
        displayQty: `~${bundles} bundle${bundles > 1 ? 's' : ''} (${entry.bouquetCount} bouquet${entry.bouquetCount > 1 ? 's' : ''})`
      };
    });

  return {
    totalOrders: orders.length,
    totalBouquets,
    bouquetsPerBundle,
    settings,
    mainFlowers,
    fillers,
    manualCheck
  };
};

export const formatShoppingListText = (tally, dateLabel = '') => {
  const lines = [];
  lines.push(`🛒 SOLYMINX FLOWER MARKET LIST${dateLabel ? ` (${dateLabel})` : ''}`);
  lines.push(`📦 ${tally.totalOrders} order(s) • ${tally.totalBouquets} bouquet(s)`);
  lines.push('');

  if (tally.mainFlowers.length > 0) {
    lines.push('🌻 MAIN FLOWERS:');
    for (const f of tally.mainFlowers) {
      lines.push(`• ${f.name}: ${f.displayQty}`);
    }
    lines.push('');
  }

  if (tally.fillers.length > 0) {
    lines.push(`🌿 FILLERS & MUMS (1 bundle ≈ ${tally.bouquetsPerBundle} bouquets):`);
    for (const f of tally.fillers) {
      lines.push(`• ${f.name}: ${f.displayQty}`);
    }
    lines.push('');
  }

  if (tally.manualCheck.length > 0) {
    lines.push('⚠️ NEEDS MANUAL CHECK:');
    for (const m of tally.manualCheck) {
      lines.push(`• ${m.bouquetName} (×${m.qty}) — ${m.customer} [${m.reason}]`);
    }
  }

  return lines.join('\n').trim();
};
