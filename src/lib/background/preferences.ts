import { writable } from 'svelte/store';

export const regular = ['circles','rings','mesh','space','shapes','snow','grid','particles','lava'] as const;
export const seasonal = ['fireworks','halloween'] as const;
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
 version: 1, background: 'random', seasonal: false, theme: 'system',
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
export function seasonalEffect(date: Date): Effect | undefined {
 const m=date.getMonth()+1,d=date.getDate();
 if ((m===12&&d===31)||(m===1&&d===1)) return 'fireworks';
 if ((m===12&&d>=20)||(m===1&&d<=7)) return 'snow';
 if ((m===10&&d>=24)||(m===11&&d===1)) return 'halloween';
}
export function resolveEffect(p: Preferences, date: Date, random: Effect): Effect|'none' {
 if(p.seasonal) { const event=seasonalEffect(date); if(event==='fireworks'||event==='snow') return event; }
 if(p.background==='none') return 'none';
 return p.background==='random' ? random : p.background;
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
