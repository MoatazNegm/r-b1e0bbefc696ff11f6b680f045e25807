# awardedPartsKeepStored(storedItems, newItems) -> number  (the awarded-part rule)
- `storedItems`: stored lines (never changed). `newItems`: lines as sent; changed in place.
- Returns how many parts had a sent value replaced or removed that differed from the stored one and was not
  undefined, null or '' (a left-out field that is put back also counts). Returns 0 when `newItems` is not an array.
- The line edit passes one stored line and one sent record: `[line]`, `[{ id: line.id, components: body.components }]`.

Sample: stored part {id:'p1', status:'AWARDED', unitCost:50, taxPercent:14, supplierId:'s1'};
sent part {id:'p1', status:'RFP_SENT', unitCost:30, quantity:3}
-> part becomes {id:'p1', status:'AWARDED', unitCost:50, taxPercent:14, supplierId:'s1', quantity:3}, returns 1.
