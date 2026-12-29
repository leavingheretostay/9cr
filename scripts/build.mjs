// Cloudflare injects NODE_OPTIONS=--use-openssl-ca, which Node workers reject.
// Remove that inherited option before starting Vite/SvelteKit build workers.
delete process.env.NODE_OPTIONS;


import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {inflateRawSync} from 'node:zlib';
import path from 'node:path';
const catalog=JSON.parse(await readFile('static/books/catalog.json','utf8'));
await mkdir('static/books/covers',{recursive:true});
for(const book of catalog){
 const zip=await readFile('static'+book.file);let end=-1;
 for(let i=zip.length-22;i>=Math.max(0,zip.length-65557);i--)if(zip.readUInt32LE(i)===0x06054b50){end=i;break;}
 if(end<0)throw Error('Invalid EPUB '+book.file);
 const entries=new Map();let p=zip.readUInt32LE(end+16);
 for(let n=zip.readUInt16LE(end+10);n--;){const method=zip.readUInt16LE(p+10),size=zip.readUInt32LE(p+20),nl=zip.readUInt16LE(p+28),el=zip.readUInt16LE(p+30),cl=zip.readUInt16LE(p+32),offset=zip.readUInt32LE(p+42);entries.set(zip.toString('utf8',p+46,p+46+nl),{method,size,offset});p+=46+nl+el+cl;}
 const read=k=>{const e=entries.get(k);if(!e)throw Error('Missing '+k);const start=e.offset+30+zip.readUInt16LE(e.offset+26)+zip.readUInt16LE(e.offset+28);const b=zip.subarray(start,start+e.size);if(e.method===0)return b;if(e.method===8)return inflateRawSync(b);throw Error('Unsupported ZIP method');};
 const attr=(s,k)=>{const m=s.match(new RegExp('(?:^|\\\\s)'+k+'\\\\s*=\\\\s*["\\\x27]([^"\\\x27]+)["\\\x27]'));return m?.[1]?.replace(/&amp;/g,'&')||'';};
 const container=read('META-INF/container.xml').toString();const opf=attr(container.match(/<rootfile\\b[^>]*>/i)?.[0]||'','full-path');if(!opf)throw Error('Missing OPF');
 const doc=read(opf).toString();const items=[...doc.matchAll(/<item\\b[^>]*>/gi)].map(m=>m[0]);const meta=[...doc.matchAll(/<meta\\b[^>]*>/gi)].map(m=>m[0]).find(t=>attr(t,'name')==='cover');const id=attr(meta||'','content');
 const cover=items.find(t=>attr(t,'properties').split(/\\s+/).includes('cover-image'))||items.find(t=>attr(t,'id')===id);
 let target=cover&&path.posix.normalize(path.posix.join(path.posix.dirname(opf),decodeURIComponent(attr(cover,'href'))));
 if(!target){const guide=[...doc.matchAll(/<reference\\b[^>]*>/gi)].map(m=>m[0]).find(t=>attr(t,'type')==='cover');if(guide){const gp=path.posix.normalize(path.posix.join(path.posix.dirname(opf),decodeURIComponent(attr(guide,'href'))));const gd=read(gp).toString();const im=gd.match(/<(?:img|image)\\b[^>]*>/i)?.[0]||'';const src=attr(im,'src')||attr(im,'href')||attr(im,'xlink:href');if(src)target=path.posix.normalize(path.posix.join(path.posix.dirname(gp),decodeURIComponent(src)));}}
 if(!target)throw Error('No cover for '+book.title);const ext=path.posix.extname(target).toLowerCase();if(!['.jpg','.jpeg','.png','.webp'].includes(ext))throw Error('Unsupported cover '+target);await writeFile('static/books/covers/'+book.id+ext,read(target));book.cover='/books/covers/'+book.id+ext;
}
await writeFile('static/books/catalog.json',JSON.stringify(catalog,null,2)+'\\n');

const { build } = await import('vite');
await build();
