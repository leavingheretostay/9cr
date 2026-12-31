import { writable } from 'svelte/store';

export const regular = ['circles','rings','mesh','space','shapes','snow','grid','particles','lava'] as const;
export const seasonal = ['fireworks','winter','halloween'] as const;
export type Effect = typeof regular[number] | typeof seasonal[number] | 'matrix';
export type Choice = Effect | 'none' | 'random';
export type Theme = 'system' | 'dark' | 'light';
export interface Preferences {
 version: 1;
 background: Choice;
 seasonal: boolean;
 theme: Theme;
 speed: number;
 parallax: boolean;
 reducedMotion: boolean;
 randomInterval: 'launch' | 'daily' | 'threeDays';
}
export const defaults: Preferences = {
 version: 1, background: 'random', seasonal: true, theme: 'system',
 speed: 1, parallax: true, reducedMotion: false, randomInterval: 'launch'
};
const choices: readonly string[] = ['none','random',...regular,...seasonal,'matrix'];
const intervals: readonly string[] = ['launch','daily','threeDays'];
export function normalize(value: unknown): Preferences {
 const v = value && typeof value === 'object' ? value as Partial<Preferences> : {};
 return {
  version: 1,
  background: choices.includes(String(v.background)) ? v.background! : defaults.background,
  seasonal: typeof v.seasonal === 'boolean' ? v.seasonal : defaults.seasonal,
  theme: v.theme === 'dark' || v.theme === 'light' ? v.theme : 'system',
  speed: typeof v.speed === 'number' && Number.isFinite(v.speed) ? Math.max(0,Math.min(2,v.speed)) : 1,
  parallax: typeof v.parallax === 'boolean' ? v.parallax : true,
  reducedMotion: typeof v.reducedMotion === 'boolean' ? v.reducedMotion : false,
  randomInterval: intervals.includes(String(v.randomInterval)) ? v.randomInterval! : defaults.randomInterval
 };
}
export const seasonalEvents = [
 { id:'newYear', start:[12,31], end:[1,1], effect:'fireworks', greetings:['Happy New Year!','Here’s to new beginnings.','Make this year yours.','A fresh chapter awaits.'], decoration:'santaHat' },
 { id:'winterHolidays', start:[12,20], end:[1,7], effect:'winter', greetings:['Warm winter wishes!','Let it snow.','Wishing you peaceful holidays.','Stay cozy this season.'], decoration:'santaHat' },
 { id:'halloween', start:[10,24], end:[11,1], effect:'halloween', greetings:['Happy Halloween!','Something spooky is in the air.','Trick or treat!','Enjoy the spooky season.'] }
] as const;
export function activeSeason(date:Date) {
 const day=(date.getMonth()+1)*100+date.getDate();
 return seasonalEvents.find(e=>{const start=e.start[0]*100+e.start[1],end=e.end[0]*100+e.end[1];return start<=end ? day>=start&&day<=end : day>=start||day<=end;});
}
export function seasonalEffect(date:Date):Effect|undefined{return activeSeason(date)?.effect;}
export function resolveEffect(p:Preferences,date:Date,random:Effect):Effect|'none' {
 if(p.background==='none')return 'none';
 return (p.seasonal&&seasonalEffect(date)) || (p.background==='random'?random:p.background);
}
export const activeEffect=writable<Effect|'none'>('none');
export const preferences=writable<Preferences>({...defaults});
export function initializePreferences(storage: Storage, key='9cr.background.v2') {
 try { const raw=storage.getItem(key); if(raw) preferences.set(normalize(JSON.parse(raw))); } catch {}
 const stop=preferences.subscribe(value=>{try {const raw=JSON.stringify(value);if(storage.getItem(key)!==raw)storage.setItem(key,raw);} catch {}});
 const sync=(event:StorageEvent)=>{if(event.storageArea!==storage)return;if(event.key===key){try{preferences.set(event.newValue?normalize(JSON.parse(event.newValue)):{...defaults});}catch{}}else if(event.key===null){preferences.set({...defaults});}};
 if(typeof window!=='undefined')window.addEventListener('storage',sync);
 return ()=>{stop();if(typeof window!=='undefined')window.removeEventListener('storage',sync);};
}
