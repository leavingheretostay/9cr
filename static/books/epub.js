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
 const chapters=[...packageDoc.getElementsByTagName('itemref')].map(i=>manifest.get(attr(i,'idref'))).filter(Boolean);
 if(!chapters.length) throw Error('No readable chapters');
 const urls=new Map();
 async function asset(path,type){if(!entries.has(path)) return ''; if(!urls.has(path)) urls.set(path,URL.createObjectURL(new Blob([await read(path)],{type})));return urls.get(path);}
 const coverId=attr([...packageDoc.getElementsByTagName('meta')].find(i=>attr(i,'name')==='cover'),'content');
 const cover=items.find(i=>attr(i,'properties').split(' ').includes('cover-image')) || items.find(i=>attr(i,'id')===coverId);
 const coverItem=cover&&manifest.get(attr(cover,'id'));
 const coverUrl=coverItem?await asset(coverItem.path,coverItem.type):'';
 async function chapter(index){
  const item=chapters[index], doc=new DOMParser().parseFromString(dec.decode(await read(item.path)),'text/html');
  doc.querySelectorAll('script,iframe,object,embed,form,base,meta,link').forEach(n=>n.remove());
  for(const el of doc.querySelectorAll('*')) for(const a of [...el.attributes]) {
   if(/^on/i.test(a.name)||['srcdoc','action','formaction'].includes(a.name)||/url\s*\(|expression\s*\(/i.test(a.value)) el.removeAttribute(a.name);
  }
  for(const el of doc.querySelectorAll('img[src],image[href],image[xlink\\:href]')){
   const key=el.hasAttribute('src')?'src':el.hasAttribute('href')?'href':'xlink:href', val=el.getAttribute(key);
   const path=resolve(item.path,val); const target=await asset(path,'image/'+(path.split('.').pop()==='svg'?'svg+xml':path.split('.').pop()==='jpg'?'jpeg':path.split('.').pop()));
   if(target) el.setAttribute(key,target); else el.removeAttribute(key);
  }
  for(const a of doc.querySelectorAll('a[href]')) { const href=a.getAttribute('href'); if(href.startsWith('#')) continue; const path=resolve(item.path,href); const next=chapters.findIndex(c=>c.path===path); if(next>=0) a.setAttribute('href','#'); else a.removeAttribute('href'); }
  return doc.body.innerHTML;
 }
 return {count:chapters.length,cover:coverUrl,chapter,dispose(){urls.forEach(URL.revokeObjectURL);urls.clear();}};
}