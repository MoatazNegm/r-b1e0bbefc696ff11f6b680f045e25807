import test from 'node:test';
import assert from 'node:assert/strict';
import { editLine } from '../route/lineEdit.js';

test('a line edit of a part that is not awarded stores what is sent', () => {
    const order = { items: [{ id: 'l1', components: [{ id: 'p1', status: 'NEW', unitCost: 5 }] }] };
    const r = editLine(order, 'l1', { components: [{ id: 'p1', status: 'NEW', unitCost: 7 }] });
    assert.equal(r.status, 200);
    assert.equal(order.items[0].components[0].unitCost, 7);
});
