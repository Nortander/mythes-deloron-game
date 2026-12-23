// Choice prompts are plain text. Remove only numeric spans produced by the
// existing formatter; all other markup stays literal and is escaped by the caller.
export function plainChoicePrompt(value){return String(value??'').replace(/<strong\s+class=["']kv["']\s*>\s*([+−-]?\d+)\s*<\/strong>/gi,'$1');}
export function resolvedAutomaticFavor(cardId,result){return /^PRST0000(?:0[1-9]|1[0-4])$/.test(cardId)&&result?.handled===true&&result?.success===true;}
