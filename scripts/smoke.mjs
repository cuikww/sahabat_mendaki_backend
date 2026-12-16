// Mutates data: run against a local API, then `npm run seed -- --reset`.
const B = process.env.API_URL ?? 'http://localhost:5000';
const j = async (method, path, body, token) => {
  const r = await fetch(B + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const t = await r.text(); let d; try { d = JSON.parse(t) } catch { d = t }
  return { s: r.status, d };
};
const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) process.exitCode = 1; };
const login = async (e) => (await j('POST', '/auth/login', { email: e, password: 'mendaki2026' })).d;

const h = await j('GET', '/'); ok(h.s === 200, `health ${h.s} ${JSON.stringify(h.d)}`);
const kevin = await login('kevin@demo.sahabatmendaki.id'); ok(kevin.user?.fullName === 'Kevin Hartono', 'login returns user');
const bad = await j('POST', '/auth/login', { email: 'kevin@demo.sahabatmendaki.id', password: 'x' }); ok(bad.s === 401, 'wrong password 401');

const gear = (await j('GET', '/search?type=gear&limit=50')).d.data;
const head = gear.find((g) => g.name.startsWith('Headlamp'));
const boots = gear.find((g) => g.name.startsWith('Sepatu'));
ok(gear.length === 13 && head, `13 gear items listed`);

const over = await j('POST', '/bookings', { itemType: 'gear', itemId: head.id, startDate: '2027-02-01', endDate: '2027-02-02', quantity: 11 }, kevin.access_token);
ok(over.s === 400, `overbook rejected: ${over.d.message}`);
const noVar = await j('POST', '/bookings', { itemType: 'gear', itemId: boots.id, startDate: '2027-02-01', endDate: '2027-02-02', quantity: 1 }, kevin.access_token);
ok(noVar.s === 400, `missing variant rejected: ${noVar.d.message}`);
const past = await j('POST', '/bookings', { itemType: 'gear', itemId: head.id, startDate: '2020-01-01', endDate: '2020-01-02' }, kevin.access_token);
ok(past.s === 400, `past date rejected`);

const nb = await j('POST', '/bookings', { itemType: 'gear', itemId: head.id, startDate: '2027-02-01', endDate: '2027-02-03', quantity: 2 }, kevin.access_token);
ok(nb.s === 201 && nb.d.totalAmount === 60000 && nb.d.payment.status === 'AWAITING_TRANSFER', `create booking 3d x2 = ${nb.d.totalAmount}, transfer ${nb.d.payment?.transferAmount}`);
ok(nb.d.payment.transferAmount - nb.d.payment.amount === nb.d.payment.uniqueCode, 'unique code added');
ok(nb.d.provider && nb.d.provider.phoneNumber === null, 'provider phone hidden before verification');

const fake = await j('POST', `/bookings/${nb.d.id}/payment/proof`, { proofUrl: 'https://evil.example/x.jpg', senderBankName: 'BCA', senderAccountName: 'KEVIN', transferDate: '2026-12-16' }, kevin.access_token);
ok(fake.s === 400, `foreign proof url rejected: ${fake.d.message}`);

const andika = await login('andika@demo.sahabatmendaki.id');
const peek = await j('GET', `/bookings/${nb.d.id}`, null, andika.access_token);
ok(peek.s === 404, 'other customer cannot read booking');
const cust = await j('GET', '/bookings/incoming', null, andika.access_token);
ok(cust.s === 403, 'customer cannot list incoming');

const lalu = await login('lalu.zulkarnain@demo.sahabatmendaki.id');
const queue = (await j('GET', '/bookings/incoming?status=WAITING_VERIFICATION', null, lalu.access_token)).d;
ok(queue.length === 1 && queue[0].customer.fullName === 'Sarah Wijaya', `guide queue has Sarah's proof`);
const ver = await j('POST', `/bookings/${queue[0].id}/payment/verify`, null, lalu.access_token);
ok(ver.d.status === 'CONFIRMED' && ver.d.payment.status === 'VERIFIED', 'verify confirms booking');
const again = await j('POST', `/bookings/${queue[0].id}/payment/reject`, { reason: 'x' }, lalu.access_token);
ok(again.s === 400, 'cannot reject a verified payment');
const sarah = await login('sarah@demo.sahabatmendaki.id');
const sv = (await j('GET', `/bookings/${queue[0].id}`, null, sarah.access_token)).d;
ok(sv.provider.phoneNumber === '+6281200001101', 'provider phone revealed after verification');
const wrongProv = await j('POST', `/bookings/${nb.d.id}/payment/verify`, null, lalu.access_token);
ok(wrongProv.s === 404, 'other provider cannot touch booking');

const cf = (await j('GET', '/bookings/cashflow', null, lalu.access_token)).d;
ok(cf.totalRevenue === 3850000 * 2 && cf.monthly.length === 6, `cashflow revenue ${cf.totalRevenue}`);

const cancel = await j('POST', `/bookings/${nb.d.id}/cancel`, null, kevin.access_token);
ok(cancel.d.status === 'CANCELLED' && cancel.d.payment.status === 'CANCELLED', 'customer cancels pending');

const svc = (await j('GET', `/services/${queue[0].itemId}`)).d;
ok(!JSON.stringify(svc).includes('@') && !JSON.stringify(svc).includes('bankAccount'), 'public service hides email/bank');
const rv = (await j('GET', `/reviews/service/${queue[0].itemId}`)).d;
ok(rv.length >= 1 && !JSON.stringify(rv).includes('@'), `public reviews (${rv.length}) hide email`);
const up = await j('POST', '/uploads/sign', { folder: 'proofs', contentType: 'image/jpeg' }, kevin.access_token);
ok(up.s === 503, `upload sign without key -> ${up.s}`);
const anon = await j('GET', '/bookings');
ok(anon.s === 401, 'bookings require auth');

