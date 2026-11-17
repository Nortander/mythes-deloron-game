// Optional additions to the existing profile settings. Reading defaults never writes storage.
export const DEFAULT_SETTINGS = Object.freeze({
  musicVolume:35, masterVolume:100, musicEnabled:true, effectsEnabled:true, effectsVolume:50,
  difficulty:'novice', favors:true, turnSeconds:0, turnLimit:0,
  interfaceScale:100, textScale:100, brightness:100, gamma:50,
  animationDurationMs:500, messageDurationMs:500, cursorSize:5
});
const integer=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
const checks={
  musicVolume:v=>integer(v,0,100), masterVolume:v=>integer(v,0,100),
  musicEnabled:v=>typeof v==='boolean', effectsEnabled:v=>typeof v==='boolean', effectsVolume:v=>integer(v,0,100),
  difficulty:v=>['novice','adept','master','circle'].includes(v), favors:v=>typeof v==='boolean',
  turnSeconds:v=>[0,30,45,60,90,120].includes(v), turnLimit:v=>[0,30,60].includes(v),
  interfaceScale:v=>integer(v,75,150), textScale:v=>integer(v,100,150),
  brightness:v=>integer(v,0,100), gamma:v=>integer(v,0,100),
  animationDurationMs:v=>[500,1000,1500,2000].includes(v), messageDurationMs:v=>[500,1000,1500,2000].includes(v), cursorSize:v=>integer(v,1,10)
};
export function validStoredSettings(settings){
  return settings!==null&&typeof settings==='object'&&!Array.isArray(settings)&&checks.musicVolume(settings.musicVolume)
    &&Object.entries(checks).every(([key,check])=>!Object.hasOwn(settings,key)||check(settings[key]));
}
export function settingsView(settings){return {...DEFAULT_SETTINGS,...settings};}
export function effectiveMusicVolume(settings){
  const value=settingsView(settings);
  return value.musicEnabled?value.musicVolume*value.masterVolume/100:0;
}
