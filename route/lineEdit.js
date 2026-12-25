// Stand-in for the line edit of an awarded or any other line. Sign-in, permissions and the other checks run before this.
import { awardedPartsKeepStored } from '../shared/awardKeep.js';

export const editLine = (order, itemId, body) => {
    const items = Array.isArray(order.items) ? order.items : [];
    const at = items.findIndex(it => it.id === itemId);
    if (at === -1) return { status: 404, body: { error: 'line not found' } };
    const oldItem = items[at];
    // Awarded-part rule: a part stored as awarded keeps its award, whatever was sent.
    awardedPartsKeepStored([oldItem], [{ id: oldItem.id, components: body?.components }]);
    items[at] = { ...oldItem, ...body };
    return { status: 200, body: order };
};
