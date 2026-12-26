import 'fake-indexeddb/auto';
import {it,expect} from 'vitest';
import {db,initialize,presets,presetWorkouts,library,privatePlan,validateRelations,serialize,parseBackup} from '../src/db';
it('offers Custom 3-day in screenshot order and saves a valid private copy',async()=>{
 await db.delete();await db.open();await initialize();
 const plan=presets.find(p=>p.name==='Custom 3-day')!;
 const workouts=plan.workoutIds.map(id=>presetWorkouts.find(w=>w.id===id)!);
 expect(workouts.map(w=>w.entries.map(e=>e.exerciseId))).toEqual([
  ['CH05','CH09','CH12','SH03','SH08','TR01'],
  ['BA05','BA16','BA12','BA20','SH16','BI10'],
  ['QU15','QU01','HA01','QU11','HA07','CO05'],
 ]);
 validateRelations({plans:[plan],workouts,exercises:library});
 expect(workouts.flatMap(w=>w.entries).every(e=>e.sets.length===3&&e.sets.every(s=>s.min===8&&s.max===12&&s.rest===120&&s.load===undefined))).toBe(true);
 const copy=await privatePlan(plan,workouts);
 expect(copy.id).not.toBe(plan.id);expect((await db.settings.get('settings'))?.activePlanId).toBe(copy.id);
 expect(parseBackup(await serialize()).plans.some(p=>p.name==='Custom 3-day')).toBe(true);
 await db.delete();
});
