// Keeps the award of an awarded part on a line edit: the stored values win over whatever was sent (see TASK.md).
import { pairParts, SKIP_IN_SCORE } from './pairParts.js';

const AWARD_FIELDS = ['status', 'source', 'unitCost', 'taxPercent', 'supplierId', 'supplierName', 'awardId'];
const own = (o, f) => Object.prototype.hasOwnProperty.call(o, f);
const isAwarded = (part) => typeof part.status === 'string' && part.status.trim().toUpperCase() === 'AWARDED';
const isEmpty = (v) => v === undefined || v === null || v === '';

// Puts one award field of a sent part back as stored; true when that counts as a change (contracts/awardKeep.md).
const keepField = (stored, part, field) => {
    const wasSent = own(part, field);
    const sent = part[field];
    if (!own(stored, field)) {
        if (wasSent) delete part[field];
        return wasSent && !isEmpty(sent);
    }
    part[field] = stored[field];
    return !wasSent || (sent !== stored[field] && !isEmpty(sent));
};

export const awardedPartsKeepStored = (storedItems, newItems) => {
    if (!Array.isArray(newItems)) return 0;
    const { sentLines, partOf, entries } = pairParts(storedItems, newItems, SKIP_IN_SCORE);
    let kept = 0;
    sentLines.forEach(({ x: line }) => entries(line.components).forEach(({ x: part }) => {
        const stored = partOf.get(part);
        if (!stored || !isAwarded(stored)) return;
        if (AWARD_FIELDS.filter(f => keepField(stored, part, f)).length > 0) kept++;
    }));
    return kept;
};
