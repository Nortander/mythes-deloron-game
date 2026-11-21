// One native SVG pointer for Collection and the existing settings preview.
export function cursorValue(level){
  const size=16+(level-1)*4;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${Math.round(size*4/3)}" viewBox="0 0 24 32"><path d="M3 2V26L9 21L15 31L19 29L13 19H23Z" fill="#fff0ce" stroke="#201809" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 9V20L10 17H16Z" fill="#c8a84b"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${Math.round(size/8)} ${Math.round(size/12)}, auto`;
}
