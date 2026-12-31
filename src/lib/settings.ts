import { writable } from 'svelte/store';
export const effects = ['circles','rings','mesh','space','shapes','snow','grid','particles','lava','matrix','halloween','fireworks'] as const;
export const randomEffects = ['circles','rings','mesh','space','shapes','snow','grid','particles','lava'] as const;
export const seasonalEffects = ['halloween','fireworks'] as const;
export const availableEffects = ['circles','rings','mesh','space','shapes','snow','grid','particles','lava','fireworks','halloween'] as const;
export type Effect = typeof effects[number];
export interface Preferences {
 version: 1; theme: 'system'|'light'|'dark'; background: Effect|'none'|'random'; seasonal: boolean; speed: number; parallax: boolean; reducedMotion: boolean;
 reader: { fontSize:number; lineHeight:number; mode:'paged'|'scroll'; margin:number };
}
export const defaults: Preferences={version:1,theme:'system',background:'circles',seasonal:true,speed:1,parallax:true,reducedMotion:false,reader:{fontSize:18,lineHeight:1.6,mode:'paged',margin:20}};
export const settings=writable<Preferences>(defaults);
export const resolvedRandom=writable<Effect>('circles');
const key='9cr.settings.v1';
const clamp=(v:unknown,min:number,max:number,f:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
export function normalize(raw:unknown):Preferences {
 const v=(raw&&typeof raw==='object'?raw:{}) as Partial<Preferences>; const r=v.reader||defaults.reader;
 return {...defaults,theme:['system','light','dark'].includes(String(v.theme))?v.theme!:defaults.theme,background:['none','random',...effects].includes(String(v.background))?v.background!:defaults.background,seasonal:typeof v.seasonal==='boolean'?v.seasonal:defaults.seasonal,speed:clamp(v.speed,0,2,1),parallax:typeof v.parallax==='boolean'?v.parallax:true,reducedMotion:typeof v.reducedMotion==='boolean'?v.reducedMotion:false,reader:{fontSize:clamp(r.fontSize,12,36,18),lineHeight:clamp(r.lineHeight,1.2,2.4,1.6),margin:clamp(r.margin,0,60,20),mode:r.mode==='scroll'?'scroll':'paged'}};
}
export function initializeSettings(){
 try{const raw=localStorage.getItem(key);if(raw)settings.set(normalize(JSON.parse(raw)))}catch{}
 const unsub=settings.subscribe(v=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}});
 const sync=(e:StorageEvent)=>{if(e.key===key){try{settings.set(e.newValue?normalize(JSON.parse(e.newValue)):defaults)}catch{}}};
 window.addEventListener('storage',sync);return()=>{unsub();window.removeEventListener('storage',sync)};
}
export function resetSettings(){settings.set({...defaults,reader:{...defaults.reader}})}
export function getSeasonalEffect(date=new Date()):Effect|undefined {
 const m=date.getMonth()+1,d=date.getDate();
 if((m===10&&d>=24)||(m===11&&d===1))return 'halloween';
 if((m===12&&d===31)||(m===1&&d===1))return 'fireworks';
 if((m===12&&d>=20)||(m===1&&d<=7))return 'snow';
 return undefined;
}
export function resolveEffect(s:Preferences,date=new Date(),random:Effect=randomEffects[0]):Effect|'none'{
 if(s.background==='none')return 'none';
 if(s.seasonal){const seasonal=getSeasonalEffect(date);if(seasonal)return seasonal}
 return s.background==='random'?random:s.background;
}
