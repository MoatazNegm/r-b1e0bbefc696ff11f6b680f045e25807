// Stub of the existing pairing helper (awarded-part task). Do not edit: see contracts/pairParts.md.

const isObjPart = (c) => c != null && typeof c === 'object' && !Array.isArray(c);
const partIdKey = (c) => (c.id !== undefined && c.id !== null && c.id !== '') ? 'id:' + String(c.id) : null;
const ownPF = (o, f) => Object.prototype.hasOwnProperty.call(o, f);
const pairSentToStored = (storedItems, newItems, skip) => {
    const sItems = Array.isArray(storedItems) ? storedItems : [];
    const own = ownPF;
    const lineKey = (it) => (it.id !== undefined && it.id !== null && it.id !== '') ? String(it.id) : null;
    const sameJ = (a, b) => a === b || (a !== null && b !== null && typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b));
    const score = (s, x) => Object.keys(s).reduce((n, f) => n + ((f !== 'components' && !skip.includes(f) && own(x, f) && sameJ(s[f], x[f])) ? 1 : 0), 0);
    const entries = (arr) => (Array.isArray(arr) ? arr : []).map((x, i) => ({ x, i })).filter(e => isObjPart(e.x));
    const pickAll = (sList, candsOf, used, onPair) => {
        const all = [];
        sList.forEach(({ x: s, i: si }, so) => candsOf(s).forEach(({ x, i }) => { if (!used.has(x)) all.push({ s, x, v: score(s, x) * 2 + (i === si ? 1 : 0), so, xi: i }); }));
        all.sort((a, b) => (b.v - a.v) || (a.so - b.so) || (a.xi - b.xi));
        const done = new Set();
        all.forEach(p => { if (done.has(p.s) || used.has(p.x)) return; done.add(p.s); used.add(p.x); onPair(p.x, p.s); });
    };
    const sentLines = entries(newItems);
    const lineOf = new Map(), pairedLines = new Set(), usedSentLines = new Set();
    pickAll(entries(sItems).filter(e => lineKey(e.x) !== null), (sl) => sentLines.filter(e => lineKey(e.x) === lineKey(sl)), usedSentLines, (x, sl) => { pairedLines.add(sl); lineOf.set(x, sl); });
    sentLines.forEach(({ x, i }) => {
        if (lineKey(x) !== null || lineOf.has(x)) return;
        const sl = sItems[i];
        if (isObjPart(sl) && lineKey(sl) === null && !pairedLines.has(sl)) { pairedLines.add(sl); lineOf.set(x, sl); }
    });
    const partOf = new Map(), usedSentParts = new Set(), pairedParts = new Set();
    const pair = (x, sp) => { usedSentParts.add(x); pairedParts.add(sp); partOf.set(x, sp); };
    lineOf.forEach((sl, xl) => {
        const cands = entries(xl.components);
        pickAll(entries(sl.components), (sp) => { const k = partIdKey(sp); return cands.filter(e => (k ? partIdKey(e.x) === k : !partIdKey(e.x))); }, usedSentParts, pair);
    });
    const allSent = sentLines.flatMap(e => entries(e.x.components));
    const leftStored = sItems.flatMap(sl => entries(isObjPart(sl) ? sl.components : null)).filter(({ x: sp }) => partIdKey(sp) && !pairedParts.has(sp)).map(({ x }) => ({ x, i: -1 }));
    pickAll(leftStored, (sp) => allSent.filter(e => partIdKey(e.x) === partIdKey(sp)), usedSentParts, pair);
    return { sentLines, lineOf, partOf, entries };
};

export { pairSentToStored as pairParts, partIdKey, isObjPart };
export const SKIP_IN_SCORE = ['allocatedQty', 'isExtension', 'forStock', 'originalQuantity', 'splitFromExtensionPo', 'poReleasedQty', 'keptNoPo', 'poNumber', 'sendPoId'];
