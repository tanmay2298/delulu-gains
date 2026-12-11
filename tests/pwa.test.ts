import 'fake-indexeddb/auto';
import {beforeEach,it,expect,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {db,initialize,persistSession,presetWorkouts,library} from '../src/db';
import {createSession} from '../src/engine';
import {defaults} from '../src/model';
import {activateUpdate} from '../src/pwa';
beforeEach(async()=>{await db.delete();await db.open();await initialize();});
it('refuses update activation during an active workout',async()=>{const s=createSession(presetWorkouts[0],library,[],defaults);await persistSession(s);const postMessage=vi.fn();await expect(activateUpdate({waiting:{postMessage}} as unknown as ServiceWorkerRegistration)).rejects.toThrow('Finish');expect(postMessage).not.toHaveBeenCalled();});
it('generated worker precaches shell, icons and bundled library; does not force updates',async()=>{
 const handlers:Record<string,(event:any)=>void>={};const addAll=vi.fn().mockResolvedValue(undefined),skipWaiting=vi.fn(),claim=vi.fn();const context={self:{addEventListener:(k:string,fn:(e:any)=>void)=>handlers[k]=fn,skipWaiting,clients:{claim},location:{origin:'https://form.test'}},caches:{keys:async()=>[],open:async()=>({addAll,match:async(key:string)=>key==='/index.html'?'cached app':undefined})},fetch:async()=>{throw Error('offline');},URL,Request:class {url:string;cache:string;constructor(url:string,options:{cache:string}){this.url=url;this.cache=options.cache;}}};
 runInNewContext(readFileSync('dist/sw.js','utf8'),context);let pending:Promise<unknown>=Promise.resolve();handlers.install({waitUntil:(p:Promise<unknown>)=>pending=p});await pending;const requests=addAll.mock.calls[0][0];expect(requests.every((r:any)=>r.cache==='reload')).toBe(true);const paths=requests.map((r:any)=>r.url);expect(paths).toContain('/index.html');expect(paths).toContain('/icon-192.png');expect(paths.some((p:string)=>p.endsWith('.js'))).toBe(true);expect(skipWaiting).not.toHaveBeenCalled();let response:Promise<unknown>=Promise.resolve();handlers.fetch({request:{url:'https://form.test/unknown',method:'GET',mode:'navigate'},respondWith:(p:Promise<unknown>)=>response=p});expect(await response).toBe('cached app');handlers.message({data:'ACTIVATE',source:{url:'https://form.test/'}});expect(skipWaiting).toHaveBeenCalledOnce();
});
it('repairs redirected HTML in old caches without activating over an active session',async()=>{
 const handlers:Record<string,(event:any)=>void>={};
 const page=new Response('<html>existing version</html>',{headers:{'content-type':'text/html'}});Object.defineProperty(page,'redirected',{value:true});
 const stored=new Map<string,Response>([['/index.html',page]]);
 const put=vi.fn(async(key:string,value:Response)=>{stored.set(key,value);});const skipWaiting=vi.fn();
 runInNewContext(readFileSync('dist/sw.js','utf8'),{self:{addEventListener:(k:string,fn:any)=>handlers[k]=fn,skipWaiting,location:{origin:'https://form.test'}},caches:{keys:async()=>['form-old'],open:async()=>({addAll:async()=>{},match:async(key:string)=>stored.get(key)?.clone ? stored.get(key):undefined,put})},URL,Response,Request:class{constructor(_url:string,_options:any){}}});
 let pending:Promise<any>=Promise.resolve();handlers.install({waitUntil:(p:Promise<any>)=>pending=p});await pending;
 expect(put).toHaveBeenCalledOnce();expect(stored.get('/index.html')!.redirected).toBe(false);expect(await stored.get('/index.html')!.clone().text()).toBe('<html>existing version</html>');expect(skipWaiting).not.toHaveBeenCalled();
 handlers.fetch({request:{url:'https://form.test/',mode:'navigate',method:'GET'},respondWith:(p:Promise<any>)=>pending=p});const response=await pending;expect(response.redirected).toBe(false);expect(await response.text()).toContain('existing version');
});
it('strips redirect metadata when serving an older cached navigation response',async()=>{
 const handlers:Record<string,(event:any)=>void>={};const page=new Response('app');Object.defineProperty(page,'redirected',{value:true});
 runInNewContext(readFileSync('dist/sw.js','utf8'),{self:{addEventListener:(k:string,fn:any)=>handlers[k]=fn,location:{origin:'https://form.test'}},caches:{open:async()=>({match:async()=>page})},URL,Response});
 let pending:Promise<any>=Promise.resolve();handlers.fetch({request:{url:'https://form.test/',method:'GET',mode:'navigate'},respondWith:(p:Promise<any>)=>pending=p});const response=await pending;expect(response.redirected).toBe(false);expect(await response.text()).toBe('app');
});
it('purges retired media cache and serves removed media as gone without network access',async()=>{
 const handlers:Record<string,(event:any)=>void>={};const deleted:string[]=[];const claim=vi.fn();
 runInNewContext(readFileSync('dist/sw.js','utf8'),{self:{addEventListener:(k:string,f:any)=>handlers[k]=f,location:{origin:'https://form.test'},clients:{matchAll:async()=>[],claim}},caches:{delete:async(n:string)=>deleted.push(n),keys:async()=>['form-animation-media-v1']},URL,Response});
 let pending:Promise<any>=Promise.resolve();handlers.activate({waitUntil:(p:Promise<any>)=>pending=p});await pending;expect(deleted).toContain('form-animation-media-v1');expect(claim).toHaveBeenCalledOnce();
 for(const path of ['/animations/CH01.png','/previews/bench-anatomy-sheet.png']){handlers.fetch({request:{url:'https://form.test'+path,method:'GET'},respondWith:(p:Promise<any>)=>pending=p});expect((await pending).status).toBe(410);}
});
it('rejects activation messages without a same-origin client source',()=>{
 const handlers:Record<string,(event:any)=>void>={};const skipWaiting=vi.fn();
 runInNewContext(readFileSync('dist/sw.js','utf8'),{self:{addEventListener:(k:string,f:any)=>handlers[k]=f,location:{origin:'https://form.test'},skipWaiting},URL});
 handlers.message({data:'ACTIVATE'});handlers.message({data:'ACTIVATE',source:{url:'https://other.test/'}});expect(skipWaiting).not.toHaveBeenCalled();
});
it('keeps other tabs safe while bounding obsolete shell caches on a single-tab update',async()=>{
 const source=readFileSync('dist/sw.js','utf8');const names=['form-111111111111','form-222222222222','form-333333333333','other-app-cache'];
 for(const count of [1,2]){
  const handlers:Record<string,(event:any)=>void>={};const deleted:string[]=[];
  runInNewContext(source,{self:{addEventListener:(k:string,f:any)=>handlers[k]=f,clients:{matchAll:async()=>Array.from({length:count}),claim:async()=>{}}},caches:{keys:async()=>names,delete:async(n:string)=>deleted.push(n)}});
  let pending:Promise<any>=Promise.resolve();handlers.activate({waitUntil:(p:Promise<any>)=>pending=p});await pending;
  expect(deleted).not.toContain('other-app-cache');expect(deleted).not.toContain('form-333333333333');
  expect(deleted.includes('form-111111111111')).toBe(count===1);
 }
});
