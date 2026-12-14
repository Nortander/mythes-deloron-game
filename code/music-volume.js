// Shared by the existing music control and the profile settings preview.
(() => {
let preferred = 35, duck = 1;
window.EloronMusicVolume = Object.freeze({
  get preferred() { return preferred; },
  setDuck(value) { duck = value ? .65 : 1; if(window.EloronMatchMusic?.audio)this.apply(window.EloronMatchMusic.audio,preferred); },
  remember(percent) { if (Number.isFinite(Number(percent))) preferred = Math.min(100,Math.max(0,Number(percent))); },
  apply(audio, percent) {
    const value = Math.min(100, Math.max(0, Number(percent)));
    if (!Number.isFinite(value)) return;
    if (audio) audio.volume = value / 100 * duck;
  }
});
})();
