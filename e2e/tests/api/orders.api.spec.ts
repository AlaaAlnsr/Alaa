import { test, expect } from '@playwright/test';

// STUDENT_ID: غيّرها لرقمك الجامعي
const STUDENT_ID = '202310573';

test.describe(`Orders API (${STUDENT_ID})`, () => {

  test('valid request returns 201 with id, status and total', async ({ request }) => {
    const res = await request.post('/api/orders', {
      data: { customerId: 'C-1', quantity: 2, unitPrice: 30 },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.id).toBeTruthy();
    expect(body.status).toBe('PAID');
    expect(body.total).toBe(60);
  });

  test('discount applies above 100', async ({ request }) => {
    const res = await request.post('/api/orders', {
      data: { customerId: 'C-1', quantity: 6, unitPrice: 20 },
    });
    expect(res.status()).toBe(201);
    expect((await res.json()).total).toBeCloseTo(108, 2);
  });

  test('no discount at exactly 100', async ({ request }) => {
    const res = await request.post('/api/orders', {
      data: { customerId: 'C-1', quantity: 5, unitPrice: 20 },
    });
    expect((await res.json()).total).toBe(100);
  });

  test('empty customer id returns 400', async ({ request }) => {
    const res = await request.post('/api/orders', {
      data: { customerId: '', quantity: 2, unitPrice: 30 },
    });
    expect(res.status()).toBe(400);
  });

  test('quantity zero returns 400', async ({ request }) => {
    const res = await request.post('/api/orders', {
      data: { customerId: 'C-1', quantity: 0, unitPrice: 30 },
    });
    expect(res.status()).toBe(400);
  });

  test('unknown order id returns 404', async ({ request }) => {
    const res = await request.get('/api/orders/does-not-exist');
    expect(res.status()).toBe(404);
  });

  test('created order can be read back', async ({ request }) => {
    const created = await request.post('/api/orders', {
      data: { customerId: 'C-9', quantity: 3, unitPrice: 10 },
    });
    const order = await created.json();

    const res = await request.get(`/api/orders/${order.id}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.id).toBe(order.id);
    expect(body.customerId).toBe('C-9');
    expect(body.total).toBe(30);
  });
});