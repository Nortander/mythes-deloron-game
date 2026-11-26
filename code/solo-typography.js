// Presentation only: preserve the original pseudo, including literal markup and graphemes.
export function renderProfileCaption(target,pseudo){
  const graphemes=[...new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(pseudo)].map(x=>x.segment);
  const lastWord=pseudo.match(/\S+\s*$/u)?.[0]||pseudo;
  const wordLength=[...new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(lastWord)].length;
  const tailLength=Math.min(graphemes.length,wordLength<=12?Math.max(1,wordLength):6);
  const tail=document.createElement('span');tail.className='profile-caption-tail';
  tail.textContent=graphemes.slice(-tailLength).join('')+'\u00a0»)';
  target.replaceChildren(document.createTextNode('(Profil de «\u00a0'+graphemes.slice(0,-tailLength).join('')),tail);
}
