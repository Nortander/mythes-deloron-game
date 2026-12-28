export const formatStatisticsNumber=n=>Number.isFinite(n)?new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(Math.ceil(n)):'—';
export const formatStatisticsPercent=(n,d)=>d>0?formatStatisticsNumber(n*100/d)+' %':'—';
