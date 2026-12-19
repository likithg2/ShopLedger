const { test } = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  { id: 1001, coupon: '', items: [
    { name: 'Tea', hsn: '0902', price: 140, qty: 2 },
    { name: 'Dal', hsn: '0713', price: 165, qty: 2 }
  ], current: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 } },
  { id: 1002, coupon: 'SAVE10', items: [
    { name: 'Rice', hsn: '1006', price: 640, qty: 1 },
    { name: 'Oil', hsn: '1512', price: 190, qty: 2 }
  ], current: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 } },
  { id: 1004, coupon: 'SAVE10', items: [
    { name: 'Oil', hsn: '1508', price: 1120, qty: 2 }
  ], current: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 } },
  { id: 1008, coupon: '', items: [
    { name: 'Tea', hsn: '0902', price: 140, qty: 1 },
    { name: 'Sherbet', hsn: '2106', price: 180, qty: 2 }
  ], current: { subtotal: 500, discount: 0, tax: 90, total: 590 } }
];

for (const order of cases) {
  test((order.id === 1008 ? 'CURRENT BEHAVIOUR: ' : 'CHECKOUT MATCH: ') + 'invoice figures for #' + order.id, () => {
    const actual = invoice.computeInvoiceFigures(order);
    const checkout = pricing.computeTotals(order.items, order.coupon);
    assert.deepEqual(
      { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total },
      order.current
    );
    assert.equal(checkout.subtotal, actual.subtotal);
  });
}

test('invoice matches checkout totals and GST slabs', () => {
  for (const order of cases) {
    const actual = invoice.computeInvoiceFigures(order);
    const checkout = pricing.computeTotals(order.items, order.coupon);
    for (const key of ['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total']) {
      assert.equal(actual[key], checkout[key], '#' + order.id + ' ' + key);
    }
    assert.deepEqual(actual.rows.map(row => row.gstPercent),
      checkout.lines.map(line => line.gstPercent));
    assert.deepEqual(actual.rows.map(row => row.lineTax),
      checkout.lines.map(line => line.tax));
  }
});
