import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
async function walk(dir){const files=[];for(const f of await readdir(dir,{withFileTypes:true})){if(f.isDirectory())files.push(...await walk(`${dir}/${f.name}`));else if(!['sw.js','_headers','_redirects'].includes(f.name))files.push(`${dir}/${f.name}`);}return files;}
const files=await walk('dist');const hash=createHash('sha256');hash.update(await readFile('scripts/build-sw.mjs'));for(const file of files)hash.update(await readFile(file));const cache='form-'+hash.digest('hex').slice(0,12);
await writeFile('dist/sw.js',`const CACHE=${JSON.stringify(cache)};const ASSETS=${JSON.stringify(files.map(f=>'/'+f.slice(5)))};
function withoutRedirect(response){return response?.redirected?new Response(response.body,{status:response.status,statusText:response.statusText,headers:response.headers}):response;}
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));for(const name of await caches.keys()){if(!name.startsWith('form-'))continue;const existing=await caches.open(name);const page=await existing.match('/index.html');if(page?.redirected)await existing.put('/index.html',withoutRedirect(page));}})()));
self.addEventListener('message',event=>{if(event.data==='ACTIVATE'&&event.source?.url&&new URL(event.source.url).origin===self.location.origin)self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await caches.delete('form-animation-media-v1');
 // Keep older shells while another tab may still be using them. Otherwise retain one rollback shell.
 const clients=await self.clients.matchAll({type:'window'});
 if(clients.length<=1){const old=(await caches.keys()).filter(n=>/^form-[a-f0-9]{12}$/.test(n)&&n!==CACHE);for(const name of old.slice(0,-1))await caches.delete(name);}
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname.startsWith('/animations/')||url.pathname.startsWith('/previews/')){event.respondWith(Promise.resolve(new Response('Removed',{status:410})));return;}
 event.respondWith(caches.open(CACHE).then(async cache=>{
 const key=event.request.mode==='navigate'?'/index.html':url.pathname;
 const hit=ASSETS.includes(key)?await cache.match(key):undefined;
 if(hit)return withoutRedirect(hit);
 return withoutRedirect(await fetch(event.request));
 }));
});
`);
console.log('Offline shell:',cache,files.length,'assets');
