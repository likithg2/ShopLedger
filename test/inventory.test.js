const { test } = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product() {
  return { id: 1, sku: 'P1', name: 'Rice', hsn: '1006', price: 100, stock: 4, reserved: 3 };
}

function line(p, qty) {
  return { id: p.id, sku: p.sku, name: p.name, hsn: p.hsn, price: p.price, qty };
}

test('one sellable unit accepts qty 1 and rejects 2 and 0', () => {
  const p = product();
  assert.equal(inventory.getSellableStock(p), 1);
  for (const qty of [2, 0]) {
    assert.equal(inventory.check([p], [line(p, qty)]).ok, false);
  }
  assert.equal(inventory.check([p], [line(p, 1)]).ok, true);
});

test('cancellation restores stock without changing reservations', () => {
  const p = { ...product(), reserved: 1 };
  const items = [line(p, 2)];
  const db = { products: [p], orders: [{ id: 10, status: 'pending', items }] };
  const snapshot = () => [p.stock, p.reserved];
  assert.deepEqual(snapshot(), [4, 1]);
  inventory.reserve(db.products, items);
  assert.deepEqual(snapshot(), [2, 1]);
  assert.equal(orders.cancel(db, 10).ok, true);
  assert.equal(db.orders[0].status, 'cancelled');
  assert.deepEqual(snapshot(), [4, 1]);
  assert.equal(orders.cancel(db, 10).ok, false);
  assert.deepEqual(snapshot(), [4, 1]);
});

test('stock check accepts exactly sellable units and rejects excess', () => {
  const p = product();
  assert.equal(inventory.check([p], [line(p, 1)]).ok, true);
  assert.equal(inventory.check([p], [line(p, 2)]).ok, false);
  assert.equal(inventory.check([p], [line(p, 0)]).ok, false);
  assert.equal(inventory.check([p], [line(p, 1), line(p, 1)]).ok, false);
});

test('cancellation restores stock exactly once', () => {
  const p = { ...product(), reserved: 1 };
  const items = [line(p, 2)];
  const db = { products: [p], orders: [{ id: 10, status: 'pending', items }] };
  inventory.reserve(db.products, items);
  assert.deepEqual([p.stock, p.reserved], [2, 1]);
  assert.equal(orders.cancel(db, 10).ok, true);
  assert.deepEqual([p.stock, p.reserved], [4, 1]);
  assert.equal(orders.cancel(db, 10).ok, false);
  assert.deepEqual([p.stock, p.reserved], [4, 1]);
});
