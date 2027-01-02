const dec = new TextDecoder();
const xml = bytes => new DOMParser().parseFromString(dec.decode(bytes),'application/xml');
const attr = (node,key) => node?.getAttribute(key) || '';
const resolve = (base, href) => {
 const u = new URL(href, 'https://epub.invalid/' + base);
 if(u.origin !== 'https://epub.invalid') return '';
 return decodeURIComponent(u.pathname.slice(1));
};
export async function openEpub(url) {
 const response=await fetch(url); if(!response.ok) throw Error('Book unavailable');
 const data=new Uint8Array(await response.arrayBuffer()), view=new DataView(data.buffer);
 let end=-1; for(let i=data.length-22;i>=Math.max(0,data.length-65557);i--) if(view.getUint32(i,true)===0x06054b50){end=i;break;}
 if(end<0) throw Error('Invalid EPUB archive');
 const entries=new Map(); let p=view.getUint32(end+16,true);
 for(let n=view.getUint16(end+10,true);n--;){
  if(view.getUint32(p,true)!==0x02014b50) throw Error('Invalid ZIP directory');
  const method=view.getUint16(p+10,true), size=view.getUint32(p+20,true), nl=view.getUint16(p+28,true), el=view.getUint16(p+30,true), cl=view.getUint16(p+32,true), offset=view.getUint32(p+42,true);
  entries.set(dec.decode(data.slice(p+46,p+46+nl)),{method,size,offset}); p+=46+nl+el+cl;
 }
 async function read(path){
  const e=entries.get(path); if(!e) throw Error('Missing EPUB resource: '+path);
  const start=e.offset+30+view.getUint16(e.offset+26,true)+view.getUint16(e.offset+28,true), bytes=data.slice(start,start+e.size);
  if(e.method===0) return bytes;
  if(e.method!==8 || typeof DecompressionStream==='undefined') throw Error('This browser cannot decompress EPUB files');
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
 }
 const container=xml(await read('META-INF/container.xml'));
 const opf=attr(container.getElementsByTagName('rootfile')[0],'full-path'); if(!opf) throw Error('EPUB package missing');
 const packageDoc=xml(await read(opf)), items=[...packageDoc.getElementsByTagName('item')];
 const manifest=new Map(items.map(i=>[attr(i,'id'),{path:resolve(opf,attr(i,'href')),type:attr(i,'media-type'),properties:attr(i,'properties')}]));
 let chapters=[...packageDoc.getElementsByTagName('itemref')].map(i=>manifest.get(attr(i,'idref'))).filter(Boolean);
 if(!chapters.length) throw Error('No readable chapters');
 const urls=new Map();
 async function asset(path,type){if(!entries.has(path)) return ''; if(!urls.has(path)) urls.set(path,URL.createObjectURL(new Blob([await read(path)],{type})));return urls.get(path);}
 const coverId=attr([...packageDoc.getElementsByTagName('meta')].find(i=>attr(i,'name')==='cover'),'content');
 const cover=items.find(i=>attr(i,'properties').split(' ').includes('cover-image')) || items.find(i=>attr(i,'id')===coverId);
 const coverItem=cover&&manifest.get(attr(cover,'id'));
 const guide=packageDoc.querySelector('guide reference[type="cover"]');
 let coverPath=coverItem?.path||'';
 if(!coverPath&&guide){const gp=resolve(opf,attr(guide,'href'));if(entries.has(gp)){try{const gd=new DOMParser().parseFromString(dec.decode(await read(gp)),'text/html');const im=gd.querySelector('img[src],image[href],image[xlink\\:href]');if(im)coverPath=resolve(gp,im.getAttribute('src')||im.getAttribute('href')||im.getAttribute('xlink:href'));}catch{}}}
 const coverUrl=coverPath?await asset(coverPath,coverItem?.type||'image/'+(coverPath.split('.').pop()==='jpg'?'jpeg':coverPath.split('.').pop())):'';
 const salawatPaths=new Set();
 if(/secrets-of-divine-love/i.test(url)){
  const occurrences=new Map();
  for(const item of chapters){const d=new DOMParser().parseFromString(dec.decode(await read(item.path)),'text/html');const seen=new Set();for(const el of d.querySelectorAll('img[src],image[href],image[xlink\\:href]')){const v=el.getAttribute('src')||el.getAttribute('href')||el.getAttribute('xlink:href');if(v)seen.add(resolve(item.path,v));}for(const path of seen)occurrences.set(path,(occurrences.get(path)||0)+1);}
  for(const [path,count] of occurrences){if(count<2||path===coverPath)continue;try{const bytes=await read(path);const bitmap=await createImageBitmap(new Blob([bytes]));if(bitmap.width>300||bitmap.height>150||bitmap.width/bitmap.height<1||bitmap.width/bitmap.height>5){bitmap.close();continue;}const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);bitmap.close();const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let light=0,dark=0,colored=0;for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]<20)continue;const lo=Math.min(pixels[i],pixels[i+1],pixels[i+2]),hi=Math.max(pixels[i],pixels[i+1],pixels[i+2]);if(hi-lo>25)colored++;if(lo>225)light++;if(hi<90)dark++;}const n=canvas.width*canvas.height;if(light/n>.6&&dark/n>.01&&colored/n<.02)salawatPaths.add(path);}catch{}}
 }
 async function render(item){
  const doc=new DOMParser().parseFromString(dec.decode(await read(item.path)),'text/html');
  doc.querySelectorAll('script,iframe,object,embed,form,base,meta,link').forEach(n=>n.remove());
  for(const el of doc.querySelectorAll('*')) for(const a of [...el.attributes]) {
   if(/^on/i.test(a.name)||['srcdoc','action','formaction'].includes(a.name)||/url\s*\(|expression\s*\(/i.test(a.value)) el.removeAttribute(a.name);
  }
  for(const el of doc.querySelectorAll('img[src],image[href],image[xlink\\:href]')){
   const key=el.hasAttribute('src')?'src':el.hasAttribute('href')?'href':'xlink:href', val=el.getAttribute(key);
   const path=resolve(item.path,val); const resource=manifest.size?[...manifest.values()].find(x=>x.path===path):null; const ext=path.split('.').pop().toLowerCase(); const type=resource?.type||({'svg':'image/svg+xml','jpg':'image/jpeg','jpeg':'image/jpeg','png':'image/png','gif':'image/gif','webp':'image/webp','avif':'image/avif'}[ext]||'application/octet-stream'); const target=/^(data:image\/|blob:)/i.test(val)?val:await asset(path,type);
   if(target){el.setAttribute(key,target);if(el.tagName.toLowerCase()==='image'){el.setAttribute('href',target);el.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',target);}if(salawatPaths.has(path)){const targetEl=el.tagName.toLowerCase()==='image'?el.closest('svg')||el:el;targetEl.classList.add('reader-salawat');}} else {if(el.tagName.toLowerCase()==='image') el.closest('svg')?.remove();el.remove();}
  }
  for(const a of doc.querySelectorAll('a[href]')) { const href=a.getAttribute('href'); if(href.startsWith('#')) continue; const path=resolve(item.path,href); const next=chapters.findIndex(c=>c.path===path); if(next>=0) a.setAttribute('href','#'); else a.removeAttribute('href'); }
  for(const svg of doc.querySelectorAll('svg')){if(!svg.querySelector('image, text, path, rect, circle'))svg.remove();}
  const hasText=!!doc.body.textContent.trim(), hasMedia=!!doc.body.querySelector('img,svg');
  if(!hasText&&!hasMedia)return null;
  const media=[...doc.body.querySelectorAll('img, image')];const paths=media.map(el=>el.getAttribute('src')||el.getAttribute('href')||el.getAttribute('xlink:href'));
  if(coverUrl&&!hasText&&paths.length&&paths.every(v=>v===coverUrl))return null;
  return doc.body.innerHTML;
 }
 const original=chapters.slice();const nav=[...manifest.values()].find(i=>i.properties.split(/\s+/).includes('nav'));let references=[];if(nav){try{const nd=xml(await read(nav.path));const pn=[...nd.getElementsByTagNameNS('*','nav')].find(n=>(n.getAttributeNS('http://www.idpf.org/2007/ops','type')||n.getAttribute('epub:type')||'').split(/\s+/).includes('page-list'));if(pn){references=[...pn.getElementsByTagNameNS('*','a')].map(a=>{const href=a.getAttribute('href')||'';const [file,fragment='']=href.split('#');const path=file?resolve(nav.path,file):nav.path;return {path,fragment:decodeURIComponent(fragment),label:a.textContent.trim()};}).filter(x=>x.label);}}catch{}}const rendered=await Promise.all(original.map(render));const coverDocPath=guide?resolve(opf,attr(guide,'href')):'';const first=original[0];const firstName=first?.path.split('/').pop().toLowerCase();const firstIsCover=!!coverUrl&&!!first&&(first.path===coverDocPath||['titlepage','cover'].some(name=>firstName===name||firstName.startsWith(name+'.')));const pages=[],pageMap=[];if(coverUrl)pages.push('<div class="reader-cover"><img src="'+coverUrl+'" alt="Book cover"></div>');for(let i=0;i<rendered.length;i++){if(i===0&&firstIsCover)continue;if(rendered[i]!==null){const section=pages.length;pages.push(rendered[i]);for(const ref of references.filter(x=>x.path===original[i].path))pageMap.push({section,fragment:ref.fragment,label:ref.label});}}chapters=pages;
 async function chapter(index){return pages[index]||'';}
 return {count:chapters.length,cover:coverUrl,chapter,pageMap,dispose(){urls.forEach(URL.revokeObjectURL);urls.clear();}};
}