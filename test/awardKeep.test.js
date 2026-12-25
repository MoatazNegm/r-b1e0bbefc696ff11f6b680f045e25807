import test from 'node:test';
import assert from 'node:assert/strict';
import { editLine } from '../route/lineEdit.js';
import { awardedPartsKeepStored } from '../shared/awardKeep.js';

const AWARD = { status: 'AWARDED', source: 'RFP', unitCost: 50, taxPercent: 14, supplierId: 's1', supplierName: 'Supplier One', awardId: 'a1' };
const FIELDS = Object.keys(AWARD);
const part = (over = {}) => ({ id: 'p1', description: 'Bolt', quantity: 2, ...AWARD, ...over });
const edit = (stored, components, orderOver = {}) => {
    const order = { ...orderOver, items: [{ id: 'l0', components: [] }, { id: 'l1', name: 'Line', components: stored }] };
    const r = editLine(order, 'l1', { components });
    assert.equal(r.status, 200);
    return order.items[1].components;
};

test('an old copy does not undo the award; the other fields apply', () => {
    const old = { id: 'p1', description: 'Bolt M8', quantity: 3, notes: 'n', status: 'RFP_SENT', unitCost: 30, taxPercent: 0 };
    assert.deepEqual(edit([part()], [old]), [{ ...old, ...AWARD }]);
});

test('no sent value of any award field gets through, one field at a time', () => {
    for (const f of FIELDS) {
        for (const v of [0, 30, '', null, undefined, 'text', '50', false, [], {}]) {
            const [p] = edit([part()], [part({ [f]: v, quantity: 9 })]);
            assert.deepEqual(p, part({ quantity: 9 }), `${f}=${JSON.stringify(v)}`);
        }
        const sent = part();
        delete sent[f];
        assert.deepEqual(edit([part()], [sent])[0], part(), `${f} left out`);
    }
});

test('it holds on every order, whatever its flags or margin', () => {
    for (const o of [{}, { status: 'LOGGED' }, { blanket: true, minMargin: 0 }, { status: 'FULFILLED', minMargin: 90 }])
        assert.equal(edit([part()], [part({ unitCost: 0, status: 'NEW' })], o)[0].unitCost, 50);
});

test('a field the stored part does not have is not added; stored empty values stay', () => {
    const stored = { id: 'p1', status: 'AWARDED', unitCost: 0, taxPercent: null, supplierName: '' };
    const [p] = edit([stored], [part({ unitCost: 70, quantity: 4 })]);
    assert.deepEqual(p, { ...stored, description: 'Bolt', quantity: 4 });
});

test('the stored status is compared without case and outer spaces, and kept as stored', () => {
    for (const status of ['awarded', ' Awarded ', 'AWARDED\n'])
        assert.deepEqual(edit([part({ status })], [part({ status: 'NEW', unitCost: 1 })])[0], part({ status }));
});

test('parts not stored as awarded are stored as sent', () => {
    for (const status of ['RFP_SENT', 'NOT AWARDED', 'AWARDED_X', '', null, undefined, 7]) {
        const sent = part({ unitCost: 1, supplierId: 's9' });
        assert.deepEqual(edit([part({ status })], [{ ...sent }])[0], sent);
    }
});

test('several parts, another order in the list: each keeps its own award', () => {
    const stored = [part({ id: 'n', status: 'NEW', unitCost: 5 }), part(), part({ id: 2, unitCost: 80, supplierId: 's2' })];
    const out = edit(stored, [{ id: '2', unitCost: 50 }, { id: 'n', unitCost: 6 }, { id: 'p1', unitCost: 80 }]);
    assert.deepEqual(out, [{ ...AWARD, id: '2', unitCost: 80, supplierId: 's2' }, { id: 'n', unitCost: 6 }, { ...AWARD, id: 'p1' }]);
});

test('parts without an id keep their own award when the list is reordered', () => {
    const a = { ...AWARD, description: 'A', unit: 'kg' };
    const b = { ...AWARD, description: 'B', unit: 'm', unitCost: 70, supplierId: 's2' };
    const out = edit([a, b], [{ description: 'B', unit: 'm', unitCost: 1 }, { description: 'A', unit: 'kg', unitCost: 2 }]);
    assert.deepEqual(out, [b, a]);
});

test('added parts and extra copies stay as sent; a part left out is not put back', () => {
    const added = { id: 'x', status: 'AWARDED', unitCost: 9 };
    const copy = { id: 'p1', unitCost: 3 };
    const out = edit([part(), part({ id: 'gone' })], [part({ unitCost: 1 }), copy, added, null]);
    assert.deepEqual(out, [part(), { id: 'p1', unitCost: 3 }, { id: 'x', status: 'AWARDED', unitCost: 9 }, null]);
});

test('a body without a components list behaves as before', () => {
    for (const body of [{ name: 'New' }, {}, null, undefined, { components: null }, { components: 'x' }]) {
        const line = { id: 'l1', name: 'Line', components: [part()] };
        const order = { items: [line] };
        assert.equal(editLine(order, 'l1', body).status, 200);
        assert.deepEqual(order.items[0], { ...line, ...body });
    }
});

test('a line id in the body does not get round the rule', () => {
    const order = { items: [{ id: 'l1', components: [part()] }] };
    editLine(order, 'l1', { id: 'other', components: [part({ unitCost: 1 })] });
    assert.equal(order.items[0].components[0].unitCost, 50);
});

test('the count: replaced, removed and put-back values, once per part; empty and equal values do not count', () => {
    const count = (stored, sent) => awardedPartsKeepStored([{ id: 'l', components: stored }], [{ id: 'l', components: sent }]);
    assert.equal(count([part()], [part({ quantity: 8 })]), 0);
    assert.equal(count([part()], [part({ unitCost: 0, status: 'NEW' })]), 1);
    for (const v of [undefined, null, '']) assert.equal(count([part()], [part({ unitCost: v })]), 0);
    assert.equal(count([part()], [{ id: 'p1' }]), 1);
    assert.equal(count([{ id: 'p1', status: 'AWARDED' }], [{ id: 'p1', status: 'AWARDED', supplierId: 's3' }]), 1);
    assert.equal(count([{ id: 'p1', status: 'AWARDED' }], [{ id: 'p1', status: 'AWARDED', supplierId: '' }]), 0);
    assert.equal(count([part(), part({ id: 'p2' })], [part({ unitCost: 1 }), part({ id: 'p2', taxPercent: 5 })]), 2);
    assert.equal(count([part({ status: 'NEW' })], [part({ unitCost: 1 })]), 0);
    for (const bad of [undefined, null, {}, 'x']) assert.equal(awardedPartsKeepStored([], bad), 0);
    assert.equal(awardedPartsKeepStored(null, [{ id: 'l', components: [part()] }]), 0);
});

test('the stored lines are never changed', () => {
    const stored = [{ id: 'l', components: [part()] }];
    const before = structuredClone(stored);
    awardedPartsKeepStored(stored, [{ id: 'l', components: [{ id: 'p1', unitCost: 1 }] }]);
    assert.deepEqual(stored, before);
});
