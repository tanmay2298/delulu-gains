import 'fake-indexeddb/auto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {it,expect,beforeEach} from 'vitest';
import {db,initialize,serialize,restore,parsePlan,importPlan,library} from '../src/db';
import {ExerciseBrowser} from '../src/components';

beforeEach(async()=>{await db.delete();await db.open();await initialize();});
it('renders imported HTML payloads as text rather than executable elements',()=>{
 const payload='<img src=x onerror=alert(1)><script>alert(1)</script>';
 const html=renderToStaticMarkup(<ExerciseBrowser exercises={[{...library[0],name:payload}]} onSelect={()=>{}}/>);
 expect(html).toContain('&lt;img');expect(html).not.toContain('<script>');expect(html).not.toContain('<img src=x');
});
it('rejects prototype-polluting fields without mutating Object.prototype or storage',async()=>{
 const before=await serialize();const bad=JSON.parse(JSON.stringify(before));
 Object.assign(bad,JSON.parse('{"__proto__":{"polluted":true}}'));
 // Define the JSON key directly: Object.assign itself can invoke the legacy setter.
 Object.defineProperty(bad,'__proto__',{value:{polluted:true},enumerable:true});
 await expect(restore(bad)).rejects.toThrow();expect(({} as any).polluted).toBeUndefined();
 expect((await serialize()).exercises).toEqual(before.exercises);
});
it('rejects malformed backups before replacing existing data',async()=>{
 const before=await serialize();
 const mutations=[(x:any)=>x.version=999,(x:any)=>x.exercises.push(x.exercises[0]),(x:any)=>x.settings.lbStep=-1,(x:any)=>x.settings.activePlanId='missing',(x:any)=>x.exercises[0].instructions=['x'.repeat(151)]];
 for(const mutate of mutations){const bad=structuredClone(before);mutate(bad);await expect(restore(bad)).rejects.toThrow();expect((await serialize()).exercises).toEqual(before.exercises);}
});
it('imports reserved-property exercise IDs safely',async()=>{
 const exercise={...library[0],id:'constructor',custom:true};
 const data=parsePlan({format:'form-plan',version:1,plan:{version:1,id:'plan',name:'Test',description:'',workoutIds:['workout'],rotation:0},workouts:[{version:1,id:'workout',name:'Test',entries:[{id:'entry',exerciseId:'constructor',sets:[{id:'set',kind:'working',min:5,max:8,unit:'lb',rest:60,drops:0}]}]}],exercises:[exercise]});
 await importPlan(data,{});expect(await db.plans.count()).toBe(1);expect((await db.exercises.get('constructor'))?.custom).toBe(true);
});
it('service worker ignores cross-origin requests',()=>{
 const handlers:Record<string,Function>={};let intercepted=false;
 runInNewContext(readFileSync('dist/sw.js','utf8'),{self:{addEventListener:(k:string,f:Function)=>handlers[k]=f,location:{origin:'https://app.test'}},URL});
 handlers.fetch({request:{url:'https://attacker.test/animations/test.png',method:'GET'},respondWith:()=>intercepted=true});expect(intercepted).toBe(false);
});
