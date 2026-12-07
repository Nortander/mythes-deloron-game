
// Existing Rohen dependencies that still used the legacy resource checker.
// Structured equivalents of the unchanged source rules, shared by display and real payment.
export const P7_DEPENDENCY_COSTS=Object.freeze({
 B000012:{total:4,minimum:{nourriture:2}},B000013:{total:4,minimum:{nourriture:2}},B000014:{total:4,minimum:{nourriture:2}},
 DIV000005:{total:3,pool:['aria','pierre']},DIV000012:{total:8,minimum:{nourriture:5}},DIV000013:{total:3,minimum:{bois:1,nourriture:1}},
 S000031:{total:8,pool:['aria','selene','soul','lenya']}
});
export function structuredDependencyCost(id,allResources){const rule=P7_DEPENDENCY_COSTS[id];if(!rule)return null;return {total:rule.total,allowedForTotal:rule.pool?[...rule.pool]:[...allResources],requirements:rule.pool?[{kind:'compatiblePool',resources:[...rule.pool],requiredAmount:rule.total,amount:rule.total}]:Object.entries(rule.minimum).map(([resource,amount])=>({kind:'minimum',resource,amount})),conditions:[]};}
