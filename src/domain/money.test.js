import { money, calculateOrderTotal, getReceiptAmounts, calculateBalance, applyPayment, buildExpense } from './money';

test('delivery is included exactly once in the grand total', () => {
  const total = calculateOrderTotal([{ price: '1000' }], '100');
  expect(total).toBe(1100);
  expect(getReceiptAmounts({ total, deliveryFee: 100, balance: 550 }))
    .toEqual({ subtotal: 1000, deliveryFee: 100, total: 1100, paid: 550, balance: 550 });
});

test.each([0, '', undefined])('receipt without delivery (%s)', deliveryFee => {
  expect(getReceiptAmounts({ total: '1000', deliveryFee, balance: 0 }).paid).toBe(1000);
});

test('manual totals and legacy string totals are honored, not reconstructed from catalog prices', () => {
  expect(getReceiptAmounts({ total: '950', deliveryFee: '100', items: [{ price: 1000 }] }).subtotal).toBe(850);
});

test('money is rounded to cents and never NaN', () => {
  expect(calculateOrderTotal([{ price: 0.1 }, { price: 0.2 }], 0.1)).toBe(0.4);
  expect(money('invalid')).toBe(0);
});

test.each([
  [{ total: 1100, amountReceived: '', payment: 'Downpayment' }, 550],
  [{ total: 1100, amountReceived: undefined, payment: 'Downpayment' }, 550],
  [{ total: 1100, amountReceived: 200, payment: 'Downpayment' }, 900],
  [{ total: 1100, amountReceived: 0, payment: 'Downpayment' }, 1100],
  [{ total: 1100, amountReceived: 200, payment: 'Fully Paid' }, 0]
])('balance calculation %#', (input, expected) => expect(calculateBalance(input)).toBe(expected));

test('partial and full payments keep received amount consistent and preserve reversal fields', () => {
  const order = { total: 1100, balance: 550, payment: 'Downpayment' };
  expect(applyPayment(order, 200)).toEqual({ balance: 350, payment: 'Downpayment', amountReceived: 750,
    previousBalance: 550, previousPayment: 'Downpayment' });
  expect(applyPayment(order, 550).payment).toBe('Fully Paid');
});

test.each([-1, 0, 551, 'invalid', Infinity])('reject invalid payments (%s)', amount => {
  expect(() => applyPayment({ total: 1100, balance: 550 }, amount)).toThrow();
});

test('expense uses amount/description arguments and a finite number', () => {
  expect(buildExpense('500.25', ' Flowers ')).toMatchObject({ amount: 500.25, description: 'Flowers' });
});

test.each([{}, { amount: 500 }, '', 0, -5, NaN, Infinity, '500abc'])('reject malformed expense (%s)', amount => {
  expect(() => buildExpense(amount, 'Flowers')).toThrow();
});

test('expense description cannot be missing', () => expect(() => buildExpense(500)).toThrow());
