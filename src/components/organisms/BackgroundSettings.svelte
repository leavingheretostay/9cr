<script lang="ts">
 import {preferences,initializePreferences} from '../../lib/background/preferences';
 import type {Theme} from '../../lib/background/preferences';
 import type {User} from '@supabase/supabase-js';
 import {supabase} from '../../util/supabase';
 import {buildAuthRedirectUrl,readAuthCallbackError,setSignIntent} from '../../util/authHelpers';
 import {onMount,tick} from 'svelte';
 let dialog:HTMLDialogElement;let trigger:HTMLElement|null=null;let tab:string='home';let picker=false;let search='';let searchOpen=false;let searchInput:HTMLInputElement;let taps=0;let lastTap=0;let matrixUnlocked=false;
 let accountUser:User|null=null;let accountLoading=true;let accountBusy=false;let accountError='';let accountDisplayName='Reader';let accountAvatar='';
 const backgrounds=[['circles','Circles','<circle cx="12" cy="12" r="7"/>'],['rings','Rings','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'],['mesh','Web','<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4M8 4.1Q5 8 4.1 8M16 4.1Q19 8 19.9 8M4.1 16Q8 19 8 19.9M19.9 16Q16 19 16 19.9"/>'],['space','Space','<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8Z"/><circle cx="18.5" cy="17.5" r="1.2" fill="currentColor"/>'],['shapes','Shapes','<polygon points="12 4 19.6 9.5 16.7 18.5 7.3 18.5 4.4 9.5"/>'],['snow','Snow','<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5 4.2 16.5M9 5l3 2.5L15 5M9 19l3-2.5L15 19"/>'],['grid','Grid','<circle cx="6" cy="6" r="1.5" fill="currentColor"/><circle cx="12" cy="6" r="1.5" fill="currentColor"/><circle cx="18" cy="6" r="1.5" fill="currentColor"/><circle cx="6" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="18" cy="12" r="1.5" fill="currentColor"/><circle cx="6" cy="18" r="1.5" fill="currentColor"/><circle cx="12" cy="18" r="1.5" fill="currentColor"/><circle cx="18" cy="18" r="1.5" fill="currentColor"/>'],['particles','Particles','<circle cx="9" cy="10" r="3.5"/><circle cx="16.5" cy="14.5" r="2.5"/><circle cx="14.5" cy="7.5" r="1.5"/>'],['lava','Lava lamp','<path d="M12 3.5c3.5 4.8 6 7.8 6 11.2a6 6 0 0 1-12 0c0-3.4 2.5-6.4 6-11.2Z"/>'],['none','None','<path d="M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c5 0 9.27 3.11 11 7a11.8 11.8 0 0 1-4.06 5.06M6.6 6.6A11.8 11.8 0 0 0 1 12c1.73 3.89 6 7 11 7 2.04 0 3.98-.56 5.63-1.53"/>'],['random','Random','<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>']] as const;
 const matrix=['matrix','Matrix','<path d="M7 4v16M12 4v16M17 4v16"/>'] as const;
 const intervals=[['launch','On launch','<circle cx="12" cy="12" r="9"/><polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor" stroke="none"/>'],['daily','Daily','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'],['threeDays','Every 3 days','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><circle cx="12" cy="15" r="1.5" fill="currentColor"/>']] as const;
 function unlock(){const now=Date.now();if(now-lastTap>1500)taps=0;lastTap=now;if(++taps>=7){taps=0;matrixUnlocked=true;preferences.update(p=>({...p,background:'matrix'}));}}

 onMount(()=>{
  let active=true;
  const nativeBridge=(window as Window & {Android9cr?:NativeAndroidBridge}).Android9cr;
  if(nativeBridge)nativeBridge.onmessage=handleNativeBridgeMessage;
  let stop:()=>void=()=>{};
  let unsubscribeAuth:(()=>void)|null=null;
  let themeObserver:MutationObserver|undefined;
  const colorScheme=window.matchMedia('(prefers-color-scheme: dark)');
  const bridgeReady=()=>syncNativeAppearance();
  const handler=(event:Event)=>{
   trigger=(event as CustomEvent).detail as HTMLElement|null;
   tab='home';picker=false;search='';searchOpen=false;
   void open();
  };

  // Register the Settings event first so a failure in optional appearance/native setup
  // can never leave the navigation button without a listener.
  window.addEventListener('9cr:open-settings',handler);

  try{
   stop=initializePreferences(localStorage);
   loadReaderPreferences();
   loadAppearancePreferences();
   syncNativeAppearance();
   themeObserver=new MutationObserver(syncNativeAppearance);
   themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-9cr-color-style']});
  }catch(error){
   console.error('9cr Settings initialisation encountered an error.',error);
  }

  try{
   if(typeof colorScheme.addEventListener==='function')colorScheme.addEventListener('change',syncNativeAppearance);
   else colorScheme.addListener(syncNativeAppearance);
  }catch(error){console.warn('9cr could not observe system theme changes.',error);}
  window.addEventListener('9cr:native-bridge-ready',bridgeReady);

  if(supabase){
   const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
    accountUser=session?.user??null;accountLoading=false;
   });
   unsubscribeAuth=()=>subscription.unsubscribe();
   void supabase.auth.getSession().then(({data,error})=>{
    if(!active)return;
    accountUser=data.session?.user??null;
    accountError=error?.message||readAuthCallbackError();
    accountLoading=false;
   }).catch(error=>{
    if(!active)return;
    accountError=error instanceof Error?error.message:'Could not load account status.';
    accountLoading=false;
   });
  }else{
   accountLoading=false;
   accountError='Account sign-in is not configured on this deployment yet.';
  }

  return()=>{
   active=false;
   themeObserver?.disconnect();
   try{
    if(typeof colorScheme.removeEventListener==='function')colorScheme.removeEventListener('change',syncNativeAppearance);
    else colorScheme.removeListener(syncNativeAppearance);
   }catch{}
   window.removeEventListener('9cr:native-bridge-ready',bridgeReady);
   if(nativeBridge&&nativeBridge.onmessage===handleNativeBridgeMessage)nativeBridge.onmessage=null;
   unsubscribeAuth?.();
   window.removeEventListener('9cr:open-settings',handler);
   stop();
  };
 });
 async function open(){
  await tick();
  if(!dialog||dialog.open)return;
  try{
   if(typeof dialog.showModal==='function')dialog.showModal();
   else dialog.setAttribute('open','');
  }catch{
   // Older Android System WebView builds may expose dialog without a working showModal implementation.
   dialog.setAttribute('open','');
  }
  window.dispatchEvent(new CustomEvent('9cr:settings-surface',{detail:dialog}));
  await tick();
  dialog.querySelector<HTMLElement>('[data-close]')?.focus();
 }
 function close(){
  if(picker){picker=false;return;}
  if(tab!=='home'){tab='home';return;}
  if(!dialog)return;
  try{if(dialog.open&&typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
  catch{dialog.removeAttribute('open');}
  window.dispatchEvent(new CustomEvent('9cr:settings-surface',{detail:null}));
  trigger?.focus();
 }

 function changeTheme(event:Event){const value=(event.currentTarget as HTMLSelectElement).value;if(value==='system'||value==='light'||value==='dark')preferences.update(p=>({...p,theme:value as Theme}));}

 type ColorStyle='morphe'|'material-you'|'monochrome';
 let colorStyle:ColorStyle='material-you';
 let outlinesEnabled=false;
 let blurEnabled=true;
 let glossAmount=58;
  let canvasOpacity=78;
  let canvasColor=34;
  let accentColor='#0b57d0';
 let appSourceColorsEnabled=false;
 type CardColorStyle='default'|'accent'|'gradient'|'solid';
 let cardColorStyle:CardColorStyle='default';
 let accentPickerOpen=false;
 let pickerHue=210,pickerSaturation=0.92,pickerValue=0.82,pickerHex=accentColor,pickerStartHex=accentColor;
 const accentSwatches=[['#D32F2F','Red'],['#EF6C00','Orange'],['#FFC400','Yellow'],['#AFB42B','Olive lime'],['#43A047','Green'],['#386641','Dark green'],['#1DE9B6','Mint aqua'],['#00897B','Teal'],['#00B8D4','Cyan'],['#0061A4','Blue'],['#5C6BC0','Indigo'],['#6750A4','Purple'],['#8E24AA','Magenta'],['#D81B60','Rose pink'],['#795548','Brown'],['#546E7A','Slate grey']] as const;
 function setAccentColor(value:string){if(!/^#[0-9a-f]{6}$/i.test(value))return;accentColor=value;saveAppearancePreferences();}
 function hexToHsv(hex:string){const n=parseInt(hex.slice(1),16),r=((n>>16)&255)/255,g=((n>>8)&255)/255,b=(n&255)/255,max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0;if(d){if(max===r)h=((g-b)/d)%6;else if(max===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;}return {h,s:max===0?0:d/max,v:max};}
 function hsvToHex(h:number,s:number,v:number){const f=(n:number,k=(n+h/60)%6)=>v-v*s*Math.max(Math.min(k,4-k,1),0);return '#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('').toUpperCase();}
 function syncPicker(h:number,s:number,v:number){pickerHue=((h%360)+360)%360;pickerSaturation=Math.max(0,Math.min(1,s));pickerValue=Math.max(0,Math.min(1,v));pickerHex=hsvToHex(pickerHue,pickerSaturation,pickerValue);}
 function openCustomAccentPicker(){const hsv=hexToHsv(accentColor);pickerStartHex=accentColor;pickerHex=accentColor;pickerHue=hsv.h;pickerSaturation=hsv.s;pickerValue=hsv.v;accentPickerOpen=true;}
 function updatePickerPanel(event:PointerEvent){const el=event.currentTarget as HTMLElement,rect=el.getBoundingClientRect();if(event.type==='pointerdown')el.setPointerCapture(event.pointerId);syncPicker(pickerHue,Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)),1-Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height)));}
 function updatePickerHex(event:Event){const value=(event.currentTarget as HTMLInputElement).value.trim();pickerHex=value;if(/^#[0-9a-f]{6}$/i.test(value)){const hsv=hexToHsv(value);pickerHue=hsv.h;pickerSaturation=hsv.s;pickerValue=hsv.v;}}
 function saveCustomAccent(){setAccentColor(pickerHex);accentPickerOpen=false;}
 function cancelCustomAccent(){accentPickerOpen=false;}
 function setAppSourceColors(value:boolean){appSourceColorsEnabled=value;saveAppearancePreferences();}
 function setCardColorStyle(value:CardColorStyle){cardColorStyle=value;saveAppearancePreferences();}
 function cardPreviewBackground(){if(cardColorStyle==='accent')return `linear-gradient(135deg,color-mix(in srgb,${accentColor} 86%,#000),color-mix(in srgb,${accentColor} 68%,#fff))`;if(cardColorStyle==='gradient')return `linear-gradient(125deg,${accentColor} 0%,color-mix(in srgb,${accentColor} 52%,#2dd4bf) 100%)`;if(cardColorStyle==='solid')return accentColor;return 'linear-gradient(125deg,#e04474 0%,#9b8ec4 48%,#47c1bf 100%)';}
 function loadAppearancePreferences(){
  try{
   const saved=localStorage.getItem('9cr.appearance.preferences');
   if(saved){const value=JSON.parse(saved);if(['morphe','material-you','monochrome'].includes(value.colorStyle))colorStyle=value.colorStyle;if(typeof value.outlines==='boolean')outlinesEnabled=value.outlines;if(typeof value.blur==='boolean')blurEnabled=value.blur;if(Number.isFinite(value.glossAmount))glossAmount=Math.max(0,Math.min(100,Number(value.glossAmount)));if(Number.isFinite(value.canvasOpacity))canvasOpacity=Math.max(25,Math.min(100,Number(value.canvasOpacity)));if(Number.isFinite(value.canvasColor))canvasColor=Math.max(0,Math.min(100,Number(value.canvasColor)));if(typeof value.accentColor==='string'&&/^#[0-9a-f]{6}$/i.test(value.accentColor))accentColor=value.accentColor;if(typeof value.appSourceColors==='boolean')appSourceColorsEnabled=value.appSourceColors;if(['default','accent','gradient','solid'].includes(value.cardColorStyle))cardColorStyle=value.cardColorStyle;}
  }catch{}
  applyAppearancePreferences();
 }
 type NativeAndroidBridge={postMessage:(message:string)=>void;onmessage:((event:MessageEvent)=>void)|null};
 let nativePaletteRequest=0;

 function syncNativeSurface(){
  if(typeof document==='undefined')return;
  const root=document.documentElement;
  const surface=getComputedStyle(root).getPropertyValue('--bg-color').trim();
  const meta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]#9cr-theme-color');
  if(meta&&surface)meta.content=surface;
  const bridge=(window as Window & {Android9cr?:NativeAndroidBridge}).Android9cr;
  if(bridge&&/^#[0-9a-f]{6}$/i.test(surface)){
   const hex=surface.slice(1),r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16);
   const luminance=(0.2126*r+0.7152*g+0.0722*b)/255;
   try{bridge.postMessage(JSON.stringify({type:'setSystemBarColors',surfaceHex:surface,useLightIcons:luminance>0.62}));}
   catch(error){console.warn('9cr could not synchronise Android system bars.',error);}
  }
 }

 function applyNativeMaterialYouPalette(palette:Record<string,string>,darkMode:boolean){
  if(colorStyle!=='material-you')return;
  const root=document.documentElement;
  const surface=palette.surface||palette.background;
  const surfaceVariant=palette.surfaceVariant||surface;
  const tokens:Record<string,string>={
   '--text-primary':palette.onSurface||palette.onBackground,
   '--text-secondary':palette.onSurfaceVariant||palette.onBackground,
   '--accent':palette.primary,
   '--accent-opacity':palette.primary+'2A',
   '--primary':palette.primary,
   '--secondary':palette.secondary,
   '--tertiary':palette.tertiary,
   '--bg-color':palette.background||surface,
   '--surface':surface,
   '--surface-variant':surfaceVariant,
   '--outline':palette.outline||palette.outlineVariant,
   '--outline-variant':palette.outlineVariant||palette.outline,
   '--surface-container-lowest':palette.surfaceContainerLowest||surface,
   '--surface-container-low':palette.surfaceContainerLow||surfaceVariant,
   '--surface-container':palette.surfaceContainer||surfaceVariant,
   '--surface-container-high':palette.surfaceContainerHigh||surfaceVariant,
   '--surface-container-highest':palette.surfaceContainerHighest||surfaceVariant,
   '--elevation-one':palette.surfaceContainerLow||surfaceVariant,
   '--elevation-two':palette.surfaceContainer||surface,
   '--elevation-three':palette.surfaceContainerHigh||surfaceVariant,
   '--elevation-four':palette.surfaceContainerHighest||surfaceVariant,
   '--elevation-five':palette.surfaceContainerHighest||surfaceVariant,
   '--elevation-six':palette.surfaceVariant||surface
  };
  for(const [name,value] of Object.entries(tokens)){if(value)root.style.setProperty(name,value);}
  root.style.colorScheme=darkMode?'dark':'light';
  root.dataset['9crNativeMaterialYou']=palette.source||'android';
  syncNativeSurface();
 }

 function handleNativeBridgeMessage(event:MessageEvent){
  try{
   const message=JSON.parse(String(event.data)) as {type?:string;requestId?:string;darkMode?:boolean;palette?:Record<string,string>};
   if(message.type==='materialYouPalette'&&message.requestId===String(nativePaletteRequest)&&message.palette&&colorStyle==='material-you'){
    applyNativeMaterialYouPalette(message.palette,Boolean(message.darkMode));
   }
  }catch(error){console.warn('9cr received an invalid Android appearance message.',error);}
 }

 function syncNativeAppearance(){
  if(typeof document==='undefined')return;
  const root=document.documentElement;
  const bridge=(window as Window & {Android9cr?:NativeAndroidBridge}).Android9cr;
  const explicitTheme=root.dataset.theme;
  const darkMode=explicitTheme==='dark'||(explicitTheme!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
  if(colorStyle==='material-you'&&bridge){
   const requestId=String(++nativePaletteRequest);
   try{bridge.postMessage(JSON.stringify({type:'getMaterialYouPalette',requestId,darkMode}));}
   catch(error){console.warn('9cr could not request Android Material You colours.',error);}
  }else{
   // Invalidate any in-flight Android palette response before leaving Material You.
   // This prevents a delayed reply from being applied after a rapid style switch.
   nativePaletteRequest++;
   root.removeAttribute('data-9cr-native-material-you');
   for(const name of ['--text-primary','--text-secondary','--primary','--secondary','--tertiary','--bg-color','--surface','--surface-variant','--outline','--outline-variant','--surface-container-lowest','--surface-container-low','--surface-container','--surface-container-high','--surface-container-highest','--elevation-one','--elevation-two','--elevation-three','--elevation-four','--elevation-five','--elevation-six'])root.style.removeProperty(name);
   if(colorStyle!=='morphe'){root.style.removeProperty('--accent');root.style.removeProperty('--accent-opacity');}
   root.style.removeProperty('color-scheme');
  }
  syncNativeSurface();
 }
 function applyAppearancePreferences(){
  if(typeof document==='undefined')return;
  const root=document.documentElement;
  root.dataset['9crColorStyle']=colorStyle;
  root.dataset['9crOutlines']=String(outlinesEnabled);
  root.dataset['9crBlur']=String(blurEnabled);
  root.dataset['9crAppSourceColors']=String(appSourceColorsEnabled);
   root.style.setProperty('--9cr-gloss',String(glossAmount/100));
   root.style.setProperty('--9cr-canvas-opacity',String(canvasOpacity/100));
   root.style.setProperty('--9cr-canvas-color',String(canvasColor));
  if(colorStyle==='morphe'){root.style.setProperty('--accent',accentColor);root.style.setProperty('--accent-opacity',accentColor+'2a');}
  else{root.style.removeProperty('--accent');root.style.removeProperty('--accent-opacity');}
  syncNativeAppearance();
 }
 function saveAppearancePreferences(){
  try{localStorage.setItem('9cr.appearance.preferences',JSON.stringify({colorStyle,outlines:outlinesEnabled,blur:blurEnabled,glossAmount,canvasOpacity,canvasColor,accentColor,appSourceColors:appSourceColorsEnabled,cardColorStyle}));}catch{}
  applyAppearancePreferences();
 }
 function setColorStyle(value:ColorStyle){colorStyle=value;saveAppearancePreferences();}
 function setOutlines(value:boolean){outlinesEnabled=value;saveAppearancePreferences();}
 function setBlur(value:boolean){blurEnabled=value;saveAppearancePreferences();}
  function setCanvasFinish(key:'glossAmount'|'canvasOpacity'|'canvasColor',value:number){if(key==='glossAmount')glossAmount=Math.max(0,Math.min(100,value));else if(key==='canvasOpacity')canvasOpacity=Math.max(25,Math.min(100,value));else canvasColor=Math.max(0,Math.min(100,value));saveAppearancePreferences();}

 function changeTab(value:string){tab=value;picker=false;searchOpen=false;search='';}
 async function toggleSearch(){searchOpen=!searchOpen;if(searchOpen){await tick();searchInput?.focus();}else{search='';}}
 async function signInToAccount(){if(!supabase||typeof window==='undefined'){accountError='Account sign-in is not available right now.';return;}const redirectTo=buildAuthRedirectUrl();if(!redirectTo){accountError='Account sign-in is not available right now.';return;}setSignIntent(false);accountBusy=true;accountError='';const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo,queryParams:{prompt:'select_account'}}});if(error){accountError=error.message;accountBusy=false;}}
 async function signOutOfAccount(){if(!supabase)return;accountBusy=true;accountError='';const {error}=await supabase.auth.signOut();if(error){accountError=error.message;}else{accountUser=null;}accountBusy=false;}
 $: accountDisplayName=String(accountUser?.user_metadata?.full_name??accountUser?.user_metadata?.name??accountUser?.email?.split('@')[0]??'Reader');
 $: accountAvatar=String(accountUser?.user_metadata?.avatar_url??accountUser?.user_metadata?.picture??'');
 type ReaderPreferences={theme:'auto'|'light'|'sepia'|'dark';font:number;line:number;margin:number;fontName:'Original'|'Sans'|'Literata'|'Merriweather';align:''|'left'|'justify';bright:number;curlEffect:boolean};
 const readerDefaults:ReaderPreferences={theme:'auto',font:20,line:1.6,margin:18,fontName:'Original',align:'justify',bright:100,curlEffect:true};
 let readerPrefs:ReaderPreferences={...readerDefaults};
 const readerFonts:ReaderPreferences['fontName'][]=['Original','Sans','Literata','Merriweather'];
 const readerThemes:{value:ReaderPreferences['theme'];label:string}[]=[{value:'auto',label:'System'},{value:'light',label:'Light'},{value:'sepia',label:'Sepia'},{value:'dark',label:'Dark'}];
 function loadReaderPreferences(){try{const p=JSON.parse(localStorage.getItem('9cr-reader-preferences')||'{}');readerPrefs={theme:['auto','light','sepia','dark'].includes(p.theme)?p.theme:'auto',font:Number.isFinite(p.font)?Math.max(14,Math.min(40,p.font)):20,line:Number.isFinite(p.line)?Math.max(.7,Math.min(3.2,p.line)):1.6,margin:Number.isFinite(p.margin)?Math.max(6,Math.min(64,p.margin)):18,fontName:readerFonts.includes(p.fontName)?p.fontName:'Original',align:['','left','justify'].includes(p.align)?p.align:'justify',bright:Number.isFinite(p.bright)?Math.max(30,Math.min(100,p.bright)):100,curlEffect:typeof p.curlEffect==='boolean'?p.curlEffect:true};}catch{readerPrefs={...readerDefaults};}}
 function updateReaderPreference<K extends keyof ReaderPreferences>(key:K,value:ReaderPreferences[K]){readerPrefs={...readerPrefs,[key]:value};try{localStorage.setItem('9cr-reader-preferences',JSON.stringify(readerPrefs));}catch{}if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('9cr:reader-preferences-changed'));}
 function stepReaderPreference(key:'font'|'line'|'margin'|'bright',step:number,min:number,max:number){const next=Math.min(max,Math.max(min,readerPrefs[key]+step));updateReaderPreference(key,Number(next.toFixed(1)) as ReaderPreferences[typeof key]);}
 function changeReaderTheme(event:Event){updateReaderPreference('theme',(event.currentTarget as HTMLSelectElement).value as ReaderPreferences['theme']);}
 function changeReaderFont(event:Event){updateReaderPreference('fontName',(event.currentTarget as HTMLSelectElement).value as ReaderPreferences['fontName']);}
 function changeReaderAlignment(event:Event){updateReaderPreference('align',(event.currentTarget as HTMLSelectElement).value as ReaderPreferences['align']);}
 const iconPaths:Record<string,string>={
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  settings:'<path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.03-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.94a1.7 1.7 0 0 0-.34-1.88L4.2 7a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 8.97 4.6 1.7 1.7 0 0 0 10 3.03V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06A2 2 0 1 1 19.8 7l-.06.06a1.7 1.7 0 0 0-.34 1.88A1.7 1.7 0 0 0 20.97 10H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z"/><circle cx="12" cy="12" r="3.15"/>',
  files:'<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z"/><path d="M3.5 10h17"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  palette:'<path d="M12 3a9 9 0 1 0 0 18h1.1a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h1A4 4 0 0 0 21 10.5C21 6.4 17 3 12 3Z"/><path d="M7.5 10h.01M10 7.5h.01M14 7.5h.01M16.5 10h.01"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22Z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8"/>',
  motion:'<path d="M4 12h3l2-7 4 14 2-7h5"/><path d="M3 4v3m18 10v3"/>',
  library:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22Z"/><path d="M4 4.5v14A2.5 2.5 0 0 1 6.5 16H20M8 6h8M8 9h8"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  type:'<path d="M4 7V4h16v3M12 4v16m-4 0h8"/>',
  align:'<path d="M4 5h16M4 9h12M4 13h16M4 17h12M4 21h16"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
 };

 const categories=[['appearance','Appearance','Theme, colour & background','palette','theme colour background animation seasonal'],['reader','Reader','Typography, spacing & page layout','book','font size line spacing margins brightness'],['motion','Motion & accessibility','Animation, parallax & visual comfort','motion','reduce motion speed parallax accessibility'],['library','Library','Browse and open your books','library','books collection browse catalogue'],['data','Reading data','Your saved reading activity on this device','database','history bookmarks highlights notes local data'],['about','About','Project information and support','info','version github support feedback']];
 const groups=[{title:'General',icon:iconPaths.settings,ids:['appearance','reader','motion']},{title:'Files & data',icon:iconPaths.files,ids:['library','data']},{title:'About',icon:iconPaths.info,ids:['about']}];
 $: filtered=categories.filter(c=>!search.trim()||[c[1],c[2],c[4]].join(' ').toLowerCase().includes(search.trim().toLowerCase()));

</script>
<dialog bind:this={dialog} on:click={(e)=>{if(e.target===dialog)close();}} on:cancel|preventDefault={close} aria-labelledby="settings-title">
 <div class="shell">
 {#if !picker}<header class="settings-topbar"><div class="header-title-wrap" class:searching={tab==='home' && searchOpen}>{#if tab==='home' && searchOpen}<label class="header-search-wrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg><input bind:this={searchInput} type="search" placeholder="Search settings..." aria-label="Search settings" bind:value={search}/><button class="header-search-clear" type="button" aria-label="Close search" on:click={()=>{search='';searchOpen=false;}}>×</button></label>{:else}<h2 id="settings-title">{tab==='home'?'Settings':tab==='account'?'Account':categories.find(c=>c[0]===tab)?.[1]}</h2>{/if}</div><div class="header-actions">{#if tab==='home' && !searchOpen}<button class="search-trigger" aria-label="Search settings" aria-expanded="false" on:click={toggleSearch}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg></button>{/if}<button class="close" data-close aria-label={tab!=='home'?'Go back':'Close settings'} on:click={close}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div></header>{/if}
 <div class="layout" class:picker-layout={picker}>
 {#if tab==='home'}<div class="home-section-heading account-heading"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.user}</svg><span>Account</span></div><button class="account-entry" on:click={()=>changeTab('account')}><span class="account-avatar">{#if accountAvatar && accountUser}<img src={accountAvatar} alt="" referrerpolicy="no-referrer"/>{:else}<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>{/if}</span><span class="account-entry-copy"><strong>{accountUser?accountDisplayName:'Your account'}</strong><small>{accountLoading?'Checking sign-in status…':accountUser?.email??'Sign in to personalise and sync 9cr'}</small></span><span class="arrow">›</span></button>
 <nav aria-label="Settings categories">{#each groups as group}{#if filtered.some(c=>group.ids.includes(c[0]))}<div class="home-group"><div class="home-section-heading"><svg viewBox="0 0 24 24" aria-hidden="true">{@html group.icon}</svg><span>{group.title}</span></div>{#each filtered.filter(c=>group.ids.includes(c[0])) as c}<button on:click={()=>changeTab(c[0])}><span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths[c[3]]}</svg></span><span>{c[1]}<small>{c[2]}</small></span><span class="arrow">›</span></button>{/each}</div>{/if}{/each}{#if !filtered.length}<p>No settings found.</p>{/if}</nav>{/if}
 {#if tab!=='home'}<section class:picker-section={picker}>
 {#if picker}
 <div class="morphe">
 <header class="m-header"><button class="m-title" title="Tap 7 times to unlock Matrix" on:click={unlock}>Background animation</button><p>screens</p></header>
 <div class="m-scroll">
 <button class="m-banner" class:inactive={!$preferences.seasonal} on:click={()=>preferences.update(p=>({...p,seasonal:!p.seasonal}))}><svg viewBox="0 0 24 24"><path d="M5.8 11.3 2 22l10.7-3.79M4 3h.01M22 8h.01M15 2h.01M22 20h.01M22 2l-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10M22 13l-.82-.33c-.86-.34-1.82.2-1.98 1.11-.11.7-.72 1.22-1.43 1.22H17M11 2l.33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/></svg><span>{$preferences.seasonal?'The Fireworks background is on until 1 January while seasonal themes are on':'Seasonal themes are off — showing your selected background animation'}</span></button>
 <div class="m-grid">{#each matrixUnlocked?[...backgrounds,matrix]:backgrounds as bg}<button class="m-tile" class:selected={$preferences.background===bg[0]} class:matrix={bg[0]==='matrix'} aria-pressed={$preferences.background===bg[0]} on:click={()=>preferences.update(p=>({...p,background:bg[0]}))}><svg viewBox="0 0 24 24">{@html bg[2]}</svg><span>{bg[1]}</span></button>{/each}</div>
 <div class="m-divider"></div>
 <div class="m-interval">{#each intervals as item}<button class="m-seg" class:selected={$preferences.randomInterval===item[0]} aria-pressed={$preferences.randomInterval===item[0]} on:click={()=>preferences.update(p=>({...p,randomInterval:item[0]}))}><svg viewBox="0 0 24 24">{@html item[2]}</svg><span>{item[1]}</span></button>{/each}</div>
 <label class="m-toggle"><span class="m-left"><svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M4 10a8 8 0 0 1 6-6M20 14a8 8 0 0 1-6 6"/></svg><span><strong>Parallax effect</strong><small>Smooth background shifting when tilting the device</small></span></span><input type="checkbox" role="switch" aria-label="Parallax effect" checked={$preferences.parallax} on:change={e=>preferences.update(p=>({...p,parallax:e.currentTarget.checked}))}/></label>
 <label class="m-toggle"><span class="m-left"><svg viewBox="0 0 24 24"><path d="M5.8 11.3 2 22l10.7-3.79M14 10l3-7 3 7"/></svg><span><strong>Seasonal themes</strong><small>Festive backgrounds and events during holidays</small></span></span><input type="checkbox" role="switch" aria-label="Seasonal themes" checked={$preferences.seasonal} on:change={e=>preferences.update(p=>({...p,seasonal:e.currentTarget.checked}))}/></label>
 </div><div class="m-footer"><button on:click={()=>picker=false}>Close</button></div></div>
 {:else if tab==='account'}
 <div class="account-panel">
  {#if accountUser}
   <div class="account-identity"><div class="account-avatar account-avatar-large">{#if accountAvatar}<img src={accountAvatar} alt="" referrerpolicy="no-referrer"/>{:else}<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>{/if}</div><div class="account-identity-copy"><h3>{accountDisplayName}</h3><p>{accountUser.email}</p></div></div>
   <div class="group"><div class="group-title">ACCOUNT</div><div class="setting-row"><span class="row-copy"><strong>Signed in with Google</strong><small>Your Google identity is connected to this 9cr session.</small></span><span class="account-status">Active</span></div><div class="setting-row"><span class="row-copy"><strong>Profile information</strong><small>Name, email and profile photo are currently provided by Google.</small></span></div></div>
   <button class="account-action secondary-action" disabled={accountBusy} on:click={signOutOfAccount}>{accountBusy?'Please wait…':'Sign out'}</button>
  {:else}
   <div class="account-welcome"><div class="account-avatar account-avatar-large"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></div><h3>Your 9cr account</h3><p>Sign in to create your personal space. Your account will become the home for your profile, saved activity and reading progress as those features are introduced.</p><button class="account-action" disabled={accountBusy||accountLoading||!supabase} on:click={signInToAccount}>{accountBusy?'Connecting…':'Continue with Google'}</button><p class="guest-note">You can continue browsing 9cr without signing in.</p></div>
  {/if}
  {#if accountError}<p class="account-error" role="alert">{accountError}</p>{/if}
  <p class="account-footnote">Account sign-in is available independently of your local appearance and reading settings. Activity syncing will be introduced after the data and security layer is ready.</p>
 </div>
 {:else if tab==='about'}
 <p class="page-intro">The people, code and links behind 9cr.</p>
 <div class="group"><div class="group-title">PROJECT</div><a class="setting-row source-link" href="https://github.com/leavingheretostay/9cr" target="_blank" rel="noopener noreferrer"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.info}</svg></span><span class="row-copy"><strong>9cr on GitHub</strong><small>Source code, releases and project updates.</small></span><span class="value">Open ↗</span></a><a class="setting-row source-link" href="https://9cr.pages.dev" target="_blank" rel="noopener noreferrer"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.library}</svg></span><span class="row-copy"><strong>9cr website</strong><small>Visit the project website.</small></span><span class="value">Open ↗</span></a></div>

 {:else if tab==='appearance'}
 <div class="appearance-page">
  <section class="appearance-section" aria-labelledby="appearance-theme-heading">
   <div class="appearance-section-heading" id="appearance-theme-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".75" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".75" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".75" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".75" fill="currentColor"/></svg><span>Theme</span></div>
   <div class="appearance-theme-stack">
    <div class="appearance-theme-card">
     <h3 class="appearance-group-label">Theme mode</h3>
     <div class="appearance-pill-grid" data-group="mode" role="group" aria-label="Theme mode">
      <button type="button" data-pos="leading" class:active={$preferences.theme==='system'} aria-pressed={$preferences.theme==='system'} on:click={()=>preferences.update(p=>({...p,theme:'system'}))}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2"/><line x1="6" y1="16" x2="18" y2="16"/></svg><span class="tile-label">System</span></button>
      <button type="button" data-pos="middle" class:active={$preferences.theme==='light'} aria-pressed={$preferences.theme==='light'} on:click={()=>preferences.update(p=>({...p,theme:'light'}))}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg><span class="tile-label">Light</span></button>
      <button type="button" data-pos="trailing" class:active={$preferences.theme==='dark'} aria-pressed={$preferences.theme==='dark'} on:click={()=>preferences.update(p=>({...p,theme:'dark'}))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span class="tile-label">Dark</span></button>
     </div>
    </div>
    <div class="appearance-theme-card">
     <h3 class="appearance-group-label">Color style</h3>
     <div class="appearance-pill-grid" data-group="style" role="group" aria-label="Color style">
      <button type="button" data-pos="leading" class:active={colorStyle==='morphe'} aria-pressed={colorStyle==='morphe'} on:click={()=>setColorStyle('morphe')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".75" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".75" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".75" fill="currentColor"/></svg><span class="tile-label">9cr</span></button>
      <button type="button" data-pos="middle" class:active={colorStyle==='material-you'} aria-pressed={colorStyle==='material-you'} on:click={()=>setColorStyle('material-you')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6L10 3z"/><path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14z"/></svg><span class="tile-label">Material You</span></button>
      <button type="button" data-pos="trailing" class:active={colorStyle==='monochrome'} aria-pressed={colorStyle==='monochrome'} on:click={()=>setColorStyle('monochrome')}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg><span class="tile-label">Monochrome</span></button>
     </div>
    </div>
   </div>
  </section>
  {#if colorStyle==='morphe'}
  <div class="appearance-ninecr-panel" style={`--ninecr-accent:${accentColor}`}>
   <section class="appearance-ninecr-card" aria-label="Accent color">
    <h3 class="appearance-ninecr-heading">Accent color</h3>
    <div class="appearance-swatch-grid">
     <button class="appearance-swatch appearance-swatch-clear" type="button" aria-label="Default accent color" aria-pressed={accentColor==='#0b57d0'} on:click={()=>setAccentColor('#0b57d0')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
     {#each accentSwatches as swatch}
      <button class="appearance-swatch" type="button" style={`background:${swatch[0]}`} aria-label={swatch[1]} aria-pressed={accentColor===swatch[0]} on:click={()=>setAccentColor(swatch[0])}></button>
     {/each}
     <button class="appearance-swatch appearance-swatch-custom" type="button" aria-label="Pick custom accent color" aria-pressed={!accentSwatches.some(swatch=>swatch[0]===accentColor)&&accentColor!=='#0b57d0'} on:click={openCustomAccentPicker}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 22 1-1h3l9-9M3 21v-3l9-9m3-3 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg></button>
    </div>
    {#if accentPickerOpen}
      <div class="appearance-color-picker-backdrop" role="presentation" on:click={cancelCustomAccent}>
       <section class="appearance-color-picker" role="dialog" aria-modal="true" aria-labelledby="accent-picker-title" on:click|stopPropagation>
        <div class="appearance-picker-heading"><div><h3 id="accent-picker-title">Accent color</h3><p>Choose a custom color</p></div><div class="appearance-picker-comparison"><span style={`background:${pickerStartHex}`}></span><span style={`background:${pickerHex}`}></span></div></div>
        <div class="appearance-picker-sv" style={`--picker-hue:${pickerHue}`} role="slider" aria-label="Color shade" aria-valuetext={pickerHex} tabindex="0" on:pointerdown={updatePickerPanel} on:pointermove={e=>{if(e.buttons===1)updatePickerPanel(e)}}><span class="appearance-picker-thumb" style={`left:${pickerSaturation*100}%;top:${(1-pickerValue)*100}%`}></span></div>
        <label class="appearance-picker-hue-label" for="accent-picker-hue">Hue</label>
        <input id="accent-picker-hue" class="appearance-picker-hue" type="range" min="0" max="360" value={pickerHue} on:input={e=>syncPicker(Number(e.currentTarget.value),pickerSaturation,pickerValue)}/>
        <label class="appearance-picker-hex-label" for="accent-picker-hex">Hex color</label>
        <input id="accent-picker-hex" class="appearance-picker-hex" value={pickerHex} maxlength="7" spellcheck="false" on:input={updatePickerHex}/>
        <div class="appearance-picker-actions"><button type="button" class="appearance-picker-cancel" on:click={cancelCustomAccent}>Cancel</button><button type="button" class="appearance-picker-save" on:click={saveCustomAccent} disabled={!/^#[0-9a-f]{6}$/i.test(pickerHex)}>Save color</button></div>
       </section>
      </div>
     {/if}
   </section>
   <section class="appearance-ninecr-card" aria-label="App and source colors">
    <div class="appearance-ninecr-switch-row">
     <div class="appearance-ninecr-switch-meta">
      <svg class="appearance-ninecr-droplet" viewBox="0 0 24 24" aria-hidden="true"><path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5M2 13h15M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/></svg>
      <div><div class="appearance-ninecr-row-title">App and source colors</div><div class="appearance-ninecr-row-sub">Uses each app's and source's color instead of the accent</div></div>
     </div>
     <label class="appearance-switch"><input type="checkbox" role="switch" aria-label="App and source colors" checked={appSourceColorsEnabled} on:change={e=>setAppSourceColors(e.currentTarget.checked)}/><span class="appearance-switch-track"><span class="appearance-switch-thumb">{appSourceColorsEnabled?'✓':'✕'}</span></span></label>
    </div>
   </section>
   <section class="appearance-ninecr-card" aria-label="Card colors">
    <h3 class="appearance-ninecr-heading">Card colors</h3>
    <div class="appearance-yt-preview" style={`background:${cardPreviewBackground()}`}>
     <div class="appearance-yt-left"><div class="appearance-yt-icon"><svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5.5" fill="#f00"/><path d="M11.5 6.2 18 10l-6.5 3.8z" fill="#fff"/></svg></div><div><p class="appearance-yt-title">YouTube</p><div class="appearance-yt-sub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 7.8c-.1.4.1.7.3.9l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.6 1.6a1 1 0 0 1-.9.3c-.5-.1-.8-.5-1-.9a2.5 2.5 0 1 0-3.2 3.2c.4.2.8.5.9 1a1 1 0 0 1-.3.9l-1.6 1.6a2.4 2.4 0 0 1-3.4 0l-1.6-1.6a1 1 0 0 0-.9-.3c-.5.1-.8.5-1 1a2.5 2.5 0 1 1-3.2-3.2c.5-.2.9-.5 1-1a1 1 0 0 0-.3-.9L4.6 14a2.4 2.4 0 0 1 0-3.4l1.6-1.6a1 1 0 0 0 .3-.9c-.1-.5-.5-.8-1-.9a2.5 2.5 0 1 1 3.2-3.2c.2.5.5.9 1 1a1 1 0 0 0 .9-.3l1.6-1.6a2.4 2.4 0 0 1 3.4 0l1.6 1.6c.2.2.6.4.9.3.5-.1.8-.5 1-.9a2.5 2.5 0 1 1 3.2 3.2c-.5.2-.9.5-1 1Z"/></svg><span>New patches</span></div></div></div>
     <span class="appearance-yt-wand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m21.6 3.6-1.2-1.2a1.2 1.2 0 0 0-1.8 0L2.4 18.6a1.2 1.2 0 0 0 0 1.8l1.2 1.2a1.2 1.2 0 0 0 1.8 0L21.6 5.4a1.2 1.2 0 0 0 0-1.8ZM14 7l3 3M5 6v4m14 4v4M10 2v2M7 8H3m18 8h-4"/></svg></span>
    </div>
    <div class="appearance-card-style-grid" role="group" aria-label="Card color style">
     <button type="button" data-pos="leading" class:active={cardColorStyle==='default'} aria-pressed={cardColorStyle==='default'} on:click={()=>setCardColorStyle('default')}><svg viewBox="0 0 24 24" aria-hidden="true">{#each Array.from({length:9},(_,i)=>i) as dot}<circle cx={6+(dot%3)*6} cy={7+Math.floor(dot/3)*5} r="1.6" fill="currentColor" stroke="none"/>{/each}</svg><span>Default</span></button>
     <button type="button" data-pos="middle" class:active={cardColorStyle==='accent'} aria-pressed={cardColorStyle==='accent'} on:click={()=>setCardColorStyle('accent')}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="15" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/></svg><span>Accent</span></button>
     <button type="button" data-pos="middle" class:active={cardColorStyle==='gradient'} aria-pressed={cardColorStyle==='gradient'} on:click={()=>setCardColorStyle('gradient')}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 12h16M8 12v8M12 12v8M16 12v8"/></svg><span>Gradient</span></button>
     <button type="button" data-pos="trailing" class:active={cardColorStyle==='solid'} aria-pressed={cardColorStyle==='solid'} on:click={()=>setCardColorStyle('solid')}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg><span>Solid</span></button>
    </div>
    <p class="appearance-ninecr-helper">Give each app and source a color of its own</p>
   </section>
  </div>
  {/if}
  <section class="appearance-section" aria-labelledby="appearance-effects-heading">
   <div class="appearance-section-heading" id="appearance-effects-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6L10 3z"/><path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14z"/></svg><span>Effects</span></div>
   <div class="appearance-effects">
    <label class="appearance-effect-row">
     <span class="appearance-effect-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5H4v14h1"/><path d="M20 9v2M20 14v2M19 19h-2M13 19h-2M9 19H8" stroke-dasharray="1 2"/></svg></span>
     <span class="appearance-effect-copy"><strong>Outlines</strong><small>Draws a thin edge around cards, panels and buttons</small></span>
     <span class="appearance-switch"><input type="checkbox" role="switch" aria-label="Outlines" checked={outlinesEnabled} on:change={e=>setOutlines(e.currentTarget.checked)}/><span class="appearance-switch-track"><span class="appearance-switch-thumb">{outlinesEnabled?'✓':'✕'}</span></span></span>
    </label>
    <label class="appearance-effect-row">
     <span class="appearance-effect-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="6.5"/><circle cx="15" cy="12" r="6.5"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg></span>
     <span class="appearance-effect-copy"><strong>Blur</strong><small>Blurs what scrolls under headers, bars and panels</small></span>
     <span class="appearance-switch"><input type="checkbox" role="switch" aria-label="Blur" checked={blurEnabled} on:change={e=>setBlur(e.currentTarget.checked)}/><span class="appearance-switch-track"><span class="appearance-switch-thumb">{blurEnabled?'✓':'✕'}</span></span></span>
    </label>
    <button class="appearance-effect-row appearance-background-row" type="button" on:click={()=>picker=true}>
     <span class="appearance-effect-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg></span>
     <span class="appearance-effect-copy"><strong>Background animation</strong><small>{$preferences.background==='random'?'Random':backgrounds.find(b=>b[0]===$preferences.background)?.[1]??'Matrix'} · {intervals.find(i=>i[0]===$preferences.randomInterval)?.[1]??'On launch'}</small></span>
     <span class="appearance-chevron"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></span>
    </button>
   </div>
     </div>
   </section>
   <section class="appearance-section" aria-labelledby="appearance-canvas-heading">
    <div class="appearance-section-heading" id="appearance-canvas-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5-9 4.5-9-4.5Z"/><path d="M3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5"/></svg><span>Canvas finish</span></div>
    <div class="appearance-finish-card">
     <label class="appearance-finish-control"><span><strong>Gloss</strong><output>{glossAmount}%</output></span><small>Control the glass shine and highlight on canvas surfaces.</small><input type="range" min="0" max="100" step="1" value={glossAmount} on:input={e=>setCanvasFinish('glossAmount',Number(e.currentTarget.value))}/></label>
     <label class="appearance-finish-control"><span><strong>Transparency</strong><output>{100-canvasOpacity}%</output></span><small>Choose how much of the background shows through.</small><input type="range" min="0" max="75" step="1" value={100-canvasOpacity} on:input={e=>setCanvasFinish('canvasOpacity',100-Number(e.currentTarget.value))}/></label>
     <label class="appearance-finish-control"><span><strong>Colour intensity</strong><output>{canvasColor}%</output></span><small>Adjust how strongly the canvas carries the selected colour.</small><input type="range" min="0" max="100" step="1" value={canvasColor} on:input={e=>setCanvasFinish('canvasColor',Number(e.currentTarget.value))}/></label>
    </div>
   </section>
   </div>
   {:else if tab==='reader'}
 <p class="page-intro">Tune the page to your reading style. These preferences are saved on this device and also apply inside the reader.</p>
 <div class="group reader-reading-group">
  <div class="group-title">READING APPEARANCE</div>
  <div class="reader-connected-stack reader-choice-stack">
   <div class="reader-choice-block"><div class="reader-choice-copy"><strong>Page theme</strong><small>Choose the paper and text colours.</small></div><div class="reader-pill-grid" role="group" aria-label="Reader page theme">{#each readerThemes as choice}<button type="button" class:active={readerPrefs.theme===choice.value} aria-pressed={readerPrefs.theme===choice.value} on:click={()=>updateReaderPreference('theme',choice.value)}><span>{choice.label}</span></button>{/each}</div></div>
   <div class="reader-choice-block"><div class="reader-choice-copy"><strong>Font family</strong><small>Choose the typeface used in the reader.</small></div><div class="reader-pill-grid" role="group" aria-label="Reader font family">{#each readerFonts as fontName}<button type="button" class:active={readerPrefs.fontName===fontName} aria-pressed={readerPrefs.fontName===fontName} on:click={()=>updateReaderPreference('fontName',fontName)}><span>{fontName}</span></button>{/each}</div></div>
  </div>
  <div class="reader-preview" aria-label="Live reader preview">
   <div class="reader-preview-bar"><span>Live Preview</span><span>{readerPrefs.font}px · {readerPrefs.line.toFixed(1)}× · {readerPrefs.margin}px</span></div>
   <div class="reader-sample-wrap" class:preview-auto={readerPrefs.theme==='auto'} class:preview-light={readerPrefs.theme==='light'} class:preview-sepia={readerPrefs.theme==='sepia'} class:preview-dark={readerPrefs.theme==='dark'} style={`padding:${Math.max(12,Math.round(readerPrefs.margin*.85))}px ${readerPrefs.margin}px;filter:brightness(${readerPrefs.bright/100})`}>
    <p class="reader-sample-text" style={`font-size:${readerPrefs.font}px;line-height:${readerPrefs.line};text-align:${readerPrefs.align||'start'};font-family:${readerPrefs.fontName==='Original'?'Georgia, "Times New Roman", serif':readerPrefs.fontName==='Sans'?'Arial, Helvetica, sans-serif':readerPrefs.fontName==='Literata'?'Literata, Georgia, serif':'Merriweather, Georgia, serif'}`}>Good typography disappears into the background, letting rhythm, spacing, and quiet contrast carry the story without straining the eye.</p>
   </div>
  </div>
  <div class="reader-connected-stack reader-typography-stack">
   <div class="range-setting"><span class="range-setting-header"><strong>Font size</strong><output>{readerPrefs.font}px</output></span><div class="slider-row"><button class="stepper-btn" type="button" aria-label="Decrease font size" on:click={()=>stepReaderPreference('font',-1,14,40)}>−</button><div class="range-wrap"><input class="slider-input" aria-label="Font size" type="range" min="14" max="40" step="1" value={readerPrefs.font} style={`--pct:${((readerPrefs.font-14)/26)*100}%`} on:input={e=>updateReaderPreference('font',Number(e.currentTarget.value))}/></div><button class="stepper-btn" type="button" aria-label="Increase font size" on:click={()=>stepReaderPreference('font',1,14,40)}>+</button></div></div>
   <div class="range-setting"><span class="range-setting-header"><strong>Line spacing</strong><output>{readerPrefs.line.toFixed(1)}×</output></span><div class="slider-row"><button class="stepper-btn" type="button" aria-label="Decrease line spacing" on:click={()=>stepReaderPreference('line',-.1,.7,3.2)}>−</button><div class="range-wrap"><input class="slider-input" aria-label="Line spacing" type="range" min=".7" max="3.2" step=".1" value={readerPrefs.line} style={`--pct:${((readerPrefs.line-.7)/2.5)*100}%`} on:input={e=>updateReaderPreference('line',Number(e.currentTarget.value))}/></div><button class="stepper-btn" type="button" aria-label="Increase line spacing" on:click={()=>stepReaderPreference('line',.1,.7,3.2)}>+</button></div></div>
   <div class="range-setting"><span class="range-setting-header"><strong>Page margins</strong><output>{readerPrefs.margin}px</output></span><div class="slider-row"><button class="stepper-btn" type="button" aria-label="Decrease page margins" on:click={()=>stepReaderPreference('margin',-1,6,64)}>−</button><div class="range-wrap"><input class="slider-input" aria-label="Page margins" type="range" min="6" max="64" step="1" value={readerPrefs.margin} style={`--pct:${((readerPrefs.margin-6)/58)*100}%`} on:input={e=>updateReaderPreference('margin',Number(e.currentTarget.value))}/></div><button class="stepper-btn" type="button" aria-label="Increase page margins" on:click={()=>stepReaderPreference('margin',1,6,64)}>+</button></div></div>
   <div class="reader-choice-block"><div class="reader-choice-copy"><strong>Text alignment</strong><small>Choose how paragraphs line up.</small></div><div class="reader-pill-grid reader-alignment-pills" role="group" aria-label="Text alignment"><button type="button" class:active={readerPrefs.align===''} aria-pressed={readerPrefs.align===''} on:click={()=>updateReaderPreference('align','')}><span>Default</span></button><button type="button" class:active={readerPrefs.align==='left'} aria-pressed={readerPrefs.align==='left'} on:click={()=>updateReaderPreference('align','left')}><span>Left</span></button><button type="button" class:active={readerPrefs.align==='justify'} aria-pressed={readerPrefs.align==='justify'} on:click={()=>updateReaderPreference('align','justify')}><span>Justified</span></button></div></div>
  </div>
 </div>
 <div class="group extra"><div class="group-title">LIGHTING &amp; PAGE TURN</div>
  <div class="reader-connected-stack reader-lighting-stack">
   <div class="range-setting"><span class="range-setting-header"><strong>Brightness</strong><output>{readerPrefs.bright}%</output></span><div class="slider-row"><button class="stepper-btn" type="button" aria-label="Decrease brightness" on:click={()=>stepReaderPreference('bright',-1,30,100)}>−</button><div class="range-wrap"><input class="slider-input" aria-label="Brightness" type="range" min="30" max="100" step="1" value={readerPrefs.bright} style={`--pct:${((readerPrefs.bright-30)/70)*100}%`} on:input={e=>updateReaderPreference('bright',Number(e.currentTarget.value))}/></div><button class="stepper-btn" type="button" aria-label="Increase brightness" on:click={()=>stepReaderPreference('bright',1,30,100)}>+</button></div></div>
   <label class="setting-row reader-page-turn-card"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.book}</svg></span><span class="row-copy"><strong>3D page-turn effect</strong><small>Use the page curl transition when turning pages.</small></span><input type="checkbox" role="switch" checked={readerPrefs.curlEffect} on:change={e=>updateReaderPreference('curlEffect',e.currentTarget.checked)}/></label>
  </div>
 </div>
 {:else if tab==='motion'}
 <p class="page-intro">Control how the background moves and responds across the interface.</p>
 <div class="group"><div class="group-title">ANIMATION</div><label class="setting-row"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.motion}</svg></span><span class="row-copy"><strong>Parallax</strong><small>Let the background respond to device movement.</small></span><input type="checkbox" checked={$preferences.parallax} role="switch" on:change={(e)=>preferences.update(p=>({...p,parallax:e.currentTarget.checked}))}/></label><label class="setting-row"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.sun}</svg></span><span class="row-copy"><strong>Reduce motion</strong><small>Keep supported animations still.</small></span><input type="checkbox" checked={$preferences.reducedMotion} role="switch" on:change={(e)=>preferences.update(p=>({...p,reducedMotion:e.currentTarget.checked}))}/></label><div class="range-setting"><span class="range-setting-header"><strong>Animation speed</strong><output>{$preferences.speed.toFixed(1)}×</output></span><div class="slider-row"><button class="stepper-btn" type="button" aria-label="Decrease animation speed" on:click={()=>preferences.update(p=>({...p,speed:Math.max(0,Number((p.speed-.1).toFixed(1)))}))}>−</button><div class="range-wrap"><input class="slider-input" aria-label="Animation speed" type="range" min="0" max="2" step=".1" value={$preferences.speed} style={`--pct:${($preferences.speed/2)*100}%`} on:input={(e)=>preferences.update(p=>({...p,speed:Number(e.currentTarget.value)}))}/></div><button class="stepper-btn" type="button" aria-label="Increase animation speed" on:click={()=>preferences.update(p=>({...p,speed:Math.min(2,Number((p.speed+.1).toFixed(1)))}))}>+</button></div></div></div>
 {:else if tab==='library'}
 <p class="page-intro">Your books, collected in one place.</p>
 <div class="group"><a class="setting-row source-link" href="/library"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.library}</svg></span><span class="row-copy"><strong>Open your library</strong><small>Browse the catalogue and open a book to read.</small></span><span class="value">Open ↗</span></a></div>
 {:else if tab==='data'}
 <p class="page-intro">Your reading activity and reader preferences are stored locally in this browser.</p>
 <div class="group"><div class="group-title">SAVED ON THIS DEVICE</div><div class="setting-row"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.book}</svg></span><span class="row-copy"><strong>Recent reading history</strong><small>Books you have opened recently.</small></span><span class="value">Local</span></div><div class="setting-row"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.database}</svg></span><span class="row-copy"><strong>Bookmarks, highlights &amp; notes</strong><small>Saved separately for each book on this device.</small></span><span class="value">Local</span></div><div class="setting-row"><span class="row-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{@html iconPaths.settings}</svg></span><span class="row-copy"><strong>Appearance &amp; reader preferences</strong><small>Stored in this browser; not synced to an account.</small></span><span class="value">Local</span></div></div>
 {/if}
 </section>{/if}</div>
 </div>
</dialog>
<style>
 dialog[open]{display:block}
 dialog{--panel:var(--bg-color);--line:color-mix(in srgb,var(--text-secondary) 22%,transparent);--muted:var(--text-secondary);--surface:color-mix(in srgb,var(--bg-color) 93%,var(--text-secondary));position:fixed;inset:0;margin:0;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;border:0;border-radius:0;background:var(--bg-color,#fff);color:var(--text-primary);padding:0;z-index:10000;font-family:Inter,system-ui,sans-serif;letter-spacing:normal}
 dialog::backdrop{background:var(--bg-color,#fff)}
 .shell{position:relative;z-index:2;display:flex;flex-direction:column;height:100%;height:100dvh;max-height:none}.settings-topbar{position:sticky;top:0;z-index:5;flex:none;display:flex;justify-content:space-between;align-items:center;gap:14px;min-height:88px;padding:18px 28px 17px;border:1px solid var(--line);border-top:0;border-radius:0 0 24px 24px;background:color-mix(in srgb,var(--surface) 92%,var(--bg-color));box-shadow:0 2px 10px rgba(0,0,0,.055);backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%)}.header-title-wrap{flex:1;min-width:0}.settings-topbar h2{font-size:25px;line-height:1.2;letter-spacing:-.035em;margin:0;font-weight:700}.header-title-wrap.searching{display:flex;min-width:0}.header-search-wrap{display:flex;align-items:center;gap:10px;width:100%;min-width:0;height:44px;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:color-mix(in srgb,var(--bg-color) 82%,transparent);color:var(--muted)}.header-search-wrap:focus-within{border-color:color-mix(in srgb,var(--accent) 58%,var(--line));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 10%,transparent)}.header-search-wrap input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:var(--text-primary);font:400 14px Inter,system-ui,sans-serif}.header-search-wrap input::placeholder{color:var(--muted)}.header-search-clear{flex:none;border:0;background:none;color:var(--muted);font-size:22px;line-height:1;padding:2px 4px}.header-actions{display:flex;align-items:center;gap:10px;flex:none}.search-trigger{display:grid;place-items:center;width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:color-mix(in srgb,var(--text-secondary) 10%,transparent);color:var(--text-primary);transition:background 160ms,transform 160ms}.search-trigger:hover{background:color-mix(in srgb,var(--accent) 13%,transparent)}.search-trigger:active{transform:scale(.96)}.eyebrow{font-size:10px;letter-spacing:.16em;opacity:.55}h2{font-size:28px;letter-spacing:-.04em;margin:5px 0 0}h3{font-size:24px;letter-spacing:-.03em;margin:0 0 6px}p{opacity:.65;font-size:14px;margin:0 0 26px}button{font:inherit;color:inherit;cursor:pointer}.close{display:grid;place-items:center;width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:transparent}.close:hover{background:var(--line)}
 .search{display:flex;align-items:center;gap:12px;max-width:680px;margin:20px auto 0;padding:0 20px;height:56px;border-radius:28px;background:var(--surface);color:var(--text-secondary)}.search input{flex:1;min-width:0;border:0;background:none;color:var(--text-primary);font:400 16px Inter,system-ui,sans-serif;outline:none}.layout{display:block;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}nav{display:flex;flex-direction:column;gap:3px;padding:20px;max-width:720px;margin:auto}nav button{display:flex;gap:16px;align-items:center;width:100%;min-height:72px;border:1px solid var(--line);border-radius:6px;background:var(--surface);padding:16px;text-align:left}nav button:first-child{border-radius:22px 22px 6px 6px}nav button:last-child{border-radius:6px 6px 22px 22px}nav button.active{background:color-mix(in srgb,var(--accent) 13%,transparent);color:var(--accent)}nav small{display:block;font-size:10px;opacity:.65;margin-top:3px}.nav-icon{font-size:22px;width:24px;text-align:center}section{padding:26px 20px;min-width:0;max-width:720px;margin:auto}section:empty{display:none}.group{border:1px solid var(--line);border-radius:16px;overflow:hidden}.group-title{padding:14px 16px 5px;font-size:10px;letter-spacing:.12em;opacity:.6}.setting-row{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:0;background:transparent;text-align:left}.setting-row+.setting-row{border-top:1px solid var(--line)}button.setting-row:hover{background:color-mix(in srgb,var(--accent) 8%,transparent)}.source-link{color:inherit;text-decoration:none}.source-link:hover{background:color-mix(in srgb,var(--accent) 8%,transparent)}.row-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);font-size:20px}.row-copy{flex:1;min-width:0}.row-copy strong,.row-copy small{display:block}.row-copy strong{font-size:14px}.row-copy small{font-size:12px;opacity:.6;margin-top:4px}.value{font-size:13px;opacity:.7}.arrow{font-size:24px;opacity:.5}input{accent-color:var(--accent)}.speed{display:block;padding:16px;border-top:1px solid var(--line);font-size:14px}.speed span{display:flex;justify-content:space-between}.speed input{width:100%;margin:18px 0 4px}.back{border:0;background:none;color:var(--accent);padding:0;margin:0 0 18px}.choices{display:grid;gap:10px}.tile{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:14px;background:transparent;padding:8px;text-align:left}.tile[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,transparent)}.preview{width:76px;height:52px;border-radius:9px;flex:none;background:#171720}.grid{background-image:radial-gradient(circle,#8888ee 1px,transparent 2px);background-size:12px 12px}.snow{background-image:radial-gradient(circle,#fff 1px,transparent 2px);background-size:15px 15px}.tile-copy{flex:1}.tile-copy strong,.tile-copy small{display:block}.tile-copy small{font-size:11px;opacity:.6;margin-top:4px}.check{color:var(--accent);padding:8px}footer{padding:14px 28px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--line);font-size:11px;opacity:.65}.motion-note{font-size:12px;margin-top:16px}button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
 @media(max-width:600px){.settings-topbar{min-height:calc(72px + env(safe-area-inset-top));padding:calc(16px + env(safe-area-inset-top)) 20px 16px}.settings-topbar h2{font-size:25px}nav{padding:20px}section{padding:26px 20px 20px}footer{padding:12px 20px calc(12px + env(safe-area-inset-bottom))}}
 @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}

 /* Material expressive connected surfaces */
 .group{border:0;border-radius:0;overflow:visible;display:flex;flex-direction:column;gap:3px}
 .group-title{padding:0 4px 10px;color:var(--accent);opacity:1;font-weight:600}
 .setting-row{min-height:74px;background:color-mix(in srgb,var(--panel) 94%,var(--accent));border:1px solid var(--line);border-radius:6px;transition:border-radius 180ms cubic-bezier(.2,0,0,1),background 180ms,transform 130ms}
 .setting-row:nth-child(2){border-radius:20px 20px 6px 6px}
 .setting-row:last-child{border-radius:6px 6px 20px 20px}
 .setting-row:nth-child(2):last-child{border-radius:20px}
 .setting-row+.setting-row{border-top:1px solid var(--line)}
 button.setting-row:active{transform:scale(.985);border-radius:14px}
 .speed{background:color-mix(in srgb,var(--panel) 94%,var(--accent));border:1px solid var(--line);border-radius:6px 6px 20px 20px}
 .setting-row input[type=checkbox]{appearance:none;position:relative;width:50px;height:30px;flex:none;border-radius:30px;border:2px solid var(--line);background:color-mix(in srgb,var(--panel) 75%,var(--accent));cursor:pointer;transition:background 180ms,border-color 180ms}
 .setting-row input[type=checkbox]::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:currentColor;opacity:.6;transition:transform 200ms cubic-bezier(.2,0,0,1),width 160ms}
 .setting-row input[type=checkbox]:checked{background:var(--accent);border-color:var(--accent)}
 .setting-row input[type=checkbox]:checked::after{transform:translateX(20px);background:var(--panel);opacity:1}
 .choices{gap:3px}
 .tile{border-radius:6px;min-height:72px;transition:border-radius 180ms,background 180ms}
 .tile:first-child{border-radius:20px 20px 6px 6px}
 .tile:last-child{border-radius:6px 6px 20px 20px}
 .tile:active{border-radius:14px;transform:scale(.985)}
 .preview{border-radius:14px;width:82px;height:54px}
 .close:active{transform:scale(.94)}
 @keyframes settings-enter{from{opacity:0;transform:scale(.94) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
 dialog[open] .shell{animation:settings-enter 260ms cubic-bezier(.2,0,0,1) both}
 @media(prefers-reduced-motion:reduce){dialog[open] .shell{animation:none}.setting-row,.tile,.setting-row input[type=checkbox],.setting-row input[type=checkbox]::after{transition:none}}

 .picker-layout{overflow:hidden;display:flex;flex-direction:column}.picker-section{padding:0;max-width:none;width:100%;height:100%;display:flex;flex-direction:column}
 .morphe{--ms:color-mix(in srgb,var(--bg-color) 95%,var(--text-secondary));--sel:color-mix(in srgb,var(--bg-color) 85%,var(--accent));--ol:color-mix(in srgb,var(--text-secondary) 24%,transparent);width:100%;max-width:480px;height:100%;margin:auto;display:flex;flex-direction:column;color:var(--text-primary);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,sans-serif}
 .m-header{padding:calc(46px + env(safe-area-inset-top)) 20px 10px;text-align:center;flex-shrink:0;border:0;display:block}.m-title{display:block;margin:auto;border:0;background:none;color:inherit;font-size:28px;line-height:1.15;font-weight:700;letter-spacing:-.02em;cursor:pointer;padding:0}.m-header p{margin:4px 0 0;font-size:15px;color:var(--text-secondary);opacity:1}.m-scroll{flex:1;min-height:0;overflow-y:auto;padding:8px 14px 108px;scrollbar-width:none}.m-scroll::-webkit-scrollbar{display:none}.morphe svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
 .m-banner{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 16px;border:0;border-radius:18px;background:color-mix(in srgb,var(--bg-color) 78%,var(--accent));color:var(--text-primary);font-size:13.5px;line-height:1.32;font-weight:500;margin-bottom:14px;cursor:pointer}.m-banner.inactive{opacity:.55;filter:grayscale(.35)}.m-banner svg{width:22px;height:22px;color:var(--accent)}
 .m-grid,.m-interval{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.m-tile,.m-seg{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:86px;padding:12px 8px;border-radius:22px;background:var(--ms);border:1.25px solid var(--ol);color:var(--text-primary);font-size:13.5px;font-weight:500;cursor:pointer;transition:transform 130ms,background 160ms,border-color 160ms}.m-tile:active{transform:scale(.965)}.m-tile.selected,.m-seg.selected{background:var(--sel);border-color:var(--accent);font-weight:600}.m-tile svg{width:23px;height:23px;color:var(--accent)}.m-tile.matrix{border-style:dashed}.m-divider{height:1px;background:var(--ol);margin:16px 2px 14px}.m-interval{gap:8px;margin-bottom:14px}.m-seg{gap:5px;min-height:0;padding:12px 6px;border-radius:20px;font-size:12.5px}.m-seg svg{width:20px;height:20px}.m-seg.selected svg{color:var(--accent)}
 .m-toggle{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 18px;border-radius:24px;background:var(--ms);border:1px solid var(--ol);margin-bottom:10px;cursor:pointer}.m-left{display:flex;align-items:center;gap:14px;min-width:0}.m-left svg{width:24px;height:24px;color:var(--accent)}.m-left strong,.m-left small{display:block}.m-left strong{font-size:16px;font-weight:600;line-height:1.2}.m-left small{font-size:12.5px;color:var(--text-secondary);margin-top:2px;line-height:1.28}.m-toggle input{appearance:none;position:relative;width:54px;height:32px;flex-shrink:0;border:0;border-radius:999px;background:color-mix(in srgb,var(--bg-color) 75%,var(--text-secondary));margin:0;cursor:pointer;transition:background 180ms}.m-toggle input:checked{background:var(--accent)}.m-toggle input::after{content:"";position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:var(--bg-color);box-shadow:0 1px 3px #0004;transition:transform 180ms cubic-bezier(.2,0,0,1)}.m-toggle input:checked::after{transform:translateX(22px)}
 .m-footer{position:relative;z-index:12;padding:18px 18px calc(20px + env(safe-area-inset-bottom));background:linear-gradient(to top,var(--bg-color) 48%,transparent);display:flex;justify-content:center;flex-shrink:0}.m-footer button{width:100%;max-width:420px;height:54px;border-radius:999px;border:1.25px solid var(--ol);background:var(--ms);color:var(--text-primary);font-size:17px;font-weight:600;cursor:pointer;box-shadow:0 6px 20px #0001;transition:transform 120ms,background 150ms}.m-footer button:active{transform:scale(.985)}@media(prefers-reduced-motion:reduce){.morphe *{transition:none!important}}


 .account-entry{display:flex;align-items:center;gap:14px;width:calc(100% - 40px);max-width:680px;min-height:78px;margin:20px auto 8px;padding:12px 16px;border:1px solid var(--line);border-radius:20px;background:color-mix(in srgb,var(--bg-color) 91%,var(--accent));text-align:left;color:var(--text-primary);transition:transform 140ms,border-color 160ms}
 .account-entry:active{transform:scale(.99)}
 .account-avatar{width:46px;height:46px;flex:none;display:grid;place-items:center;overflow:hidden;border-radius:50%;background:color-mix(in srgb,var(--accent) 13%,var(--bg-color));color:var(--accent)}
 .account-avatar svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
 .account-avatar img{width:100%;height:100%;object-fit:cover}
 .account-entry-copy{flex:1;min-width:0}.account-entry-copy strong,.account-entry-copy small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.account-entry-copy strong{font-size:14px}.account-entry-copy small{font-size:12px;color:var(--text-secondary);margin-top:4px}
 .account-panel{display:flex;flex-direction:column;gap:22px}
 .account-identity{display:flex;align-items:center;gap:16px;padding:8px 0 22px;border-bottom:1px solid var(--line)}
 .account-avatar-large{width:76px;height:76px}.account-avatar-large svg{width:34px;height:34px}
 .account-identity-copy{min-width:0}.account-identity-copy h3{margin:0 0 5px;overflow-wrap:anywhere}.account-identity-copy p{margin:0;overflow-wrap:anywhere}
 .account-status{font-size:12px;color:var(--accent);font-weight:600}
 .account-action{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;padding:12px 18px;border:1px solid var(--accent);border-radius:16px;background:var(--accent);color:var(--bg-color);font-size:14px;font-weight:650;transition:transform 140ms,opacity 140ms}
 .account-action:active{transform:scale(.99)}.account-action:disabled{opacity:.55;cursor:not-allowed}
 .secondary-action{background:transparent;color:var(--text-primary);border-color:var(--line)}
 .account-welcome{text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;padding:20px 4px 8px}
 .account-welcome h3{margin:2px 0 0}.account-welcome p{max-width:460px;margin:0;line-height:1.65}
 .guest-note{font-size:12px!important;margin-top:0!important;color:var(--text-secondary)}
 .account-error{padding:12px 14px;border:1px solid color-mix(in srgb,#dc2626 40%,transparent);border-radius:12px;color:#dc2626;margin:0!important;overflow-wrap:anywhere}
 .account-footnote{font-size:12px;line-height:1.6;margin:0!important;color:var(--text-secondary)}
 @media(max-width:600px){.account-entry{margin-top:16px}.account-avatar-large{width:64px;height:64px}}

 .nav-icon{color:var(--accent);flex:none}nav button>span:nth-child(2){flex:1}.extra{margin-top:24px}select{color:var(--text-primary);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px;font:inherit}option{background:var(--bg-color);color:var(--text-primary)}
.home-head{position:sticky;top:0;z-index:2;background:var(--bg-color);padding:12px 20px;display:flex;align-items:center;gap:8px;max-width:720px;margin:auto}.home-head .search{flex:1;margin:0;max-width:none;border:1px solid var(--line);border-radius:16px;height:46px}.clear-search{border:0;background:none;color:var(--text-secondary);font-size:22px}nav{gap:20px;padding-top:8px}.home-group{display:flex;flex-direction:column;gap:3px}.home-label{font-size:12px;font-weight:600;color:var(--accent);padding:0 4px 7px}nav .home-group button{min-height:64px;border-radius:6px}nav .home-group button:nth-child(2){border-radius:18px 18px 6px 6px}nav .home-group button:last-child{border-radius:6px 6px 18px 18px}nav .home-group button:nth-child(2):last-child{border-radius:18px}.home-group button:active{transform:scale(.99)}

 /* Settings refinements: a slim scroll indicator and a floating glass search field. */
 .layout{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--text-secondary) 42%,transparent) transparent}
 .layout::-webkit-scrollbar{width:4px;height:4px}
 .layout::-webkit-scrollbar-track{background:transparent}
 .layout::-webkit-scrollbar-thumb{border:1px solid transparent;border-radius:999px;background:color-mix(in srgb,var(--text-secondary) 42%,transparent);background-clip:content-box}
 .home-head{background:transparent;padding:12px 20px 10px;isolation:isolate}
 .home-head .search{height:48px;border:1px solid color-mix(in srgb,var(--text-primary) 17%,transparent);border-radius:999px;background:color-mix(in srgb,var(--bg-color) 48%,transparent);backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);box-shadow:0 8px 26px rgba(0,0,0,.09),inset 0 1px 0 color-mix(in srgb,#fff 22%,transparent);transition:border-color 180ms,box-shadow 180ms,background 180ms}
 .home-head .search:focus-within{border-color:color-mix(in srgb,var(--accent) 48%,transparent);background:color-mix(in srgb,var(--bg-color) 38%,transparent);box-shadow:0 10px 30px rgba(0,0,0,.12),0 0 0 3px color-mix(in srgb,var(--accent) 10%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 28%,transparent)}
 .home-head .search input{font-size:15px}
 @media(prefers-reduced-motion:reduce){.home-head .search{transition:none}}

/* Accurate, consistent line icons and fully composed settings subpages. */
.nav-icon{display:grid;place-items:center;width:38px;height:38px;border:1px solid color-mix(in srgb,var(--accent) 18%,var(--line));border-radius:13px;background:color-mix(in srgb,var(--accent) 7%,var(--bg-color));}
.nav-icon svg,.row-icon svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.home-section-heading svg{fill:none;stroke:var(--accent);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
nav .home-group button{gap:13px;min-height:76px;padding:10px 14px;border:1px solid transparent;border-radius:16px!important}
nav .home-group button:hover{border-color:var(--line);background:color-mix(in srgb,var(--bg-color) 88%,var(--text-secondary))}
nav .home-group button>span:nth-child(2){font-size:14px;font-weight:600}
nav .home-group button small{display:block;margin-top:4px;color:var(--text-secondary);font-size:12px;font-weight:400;line-height:1.35}
.row-icon{display:grid;place-items:center;flex:none;width:38px;height:38px;border:1px solid var(--line);border-radius:12px;background:color-mix(in srgb,var(--bg-color) 90%,var(--accent));color:var(--accent)}
.range-setting{display:block;padding:16px 18px;border-bottom:1px solid var(--line)}
.range-setting>span{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.range-setting strong{font-size:14px;font-weight:600}
.range-setting output{color:var(--accent);font-size:13px;font-variant-numeric:tabular-nums}
.range-setting input[type=range]{display:block;width:100%;accent-color:var(--accent);cursor:pointer}
.group .setting-row:last-child,.group .range-setting:last-child{border-bottom:0}
.group .setting-row{gap:13px;min-height:70px}
.group .setting-row .row-copy{flex:1}
.group .setting-row .row-copy strong{font-size:14px}
.group .setting-row .row-copy small{font-size:12px;line-height:1.4}
.group select{max-width:44%;min-width:104px}
@media(max-width:420px){.group select{max-width:42%;min-width:96px}.range-setting{padding:15px 14px}}

/* Settings hierarchy refinement */
.home-section-heading{display:flex;align-items:center;gap:10px;padding:2px 4px 8px;color:var(--text-primary);font-size:14px;font-weight:650;letter-spacing:-.01em;line-height:18px;min-height:18px}.home-section-heading svg{display:block;flex:0 0 18px;width:18px;height:18px;fill:none;stroke:var(--accent);stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}.home-section-heading span{display:block;line-height:18px}.account-heading{margin:16px auto 0;width:calc(100% - 40px);max-width:680px}.home-group .home-section-heading{padding:0 4px 8px}.page-intro{margin:0 0 22px;max-width:52ch;font-size:14px;line-height:1.65;color:var(--text-secondary)}
@media(max-width:600px){header{padding:18px 18px 16px}.header-actions{gap:8px}.account-heading{margin-top:14px}}

 /* Appearance: faithful ice-blue Theme and Effects surface. */
 .appearance-page{box-sizing:border-box;width:min(680px,calc(100vw - 40px));max-width:none;margin:0 auto;padding:28px 0 40px;display:flex;flex-direction:column;gap:28px}
 .appearance-theme-stack{display:flex;flex-direction:column;gap:10px;min-width:0}
 .appearance-theme-stack,.appearance-ninecr-panel,.appearance-effects{box-sizing:border-box;width:100%;min-width:0}
 .appearance-theme-card,.appearance-ninecr-card,.appearance-effect-row{box-sizing:border-box;width:100%}
 .appearance-theme-stack .appearance-theme-card{width:100%;border-radius:20px}
 .appearance-section{width:100%;max-width:none;margin:0;padding:0;min-width:0}
 .appearance-section-heading{display:flex;align-items:center;gap:10px;padding:0 8px 12px;font-size:20px;font-weight:500;color:var(--text-primary);line-height:24px}
 .appearance-section-heading svg{width:20px;height:20px;flex:none;fill:none;stroke:#006678;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 .appearance-theme-card{padding:22px 18px 24px;border:1px solid var(--line);border-radius:20px;background:var(--surface);display:flex;flex-direction:column;gap:0;transition:border-color .2s ease,background-color .2s ease}.appearance-theme-card .appearance-group-label{padding-left:2px;margin:0 0 8px;color:var(--text-primary);font-size:16px;font-weight:500;line-height:1.35}.appearance-theme-card .appearance-group-label.appearance-spaced{margin-top:16px}
 .appearance-group-label{padding-left:2px;margin:0 0 12px;color:var(--text-primary);font-size:15px;font-weight:600;line-height:1.25}
 .appearance-group-label.appearance-spaced{margin-top:20px}
 .appearance-pill-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;align-items:stretch;width:100%}
 .appearance-pill-grid button{appearance:none;display:flex;min-width:0;min-height:54px;padding:6px 8px;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden;border:1.5px solid rgba(255,255,255,.06);border-radius:4px;background:color-mix(in srgb,var(--bg-color) 88%,var(--text-primary));color:var(--accent);font:inherit;text-align:center;cursor:pointer;transition:border-radius 260ms cubic-bezier(.2,.85,.25,1),background-color 180ms ease,border-color 180ms ease,min-height 220ms cubic-bezier(.2,.85,.25,1),padding 220ms cubic-bezier(.2,.85,.25,1)}
 .appearance-pill-grid button[data-pos="leading"]{border-radius:9999px 4px 4px 9999px}
 .appearance-pill-grid button[data-pos="middle"]{border-radius:4px}
 .appearance-pill-grid button[data-pos="trailing"]{border-radius:4px 9999px 9999px 4px}
 .appearance-pill-grid button[data-pos="single"]{border-radius:9999px}
 .appearance-pill-grid button.active{background:color-mix(in srgb,var(--accent) 22%,var(--bg-color));border-color:var(--accent);border-radius:9999px;color:var(--text-primary)}
 .appearance-pill-grid button svg{width:20px;height:20px;flex:0 0 auto;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:width 200ms cubic-bezier(.2,.85,.25,1),height 200ms cubic-bezier(.2,.85,.25,1)}
 .appearance-pill-grid button svg [fill="currentColor"]{fill:currentColor;stroke:none}
 .appearance-pill-grid .tile-label{display:block;min-width:0;width:max-content;max-width:100%;flex:0 1 auto;margin-inline:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:1.15;font-weight:500;color:var(--text-primary);text-align:center}
 .appearance-pill-grid[data-group="style"] button[data-pos="trailing"] .tile-label{box-sizing:border-box;width:100%;max-width:100%;margin:0;padding-inline:4px;text-align:center;text-align-last:center}
 .appearance-pill-grid button.active .tile-label{color:var(--text-primary);font-weight:600}
 .appearance-pill-grid button:active{transform:scale(.985)}
 @media(max-width:380px){.appearance-pill-grid .tile-label{font-size:11.5px}.appearance-pill-grid button{padding:6px 5px}}
 @media(prefers-reduced-motion:reduce){.appearance-pill-grid button,.appearance-pill-grid button svg{transition:none}}
 /* 9cr-specific customization panel, scoped to this tab so other styles remain untouched. */
 /* The three 9cr controls form one vertical connected group, like Morphe's SettingsGroup. */
 .appearance-ninecr-panel{display:flex;flex-direction:column;gap:3px;min-width:0}
 .appearance-ninecr-card{display:flex;flex-direction:column;gap:18px;min-width:0;padding:20px;border:1px solid var(--line);border-radius:6px;background:var(--surface);transition:background-color 220ms ease,border-color 220ms ease}
 .appearance-ninecr-card:first-child{border-radius:22px 22px 6px 6px}
 .appearance-ninecr-card:last-child{border-radius:6px 6px 22px 22px}
 .appearance-ninecr-card[aria-label="Accent color"]{width:100%;padding:18px 16px;gap:14px}
 .appearance-ninecr-heading{margin:0;color:var(--text-primary);font-size:15.5px;font-weight:600;letter-spacing:-.01em}
 .appearance-swatch-grid{display:grid;width:100%;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
 .appearance-swatch{appearance:none;position:relative;display:grid;place-items:center;width:100%;aspect-ratio:1/1;border:2px solid transparent;border-radius:14px;padding:0;cursor:pointer;transition:border-radius 220ms cubic-bezier(.2,.85,.25,1),transform 140ms ease,box-shadow 180ms ease}
 .appearance-swatch:active{transform:scale(.95)}
 .appearance-swatch svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
 .appearance-swatch-clear,.appearance-swatch-custom{background:color-mix(in srgb,var(--bg-color) 88%,var(--text-primary));color:var(--text-secondary);border-color:var(--line)}
 .appearance-swatch[aria-pressed="true"]{border-radius:14px;box-shadow:0 0 0 2.5px var(--surface),0 0 0 5px var(--ninecr-accent);transform:none}
 .appearance-custom-color-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
 .appearance-ninecr-switch-row{display:flex;align-items:center;justify-content:space-between;gap:14px}
 .appearance-ninecr-switch-meta{display:flex;align-items:center;gap:14px;min-width:0}
 .appearance-ninecr-droplet{width:24px;height:24px;flex:none;fill:none;stroke:var(--ninecr-accent);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 .appearance-ninecr-row-title{margin-bottom:2px;color:var(--text-primary);font-size:15px;font-weight:600}
 .appearance-ninecr-row-sub{color:var(--text-secondary);font-size:12.5px;line-height:1.35}
 .appearance-ninecr-panel .appearance-switch-track{background:color-mix(in srgb,var(--bg-color) 82%,var(--text-secondary))}
 .appearance-ninecr-panel .appearance-switch input:checked+.appearance-switch-track{background:var(--ninecr-accent);border-color:var(--ninecr-accent)}
 .appearance-ninecr-panel .appearance-switch input:checked+.appearance-switch-track .appearance-switch-thumb{color:var(--ninecr-accent)}
 .appearance-yt-preview{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0;padding:14px 16px;border-radius:18px;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.08);transition:background 280ms ease}
 .appearance-yt-left{display:flex;align-items:center;gap:12px;min-width:0}
 .appearance-yt-icon{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:14px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.12)}
 .appearance-yt-icon svg{width:28px;height:20px}
 .appearance-yt-title{margin:0;color:#fff;font-size:18px;font-weight:600;line-height:1.2}
 .appearance-yt-sub{display:flex;align-items:center;gap:5px;margin-top:3px;color:rgba(255,255,255,.92);font-size:13px;font-weight:500}
 .appearance-yt-sub svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 .appearance-yt-wand{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:9999px;background:#fff;color:#111827;box-shadow:0 2px 8px rgba(0,0,0,.14)}
 .appearance-yt-wand svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 .appearance-card-style-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;min-width:0}
 .appearance-card-style-grid button{appearance:none;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:5px;min-width:0;min-height:66px;padding:8px 4px;overflow:hidden;border:2px solid transparent;border-radius:4px;background:color-mix(in srgb,var(--bg-color) 88%,var(--text-primary));color:var(--text-primary);font:inherit;cursor:pointer;transition:border-radius 260ms cubic-bezier(.2,.85,.25,1),background-color 180ms ease,border-color 180ms ease}
 .appearance-card-style-grid button[data-pos="leading"]{border-radius:9999px 4px 4px 9999px}
 .appearance-card-style-grid button[data-pos="middle"]{border-radius:4px}
 .appearance-card-style-grid button[data-pos="trailing"]{border-radius:4px 9999px 9999px 4px}
 .appearance-card-style-grid button.active{border-color:var(--ninecr-accent);border-radius:9999px;background:color-mix(in srgb,var(--ninecr-accent) 18%,var(--bg-color))}
 .appearance-card-style-grid button svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 .appearance-card-style-grid button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:600}
 .appearance-ninecr-helper{margin:0;padding-left:2px;color:var(--text-secondary);font-size:12.5px}
 @media(max-width:480px){.appearance-ninecr-card{padding:17px}.appearance-ninecr-card[aria-label="Accent color"]{padding:18px 16px}.appearance-swatch-grid{grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}.appearance-ninecr-row-sub{font-size:12px}.appearance-card-style-grid button{min-height:62px}}
 @media(max-width:380px){.appearance-ninecr-card{padding:15px}.appearance-ninecr-card[aria-label="Accent color"]{padding:18px 16px}.appearance-swatch-grid{gap:10px}}
 @media(prefers-reduced-motion:reduce){.appearance-ninecr-card,.appearance-swatch,.appearance-card-style-grid button,.appearance-yt-preview{transition:none}}
 .appearance-effects{display:flex;flex-direction:column;gap:3px}
 .appearance-effect-row{display:flex;align-items:center;gap:16px;width:100%;min-width:0;padding:16px 18px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--text-primary);text-align:left;cursor:pointer;transition:border-color .2s,background-color .15s}
 .appearance-effect-row:first-child{border-radius:22px 22px 6px 6px}.appearance-effect-row:last-child{border-radius:6px 6px 22px 22px}
 .appearance-effect-row:active{background:color-mix(in srgb,var(--surface) 88%,var(--accent))}
 .appearance-effect-icon{display:grid;place-items:center;width:24px;height:24px;flex:none;color:var(--accent)}
 .appearance-effect-icon svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 .appearance-effect-copy{flex:1 1 auto;min-width:0}
 .appearance-effect-copy strong,.appearance-effect-copy small{display:block}
 .appearance-effect-copy strong{font-size:16px;font-weight:600;line-height:1.25;color:var(--text-primary)}
 .appearance-effect-copy small{margin-top:3px;font-size:13.5px;font-weight:400;line-height:1.35;color:var(--text-secondary);overflow-wrap:break-word}
 .appearance-switch{position:relative;display:block;width:52px;height:32px;flex:none;cursor:pointer}
 .appearance-switch input{position:absolute;inset:0;z-index:2;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
 .appearance-switch-track{position:absolute;inset:0;border:2px solid var(--text-secondary);border-radius:999px;background:color-mix(in srgb,var(--bg-color) 82%,var(--text-secondary));transition:background .2s,border-color .2s}
 .appearance-switch-thumb{position:absolute;top:50%;left:4px;display:grid;place-items:center;width:20px;height:20px;transform:translateY(-50%);border-radius:50%;background:var(--text-secondary);color:var(--bg-color);font-size:11px;font-weight:700;line-height:1;transition:left .2s,width .2s,height .2s,background .2s,color .2s}
 .appearance-switch input:checked+.appearance-switch-track{border-color:var(--accent);background:var(--accent)}
 .appearance-switch input:checked+.appearance-switch-track .appearance-switch-thumb{left:24px;width:22px;height:22px;background:var(--bg-color);color:var(--accent)}
 .appearance-switch input:focus-visible+.appearance-switch-track{outline:2px solid var(--accent);outline-offset:3px}
 .appearance-chevron{display:grid;place-items:center;flex:none;color:var(--accent)}
 .appearance-chevron svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
 @media(max-width:380px){.appearance-page{padding:24px 0 32px}.appearance-effect-row{gap:12px;padding:15px 14px}.appearance-effect-copy small{font-size:12.5px}.appearance-option-grid button{padding-inline:4px}.appearance-option-grid button span{font-size:12px}}
 @media(prefers-reduced-motion:reduce){.appearance-option-grid button,.appearance-effect-row,.appearance-switch-track,.appearance-switch-thumb{transition:none}}
 /* Color-style selection is intentionally local to Appearance. Preserve 9cr's existing site-wide palette. */
 :global(html[data-9cr-outlines="true"] .settings-topbar),:global(html[data-9cr-outlines="true"] .appearance-theme-card),:global(html[data-9cr-outlines="true"] .appearance-effect-row),:global(html[data-9cr-outlines="true"] .setting-row),:global(html[data-9cr-outlines="true"] .account-entry),:global(html[data-9cr-outlines="true"] .close),:global(html[data-9cr-outlines="true"] .search-trigger),:global(html[data-9cr-outlines="true"] .m-toggle),:global(html[data-9cr-outlines="true"] .m-tile){border:1px solid #8ca1a6}
 :global(html[data-9cr-outlines="true"] .appearance-option-grid button.active){border:2px solid #60b4c8}
 :global(html[data-9cr-blur="false"] .settings-topbar){backdrop-filter:none;-webkit-backdrop-filter:none}
 :global(html[data-9cr-blur="true"] .settings-topbar),:global(html[data-9cr-blur="true"] .appearance-theme-card),:global(html[data-9cr-blur="true"] .appearance-effect-row),:global(html[data-9cr-blur="true"] .m-toggle){backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%)}


 /* Morphe-style HSV accent picker: saturation/value field, hue rail, comparison and hex entry. */
 .appearance-color-picker-backdrop{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:18px;background:rgba(8,12,18,.58);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
 .appearance-color-picker{width:min(100%,420px);max-height:min(90dvh,760px);overflow:auto;padding:22px;border:1px solid color-mix(in srgb,var(--text-primary) 14%,transparent);border-radius:28px;background:var(--bg-color);color:var(--text-primary);box-shadow:0 24px 80px #0005}
 .appearance-picker-heading{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:18px}.appearance-picker-heading h3{margin:0;font-size:18px;font-weight:650}.appearance-picker-heading p{margin:4px 0 0;color:var(--text-secondary);font-size:13px}
 .appearance-picker-comparison{display:flex;width:52px;height:52px;overflow:hidden;border:1px solid color-mix(in srgb,var(--text-primary) 18%,transparent);border-radius:50%;flex:none}.appearance-picker-comparison span{width:50%;height:100%}
 .appearance-picker-sv{position:relative;width:100%;height:clamp(170px,48vw,220px);overflow:hidden;border-radius:18px;background:linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(var(--picker-hue) 100% 50%));touch-action:none;cursor:crosshair}
 .appearance-picker-thumb{position:absolute;width:20px;height:20px;transform:translate(-50%,-50%);border:2px solid white;border-radius:50%;box-shadow:0 1px 5px #0009,0 0 0 1px #0006;pointer-events:none}
 .appearance-picker-hue-label,.appearance-picker-hex-label{display:block;margin:16px 0 7px;color:var(--text-secondary);font-size:12px;font-weight:600}
 .appearance-picker-hue{display:block;width:100%;height:18px;margin:0;appearance:none;border:0;border-radius:999px;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);cursor:pointer}
 .appearance-picker-hue::-webkit-slider-thumb{appearance:none;width:22px;height:22px;border:3px solid white;border-radius:50%;background:hsl(var(--picker-hue) 100% 50%);box-shadow:0 1px 5px #0007}.appearance-picker-hue::-moz-range-thumb{width:17px;height:17px;border:3px solid white;border-radius:50%;background:hsl(var(--picker-hue) 100% 50%);box-shadow:0 1px 5px #0007}
 .appearance-picker-hex{box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid color-mix(in srgb,var(--text-primary) 18%,transparent);border-radius:14px;outline:none;background:var(--elevation-one);color:var(--text-primary);font:500 14px/1.2 ui-monospace,monospace;letter-spacing:.06em}.appearance-picker-hex:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent)}
 .appearance-picker-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:20px}.appearance-picker-actions button{min-height:44px;padding:0 18px;border:0;border-radius:999px;font:600 13px inherit;cursor:pointer}.appearance-picker-actions button:disabled{opacity:.45;cursor:not-allowed}.appearance-picker-cancel{background:var(--elevation-one);color:var(--text-primary)}.appearance-picker-save{background:var(--accent);color:white}
 @media(max-width:420px){.appearance-color-picker{padding:18px;border-radius:24px}.appearance-picker-sv{height:190px}}
 
/* System appearance follows the device while preserving the selected color style. */
 /* Material You browser fallback: use distinct Material 3 surface-container tones.
    Android WebView replaces these seed colours with the device wallpaper palette. */
 :global(html[data-9cr-color-style="material-you"]){
  --accent:#6750A4;--accent-opacity:#6750A42a;--primary:#6750A4;--secondary:#625B71;--tertiary:#7D5260;--matrix-ink:#386641;
  --bg-color:#FFFBFE;--surface:#F7F2FA;--surface-variant:#E7E0EC;--text-primary:#1D1B20;--text-secondary:#49454F;
  --outline:#79747E;--outline-variant:#CAC4D0;
  --surface-container-lowest:#FFFFFF;--surface-container-low:#F7F2FA;--surface-container:#F3EDF7;--surface-container-high:#ECE6F0;--surface-container-highest:#E6E0E9;
  --elevation-one:var(--surface-container-low);--elevation-two:var(--surface-container);--elevation-three:var(--surface-container-high);--elevation-four:var(--surface-container-highest);--elevation-five:var(--surface-container-highest);--elevation-six:var(--surface-variant);
  color-scheme:light
 }
 :global(html[data-theme="light"][data-9cr-color-style="material-you"]){color-scheme:light}
 :global(html[data-theme="dark"][data-9cr-color-style="material-you"]){
  --accent:#D0BCFF;--accent-opacity:#D0BCFF2a;--primary:#D0BCFF;--secondary:#CCC2DC;--tertiary:#EFB8C8;--matrix-ink:#8ABF8E;
  --bg-color:#141218;--surface:#1D1B20;--surface-variant:#49454F;--text-primary:#E6E0E9;--text-secondary:#CAC4D0;
  --outline:#938F99;--outline-variant:#49454F;
  --surface-container-lowest:#0F0D13;--surface-container-low:#1D1B20;--surface-container:#211F26;--surface-container-high:#2B2930;--surface-container-highest:#36343B;
  --elevation-one:var(--surface-container-low);--elevation-two:var(--surface-container);--elevation-three:var(--surface-container-high);--elevation-four:var(--surface-container-highest);--elevation-five:var(--surface-container-highest);--elevation-six:var(--surface-variant);
  color-scheme:dark
 }
 :global(html[data-theme="dark"][data-9cr-color-style="monochrome"]),:global(html[data-9cr-color-style="monochrome"]:not([data-theme])){color-scheme:dark;--bg-color:#191919;--text-primary:#ededed;--text-secondary:#aaa;--accent:#dedede;--accent-opacity:#dedede24;--primary:#dedede;--secondary:#bdbdbd;--tertiary:#888;--elevation-one:#292929;--elevation-two:#292929e8;--elevation-three:#333;--elevation-four:#404040;--elevation-five:#191919ed;--elevation-six:#00000040}
 :global(html[data-9cr-color-style="monochrome"]:not([data-theme])){color-scheme:light;--bg-color:#f7f7f7;--text-primary:#191919;--text-secondary:#555;--accent:#565e68;--accent-opacity:#565e6824;--primary:#565e68;--secondary:#5b6170;--tertiary:#60616a;--elevation-one:#e7e7e7;--elevation-two:#e7e7e7d9;--elevation-three:#dedede;--elevation-four:#c9c9c9;--elevation-five:#f7f7f7ed;--elevation-six:#00000018}
 :global(html[data-theme="light"][data-9cr-color-style="monochrome"]){color-scheme:light;--bg-color:#f7f7f7;--text-primary:#191919;--text-secondary:#555;--accent:#565e68;--accent-opacity:#565e6824;--primary:#565e68;--secondary:#5b6170;--tertiary:#60616a;--elevation-one:#e7e7e7;--elevation-two:#e7e7e7d9;--elevation-three:#dedede;--elevation-four:#c9c9c9;--elevation-five:#f7f7f7ed;--elevation-six:#00000018}
 @media(prefers-color-scheme:dark){
  :global(html:not([data-theme])[data-9cr-color-style="material-you"]){color-scheme:dark;--bg-color:#141218;--surface:#1D1B20;--surface-variant:#49454F;--text-primary:#E6E0E9;--text-secondary:#CAC4D0;--accent:#D0BCFF;--accent-opacity:#D0BCFF2a;--primary:#D0BCFF;--secondary:#CCC2DC;--tertiary:#EFB8C8;--surface-container-lowest:#0F0D13;--surface-container-low:#1D1B20;--surface-container:#211F26;--surface-container-high:#2B2930;--surface-container-highest:#36343B;--elevation-one:var(--surface-container-low);--elevation-two:var(--surface-container);--elevation-three:var(--surface-container-high);--elevation-four:var(--surface-container-highest);--elevation-five:var(--surface-container-highest);--elevation-six:var(--surface-variant)}
  :global(html:not([data-theme])[data-9cr-color-style="monochrome"]){color-scheme:dark;--bg-color:#191919;--text-primary:#ededed;--text-secondary:#aaa;--accent:#dedede;--accent-opacity:#dedede24;--primary:#dedede;--secondary:#bdbdbd;--tertiary:#888;--elevation-one:#292929;--elevation-two:#292929e8;--elevation-three:#333;--elevation-four:#404040;--elevation-five:#191919ed;--elevation-six:#00000040}
 }
 :global(html[data-9cr-outlines="true"] button),:global(html[data-9cr-outlines="true"] a),:global(html[data-9cr-outlines="true"] article),:global(html[data-9cr-outlines="true"] [role="button"]){border:1px solid #8ca1a6}


 /* Reader controls use the same connected, morphing pill language as Appearance. */
 .reader-choice-block{display:flex;flex-direction:column;gap:11px;padding:16px;border-bottom:0}
 .reader-choice-copy strong,.reader-choice-copy small{display:block}
 .reader-choice-copy strong{font-size:14px;font-weight:600;color:var(--text-primary)}
 .reader-choice-copy small{margin-top:4px;font-size:12px;line-height:1.4;color:var(--text-secondary)}
 .reader-pill-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;width:100%;align-items:stretch}
 .reader-pill-grid button{appearance:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:0;min-height:48px;padding:8px 5px;border:1.5px solid color-mix(in srgb,var(--text-primary) 9%,transparent);border-radius:4px;background:color-mix(in srgb,var(--bg-color) 88%,var(--text-primary));color:var(--text-primary);font:500 12.5px/1.15 Inter,system-ui,sans-serif;text-align:center;cursor:pointer;transition:border-radius 240ms cubic-bezier(.2,.85,.25,1),background-color 180ms,border-color 180ms,color 180ms,transform 140ms}
 .reader-pill-grid button>span{display:block;box-sizing:border-box;width:100%;min-width:0;max-width:100%;flex:0 1 auto;margin:0;padding-inline:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;text-align-last:center}
 .reader-pill-grid button:first-child{border-radius:9999px 4px 4px 9999px}
 .reader-pill-grid button:last-child{border-radius:4px 9999px 9999px 4px}
 .reader-pill-grid button.active{border-color:var(--accent);border-radius:9999px;background:color-mix(in srgb,var(--accent) 22%,var(--bg-color));color:var(--text-primary);font-weight:650}
 .reader-pill-grid button:active{transform:scale(.975)}
 .reader-pill-grid button:focus-visible{outline:2px solid var(--accent);outline-offset:3px;z-index:1}
 .reader-alignment-pills{grid-template-columns:repeat(3,minmax(0,1fr))}
 @media(max-width:380px){.reader-choice-block{padding-inline:12px}.reader-pill-grid button{min-height:46px;padding-inline:3px;font-size:11.5px}}
 @media(prefers-reduced-motion:reduce){.reader-pill-grid button{transition:none}}


/* Connected tactile sliders — preserve the active 9cr theme palette. */
.range-setting{display:flex;flex-direction:column;gap:12px;min-width:0;padding:16px 18px 14px;border:1px solid var(--line);background:var(--surface);transition:background-color 240ms ease,border-color 180ms ease}
.range-setting-header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0!important}
.range-setting-header strong{font-size:14px;font-weight:600;color:var(--text-primary)}
.range-setting-header output{min-width:54px;padding:4px 10px;border-radius:9999px;background:color-mix(in srgb,var(--accent) 12%,var(--surface));color:var(--accent);font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;text-align:center}
.range-setting:has(+ .range-setting){border-radius:20px 20px 4px 4px}
.range-setting + .range-setting{border-top:0;border-radius:4px}
.range-setting + .range-setting:not(:has(+ .range-setting)){border-radius:4px 4px 20px 20px}
.range-setting:not(:has(+ .range-setting)):not(.range-setting + .range-setting){border-radius:20px}
.slider-row{display:flex;align-items:center;gap:10px;min-width:0}
.stepper-btn{appearance:none;display:grid;place-items:center;flex:0 0 28px;width:28px;height:28px;padding:0;border:1px solid var(--line);border-radius:9999px;background:transparent;color:var(--text-secondary);font-size:17px;line-height:1;cursor:pointer;transition:background-color 140ms ease,color 140ms ease,transform 120ms ease,border-color 140ms ease}
.stepper-btn:hover{background:color-mix(in srgb,var(--text-primary) 7%,transparent);border-color:color-mix(in srgb,var(--accent) 38%,var(--line));color:var(--text-primary)}
.stepper-btn:active{transform:scale(.9)}
.range-wrap{position:relative;display:flex;align-items:center;flex:1;min-width:0;height:28px}
.slider-input{-webkit-appearance:none;appearance:none;display:block;width:100%;height:8px;margin:0;border:0;border-radius:9999px;outline:none;background:linear-gradient(to right,var(--accent) 0%,var(--accent) var(--pct,50%),color-mix(in srgb,var(--text-secondary) 22%,var(--surface)) var(--pct,50%),color-mix(in srgb,var(--text-secondary) 22%,var(--surface)) 100%);cursor:pointer;transition:height 160ms cubic-bezier(.2,.85,.25,1)}
.slider-input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:20px;height:20px;border:2.5px solid var(--accent);border-radius:9999px;background:var(--surface);box-shadow:0 2px 7px rgba(0,0,0,.22);cursor:grab;transition:width 180ms cubic-bezier(.2,.85,.25,1),height 180ms cubic-bezier(.2,.85,.25,1),background-color 180ms ease,box-shadow 180ms ease}
.slider-input::-moz-range-thumb{width:20px;height:20px;border:2.5px solid var(--accent);border-radius:9999px;background:var(--surface);box-shadow:0 2px 7px rgba(0,0,0,.22);cursor:grab;transition:width 180ms cubic-bezier(.2,.85,.25,1),height 180ms cubic-bezier(.2,.85,.25,1),background-color 180ms ease,box-shadow 180ms ease}
.slider-input:hover::-webkit-slider-thumb,.slider-input:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 5px color-mix(in srgb,var(--accent) 18%,transparent),0 2px 7px rgba(0,0,0,.22)}
.slider-input:hover::-moz-range-thumb,.slider-input:focus-visible::-moz-range-thumb{box-shadow:0 0 0 5px color-mix(in srgb,var(--accent) 18%,transparent),0 2px 7px rgba(0,0,0,.22)}
.slider-input:active::-webkit-slider-thumb{width:8px;height:24px;border-width:0;background:var(--accent);box-shadow:0 0 0 6px color-mix(in srgb,var(--accent) 20%,transparent);cursor:grabbing}
.slider-input:active::-moz-range-thumb{width:8px;height:24px;border-width:0;background:var(--accent);box-shadow:0 0 0 6px color-mix(in srgb,var(--accent) 20%,transparent);cursor:grabbing}
.slider-input:focus-visible{outline:none}
@media(max-width:420px){.range-setting{padding:15px 14px 13px}.slider-row{gap:8px}}
@media(prefers-reduced-motion:reduce){.range-setting,.stepper-btn,.slider-input,.slider-input::-webkit-slider-thumb,.slider-input::-moz-range-thumb{transition:none}}
/* Reader settings use connected Material-style vertical cards with 20px outer / 4px inner corners. */
.group.reader-reading-group,.group.extra{display:flex;flex-direction:column;gap:16px;padding:0;border:0;border-radius:0;background:transparent;overflow:visible}
.group.reader-reading-group>.group-title,.group.extra>.group-title{padding:0 4px 0}
.reader-connected-stack{display:flex;flex-direction:column;gap:3px;min-width:0}
.reader-choice-stack .reader-choice-block,.reader-typography-stack .range-setting,.reader-typography-stack .reader-choice-block,.reader-lighting-stack .range-setting,.reader-lighting-stack .reader-page-turn-card{min-width:0;border:1px solid var(--line);border-radius:4px;background:var(--surface)}
.reader-choice-stack .reader-choice-block,.reader-typography-stack .reader-choice-block{padding:16px}
.reader-choice-stack .reader-choice-block:first-child,.reader-typography-stack>*:first-child,.reader-lighting-stack>*:first-child{border-radius:20px 20px 4px 4px}
.reader-choice-stack .reader-choice-block:last-child,.reader-typography-stack>*:last-child,.reader-lighting-stack>*:last-child{border-radius:4px 4px 20px 20px}
.reader-typography-stack .range-setting{padding:16px 18px 14px}
.reader-typography-stack .range-setting+.range-setting{border-top:1px solid var(--line)}
.reader-typography-stack .reader-choice-block{display:flex;flex-direction:column;gap:11px}
.reader-lighting-stack .range-setting{padding:16px 18px 14px}
.reader-lighting-stack .reader-page-turn-card{display:flex;align-items:center;gap:12px;min-height:70px;padding:14px 16px;border-top:1px solid var(--line)}
.reader-lighting-stack .reader-page-turn-card .row-copy{flex:1;min-width:0}
.reader-preview{margin:0}
@media(max-width:420px){.reader-choice-stack .reader-choice-block,.reader-typography-stack .reader-choice-block{padding:15px 14px}.reader-typography-stack .range-setting,.reader-lighting-stack .range-setting{padding:15px 14px 13px}}




/* Live mini-reader preview — geometry and hierarchy follow the supplied reference. */
.reader-preview{overflow:hidden;border:1px solid color-mix(in srgb,var(--text-primary) 7%,transparent);border-radius:20px;background:var(--surface);transition:background-color 240ms ease,border-color 240ms ease}
.reader-preview-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;border-bottom:1px solid color-mix(in srgb,var(--text-primary) 7%,transparent);font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--text-secondary)}
.reader-preview-bar span:last-child{font-size:11px;font-weight:600;letter-spacing:0;font-variant-numeric:tabular-nums;text-align:right;text-transform:none}
.reader-sample-wrap{min-height:112px;padding:18px;overflow:hidden;transition:padding 140ms cubic-bezier(.2,.85,.25,1),filter 160ms ease}
.reader-sample-text{margin:0;font-family:Georgia,"Times New Roman",serif;color:var(--text-primary);font-size:17px;line-height:1.6;transition:font-size 120ms ease,line-height 120ms ease,color 240ms ease}
.reader-sample-wrap.preview-auto{background:var(--bg-color);color:var(--text-primary)}
.reader-sample-wrap.preview-auto .reader-sample-text{color:var(--text-primary)}
.reader-sample-wrap.preview-light{background:#fafbfd;color:#111827}
.reader-sample-wrap.preview-light .reader-sample-text{color:#111827}
.reader-sample-wrap.preview-sepia{background:#f1e6d2;color:#514331}
.reader-sample-wrap.preview-sepia .reader-sample-text{color:#514331}
.reader-sample-wrap.preview-dark{background:#121a1d;color:#eef4f6}
.reader-sample-wrap.preview-dark .reader-sample-text{color:#eef4f6}
@media(prefers-reduced-motion:reduce){.reader-preview,.reader-sample-wrap,.reader-sample-text{transition:none}}


  /* Shared glass-canvas finish. Values are user-controlled in Appearance and applied app-wide. */
  :global(.settings-topbar),:global(.account-entry),:global(.setting-row),:global(.appearance-theme-card),:global(.appearance-ninecr-card),:global(.appearance-effect-row),:global(.m-toggle),:global(.m-tile),:global(.nav-container),:global(.page-canvas-heading),:global(.museum-heading),:global(.collection-card),:global(.community-preview-card),:global(.music-player-card),:global(.fragment-card){--9cr-surface-alpha:var(--9cr-canvas-opacity,.86)}
  :global(.settings-topbar){position:sticky;isolation:isolate;overflow:hidden;background:color-mix(in srgb,var(--accent) calc(var(--9cr-canvas-color,34)*1%),color-mix(in srgb,var(--bg-color) calc(var(--9cr-canvas-opacity,.78)*100%),transparent));box-shadow:0 8px 28px rgba(0,0,0,.07),inset 0 1px 0 rgba(255,255,255,calc(var(--9cr-gloss,.58)*.55))}
  :global(.settings-topbar::before){content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(155deg,rgba(255,255,255,var(--9cr-gloss,.58)) 0%,rgba(255,255,255,calc(var(--9cr-gloss,.58)*.18)) 34%,transparent 72%)}
  :global(.settings-topbar h2),:global(.settings-topbar .header-actions){position:relative;z-index:1}
  :global(.account-entry),:global(.setting-row),:global(.group),:global(.range-setting),:global(.reader-choice-block),:global(.reader-page-turn-card),:global(nav .home-group button),:global(.appearance-theme-card),:global(.appearance-ninecr-card),:global(.appearance-effect-row),:global(.m-toggle),:global(.m-tile){background:color-mix(in srgb,var(--accent) calc(var(--9cr-canvas-color,34)*1%),color-mix(in srgb,var(--bg-color) calc(var(--9cr-canvas-opacity,.78)*100%),transparent));box-shadow:inset 0 1px 0 rgba(255,255,255,var(--9cr-gloss,.58)),0 5px 18px rgba(0,0,0,calc(var(--9cr-gloss,.58)*.055))}
  :global(.appearance-finish-card){display:flex;flex-direction:column;gap:0;overflow:hidden;border:1px solid var(--line);border-radius:20px;background:color-mix(in srgb,var(--accent) calc(var(--9cr-canvas-color,34)*1%),color-mix(in srgb,var(--bg-color) calc(var(--9cr-canvas-opacity,.78)*100%),transparent));box-shadow:inset 0 1px 0 rgba(255,255,255,var(--9cr-gloss,.58)),0 8px 24px rgba(0,0,0,.045);backdrop-filter:blur(18px) saturate(145%);-webkit-backdrop-filter:blur(18px) saturate(145%)}
  :global(.appearance-finish-control){display:flex;flex-direction:column;gap:7px;padding:17px 18px;border-bottom:1px solid var(--line)}
  :global(.appearance-finish-control:last-child){border-bottom:0}
  :global(.appearance-finish-control>span){display:flex;justify-content:space-between;align-items:center;gap:12px}
  :global(.appearance-finish-control strong){font-size:14px;font-weight:650;color:var(--text-primary)}
  :global(.appearance-finish-control output){font-size:12px;color:var(--accent);font-variant-numeric:tabular-nums}
  :global(.appearance-finish-control small){font-size:12px;line-height:1.4;color:var(--text-secondary)}
  :global(.appearance-finish-control input){width:100%;accent-color:var(--accent);cursor:pointer}
  :global(html[data-9cr-blur="false"] .settings-topbar),:global(html[data-9cr-blur="false"] .appearance-finish-card){backdrop-filter:none;-webkit-backdrop-filter:none}
  :global(html[data-9cr-blur="true"] .settings-topbar),:global(html[data-9cr-blur="true"] .appearance-finish-card){backdrop-filter:blur(20px) saturate(150%);-webkit-backdrop-filter:blur(20px) saturate(150%)}
  @media(prefers-reduced-motion:reduce){:global(.appearance-finish-card),:global(.appearance-finish-control){transition:none}}

</style>

