# Task (critical, money): a line edit from an old copy must not undo an award

A record ("order") has lines (`order.items`), a line has parts (`line.components`). A part whose stored `status` is
`AWARDED` holds the agreed cost (`unitCost`) and tax (`taxPercent`); a purchase order is later issued at that cost.

## The fault (reproduce it first)
`route/lineEdit.js` stands in for the line edit: it merges the sent body over the stored line. A client holding an
old copy of the line sends it back, and the merge stores it for an awarded part: an earlier cost of 30 goes back over
the awarded 50, a cost of 0 is stored as 0, the old status returns (the award is lost) while or instead of the cost.
Write a test that shows this before you change anything.

## Required
A line edit never changes the award of a part that is stored as awarded. For every such part that stays in the sent
list, on EVERY order (no flag or margin condition) and for ANY sent value (another number, 0, '', null, text, or the
field left out), these fields end up exactly as stored:
`status`, `source`, `unitCost`, `taxPercent`, `supplierId`, `supplierName`, `awardId`.
- A field the stored part does not have is not added by the edit (e.g. an awarded part with no supplier gets none).
- Only these fields. Every other field of the part (quantity, description, unit, notes, ...) is taken as sent.
- "Stored as awarded" = the stored status, compared without case and outer spaces. What is sent does not matter.
- Parts not stored as awarded are untouched, whatever is sent (other rules handle them; do not add rules for them).
- A part the request adds, or an extra copy of a part id, is left as sent (other rules judge it).
- A part left out of the list is out of scope (do not put it back).
- A body with no `components` list behaves as today.
- The edit is not refused because of these fields: the stored values are kept and the rest of the edit applies.
- The award may sit anywhere in the list: pair sent parts to stored parts with `pairParts` (see contracts), never by
  position alone. Parts without an id and several parts in one line must each keep their own award.

## What to write
1. `shared/awardKeep.js`: `awardedPartsKeepStored(storedItems, newItems)` (see `contracts/awardKeep.md`).
2. `route/lineEdit.js`: call it at the marked place. Keep that call one line.
3. Tests in `test/` for the above. Do not edit `shared/pairParts.js`.

Success: `node --test test/*.test.js` passes, and the hidden checks of the rules above pass. Use made-up data only.
