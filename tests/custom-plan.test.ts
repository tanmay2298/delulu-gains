import 'fake-indexeddb/auto';
import {it,expect} from 'vitest';
import {db,initialize,presets,presetWorkouts,library,privatePlan,validateRelations,serialize,parseBackup} from '../src/db';
it('offers ChatGPT 3-Day in screenshot order and saves a valid private copy',async()=>{
 await db.delete();await db.open();await initialize();
 const plan=presets.find(p=>p.name==='ChatGPT 3-Day')!;
 const workouts=plan.workoutIds.map(id=>presetWorkouts.find(w=>w.id===id)!);
 expect(workouts.map(w=>w.entries.map(e=>[e.exerciseId,e.sets.length,e.sets[0].min,e.sets[0].max]))).toEqual([[["CH05", 3, 8, 10], ["BA16", 3, 8, 12], ["CH09", 3, 8, 12], ["BA12", 3, 10, 12], ["SH09", 3, 12, 15], ["SH16", 3, 12, 15], ["BI10", 3, 10, 12], ["TR01", 3, 10, 12]], [["QU01", 3, 6, 10], ["GL04", 3, 10, 12], ["QU11", 3, 10, 12], ["QU15", 3, 12, 15], ["HA07", 4, 10, 15], ["CA01", 4, 12, 15], ["CO05", 3, 12, 15], ["CO15", 3, 30, 45]], [["QU11", 3, 10, 12], ["CH04", 3, 8, 10], ["BA09", 3, 8, 12], ["SH06", 3, 8, 12], ["BA16", 3, 10, 12], ["HA08", 3, 10, 12], ["SH09", 3, 12, 15], ["BI06", 2, 10, 12], ["TR06", 2, 10, 12], ["CO09", 3, 12, 15]]]);
 validateRelations({plans:[plan],workouts,exercises:library});
 expect(workouts.map(w=>w.entries.reduce((n,e)=>n+e.sets.length,0))).toEqual([24,26,28]);
 expect(library.find(e=>e.id==='CO15')?.mode).toBe('timed');
 expect(workouts.flatMap(w=>w.entries).every(e=>e.sets.every(s=>s.rest===120&&s.load===undefined))).toBe(true);
 const copy=await privatePlan(plan,workouts);
 expect(copy.id).not.toBe(plan.id);expect((await db.settings.get('settings'))?.activePlanId).toBe(copy.id);
 expect(parseBackup(await serialize()).plans.some(p=>p.name==='ChatGPT 3-Day')).toBe(true);
 await db.delete();
});
