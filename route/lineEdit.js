// Stand-in for the line edit of an awarded or any other line. Sign-in, permissions and the other checks run before this.
export const editLine = (order, itemId, body) => {
    const items = Array.isArray(order.items) ? order.items : [];
    const at = items.findIndex(it => it.id === itemId);
    if (at === -1) return { status: 404, body: { error: 'line not found' } };
    const oldItem = items[at];
    // AWARDED-PART RULE: call it here (body.components may be absent).
    items[at] = { ...oldItem, ...body };
    return { status: 200, body: order };
};
