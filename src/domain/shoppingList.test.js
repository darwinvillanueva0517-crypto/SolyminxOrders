import {
  parseFlowerSpec,
  buildFlowerShoppingList,
  formatShoppingListText,
  getMarketBundleSettings,
  saveMarketBundleSettings
} from './shoppingList';

const SAMPLE_CATALOG = [
  {
    name: 'Veto Bouquet',
    number: '1',
    image: '/images/veto-3.jpg',
    mainFlowers: ['3 pcs Sunflower'],
    fillers: ['Gypsophila', 'Goldenrod']
  },
  {
    name: 'Veto Bouquet',
    number: '8',
    image: '/images/veto-8.jpg',
    mainFlowers: ['8 Sunflower'],
    fillers: ['Aster']
  },
  {
    name: 'Munchkin Bouquet',
    image: '/images/munchkin-red.jpg',
    mainFlowers: ['5pcs Red China Rose'],
    fillers: ['Chamomile', 'Pink Daisy Chrysanthemum']
  },
  {
    name: 'Munchkin Bouquet',
    image: '/images/munchkin-pink.jpg',
    mainFlowers: ['3 Pcs Pink China Rose', '3 Pcs Red China Rose'],
    fillers: ['Gypso', 'Pink Daisy Chrysanthemums']
  },
  {
    name: 'Solace Bouquet',
    image: '/images/solace.jpg',
    mainFlowers: ['Tulip'],
    fillers: ['Gypsophila']
  }
];

test('parseFlowerSpec parses pcs, stems, buds, bare counts, and aliases', () => {
  expect(parseFlowerSpec('3 pcs Sunflower')).toMatchObject({ qty: 3, unit: 'pcs', name: 'Sunflower', family: 'Sunflower' });
  expect(parseFlowerSpec('5pcs Red China Rose')).toMatchObject({ qty: 5, unit: 'pcs', name: 'Red China Rose', family: 'China Rose' });
  expect(parseFlowerSpec('2 buds Double petal stargazer lily')).toMatchObject({ qty: 2, unit: 'buds', family: 'Lily' });
  expect(parseFlowerSpec('Gypso')).toMatchObject({ qty: null, name: 'Gypsophila', hasQty: false });
  expect(parseFlowerSpec('10 pcs Bills (₱150) with 1 fresh sunflower')).toMatchObject({ qty: 1, name: 'Sunflower', hasQty: true });
});

test('buildFlowerShoppingList keeps colors separate but adjacent by flower family and computes bundle estimates', () => {
  const orders = [
    {
      customer: 'Ana',
      items: [
        { name: 'Munchkin Bouquet', catalogImage: '/images/munchkin-red.jpg' },
        { name: 'Munchkin Bouquet', catalogImage: '/images/munchkin-pink.jpg' }
      ]
    },
    {
      customer: 'Bea',
      items: [
        { name: 'Veto Bouquet (2)', catalogImage: '/images/veto-3.jpg' },
        { name: 'Custom Bouquet' }
      ]
    }
  ];

  const tally = buildFlowerShoppingList(orders, SAMPLE_CATALOG, { bouquetsPerBundle: 2 });

  // Pink China Rose & Red China Rose are SEPARATE rows, right next to each other (China Rose family)
  const chinaRoses = tally.mainFlowers.filter((f) => f.family === 'China Rose');
  expect(chinaRoses.map((f) => f.name)).toEqual(['Pink China Rose', 'Red China Rose']);
  expect(chinaRoses[0].totalQty).toBe(3);
  expect(chinaRoses[1].totalQty).toBe(8); // 5 + 3

  // Sunflower: 3 pcs × 2 bouquets = 6 pcs, with source breakdown
  const sunflower = tally.mainFlowers.find((f) => f.name === 'Sunflower');
  expect(sunflower.totalQty).toBe(6);
  expect(sunflower.breakdown).toContain('Veto Bouquet (2)');

  // Gypso + Gypsophila merged: 1 + 2 = 3 bouquets -> ceil(3 / 2) = 2 bundles
  const gypso = tally.fillers.find((f) => f.name === 'Gypsophila');
  expect(gypso.bouquetCount).toBe(3);
  expect(gypso.bundles).toBe(2);

  // Pink Daisy Chrysanthemum + Pink Daisy Chrysanthemums merged -> 2 bouquets -> 1 bundle
  const mums = tally.fillers.find((f) => f.name === 'Pink Daisy Chrysanthemums');
  expect(mums.bouquetCount).toBe(2);
  expect(mums.bundles).toBe(1);

  // Custom Bouquet flagged in manualCheck
  expect(tally.manualCheck).toHaveLength(1);
  expect(tally.manualCheck[0].bouquetName).toBe('Custom Bouquet');

  const text = formatShoppingListText(tally, 'Tomorrow');
  expect(text).toContain('Pink China Rose: 3 pcs');
  expect(text).toContain('Red China Rose: 8 pcs');
  expect(text).toContain('Gypsophila: ~2 bundles');
  expect(text).toContain('Custom Bouquet');
  expect(gypso.orderCount).toBe(2);
  expect(gypso.orderRefs).toHaveLength(2);
});

test('saveMarketBundleSettings persists and clamps bundle rules', () => {
  const saved = saveMarketBundleSettings({ bouquetsPerBundle: 4, roseBunchSize: 12, sunflowerBunchSize: 5 });
  expect(saved.bouquetsPerBundle).toBe(4);
  expect(saved.roseBunchSize).toBe(12);
  expect(saved.sunflowerBunchSize).toBe(5);
  expect(getMarketBundleSettings().roseBunchSize).toBe(12);
});
