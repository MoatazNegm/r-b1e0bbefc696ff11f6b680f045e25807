# pairParts(storedItems, newItems, skipFields) (used by the awarded-part rule; exists already, do not edit)
Returns { sentLines:[{x,i}], lineOf: Map(sentLine -> storedLine), partOf: Map(sentPart -> storedPart),
entries(array) -> [{x,i}] of the object entries }. Lines pair by `id`; parts by `id` (parts without id among
themselves), each stored part to at most one sent part. Pass `SKIP_IN_SCORE` as skipFields.
Example: const { sentLines, partOf, entries } = pairParts(storedItems, newItems, SKIP_IN_SCORE);
sentLines.forEach(({ x }) => entries(x.components).forEach(({ x: part }) => { const stored = partOf.get(part); }));
