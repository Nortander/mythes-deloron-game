// Shared by the existing music control and the profile settings preview.
(() => {
let preferred = 35;
window.EloronMusicVolume = Object.freeze({
  get preferred() { return preferred; },
  remember(percent) { if (Number.isFinite(Number(percent))) preferred = Math.min(100,Math.max(0,Number(percent))); },
  apply(audio, percent) {
    const value = Math.min(100, Math.max(0, Number(percent)));
    if (!Number.isFinite(value)) return;
    if (audio) audio.volume = value / 100;
  }
});
})();
