import {it,expect} from 'vitest';
import {planGroups,pairEntries,detachEntry,cleanGroups,nextSupersetLabel} from '../src/planGroups';
import type {WorkoutTemplate} from '../src/model';
const entries:WorkoutTemplate['entries']=['curl','row','kickback'].map(id=>({id,exerciseId:id,sets:[{id:id+'-set',kind:'working',unit:'lb',min:8,max:12,load:20,rest:120,drops:0}]}));
it('pairs existing exercises into one adjacent tile without changing prescriptions',()=>{
 const result=pairEntries(entries,'curl','kickback','A');
 expect(result.map(e=>e.id)).toEqual(['curl','kickback','row']);
 expect(planGroups(result).map(g=>g.length)).toEqual([2,1]);
 expect(result[1].sets).toEqual(entries[2].sets);
 expect(entries[0].superset).toBeUndefined();
 expect(nextSupersetLabel(result)).toBe('B');
});
it('separating a pair removes the leftover singleton group',()=>{
 const result=detachEntry(pairEntries(entries,'curl','kickback','A'),'curl');
 expect(result.every(e=>!e.superset)).toBe(true);
 expect(new Set(result.map(e=>e.id)).size).toBe(3);
});
it('groups older nonadjacent supersets and cleans up after removal',()=>{
 const older=entries.map(e=>({...e,superset:e.id==='row'?undefined:'A'}));
 expect(planGroups(older)[0].map(e=>e.id)).toEqual(['curl','kickback']);
 expect(cleanGroups(older.filter(e=>e.id!=='curl')).every(e=>!e.superset)).toBe(true);
});
