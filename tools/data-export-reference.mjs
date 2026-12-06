// Catalogue exports may use the two dated spellings supplied by the designer.
export function parseCatalogueExportDate(name,{prefix,suffix='.xlsx'}){
  if(typeof name!=='string'||!name.startsWith(prefix)||!name.endsWith(suffix))return null;
  const value=name.slice(prefix.length,-suffix.length);
  const iso=value.match(/^(\d{4})-(\d{2})-(\d{2})$/),french=value.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if(!iso&&!french)return null;
  const date=iso?iso.slice(1).join('-'):[french[3],french[2],french[1]].join('-');
  const parsed=new Date(date+'T00:00:00.000Z');return Number.isFinite(parsed.valueOf())&&parsed.toISOString().slice(0,10)===date?date:null;
}
export function assertUniqueExportDates(exports){const seen=new Set();for(const item of exports){if(seen.has(item.date))throw Error('DUPLICATE_EXPORT_DATE: '+item.date);seen.add(item.date);}return exports;}
