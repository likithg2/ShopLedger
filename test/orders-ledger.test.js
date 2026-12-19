const { test } = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderDb() {
  return { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };
}

function customerDb() {
  return {
    customers: [{ id: 1, name: 'Meera', openingBalance: 450,
      totalBilled: 1982.01, totalSettled: 1200, balance: 1232.01 }],
    settlements: [], nextSettlementId: 1
  };
}

test('CHRONOLOGICAL: default date order uses real dates', () => {
  assert.deepEqual(orders.list(orderDb()).map(o => o.id), [1, 2, 3]);
});

test('CHRONOLOGICAL: date picker range uses real dates', () => {
  assert.deepEqual(orders.list(orderDb(), {
    from: '2022-01-01', to: '2022-02-28'
  }).map(o => o.id), [2]);
});

test('CURRENT BEHAVIOUR: date normalization returns day-first strings', () => {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 28/12/2021 '), '28/12/2021');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement adds to totalSettled', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, 500);
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('NUMERIC: string settlement adds to totalSettled', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlements are rejected', () => {
  for (const amount of [0, -1]) {
    const db = customerDb();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.equal(db.settlements.length, 0);
  }
});

test('VALIDATION: nonnumeric string settlement is rejected', () => {
  const db = customerDb();
  assert.equal(ledger.recordSettlement(db, 1, 'abc').ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
});

test('orders sort and filter by chronological date', () => {
  assert.deepEqual(orders.list(orderDb()).map(o => o.id), [1, 2, 3]);
  assert.deepEqual(orders.list(orderDb(), {
    from: '2022-01-01', to: '2022-02-28'
  }).map(o => o.id), [2]);
});

test('settlements use numeric amounts and reject invalid values', () => {
  for (const amount of [500, '500']) {
    const db = customerDb();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, true);
    assert.equal(db.customers[0].totalSettled, 1700);
    assert.equal(db.customers[0].balance, 732.01);
  }
  for (const amount of [0, -1, 'abc', '', null, Infinity]) {
    const db = customerDb();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.equal(db.settlements.length, 0);
  }
});
