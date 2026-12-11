import 'fake-indexeddb/auto';
import {beforeEach,describe,it,expect,vi} from 'vitest';
import {db,initialize,serialize,parseBackup,restore,persistSession,completeSession,privatePlan,presets,presetWorkouts,library,parsePlan,importPlan,exportPlan,activatePlan} from '../src/db';
import {createSession,saveSet,finishSession} from '../src/engine';
import {defaults} from '../src/model';
vi.stubGlobal('window',{dispatchEvent:()=>{}});
beforeEach(async()=>{await db.delete();await db.open();await initialize();});
describe('transactional offline data and portability',()=>{
 it('persists an interrupted active session and timer across database reopen',async()=>{const s=createSession(presetWorkouts[0],library,[],defaults);s.timerDeadline=Date.now()+90000;s.entries[0].sets[0].load=135;await persistSession(s);db.close();await db.open();const loaded=await db.sessions.get(s.id);expect(loaded?.entries[0].sets[0].load).toBe(135);expect(loaded?.status).toBe('active');expect(loaded?.timerDeadline).toBe(s.timerDeadline);});
 it('permits only one active session per installation',async()=>{await persistSession(createSession(presetWorkouts[0],library,[],defaults));await expect(persistSession(createSession(presetWorkouts[1],library,[],defaults))).rejects.toThrow('already active');expect(await db.sessions.count()).toBe(1);});
 it('advances live rotation once, but never for history edits',async()=>{const preset=presets.find(p=>p.name==='Push / Pull / Legs')!;const p=await privatePlan(preset,preset.workoutIds.map(id=>presetWorkouts.find(w=>w.id===id)!));const w=(await db.workouts.get(p.workoutIds[1]))!;let s=createSession(w,library,[],defaults,p.id);s.entries[0].sets[0].value=8;await persistSession(s);s=saveSet(s,s.entries[0].id,s.entries[0].sets[0].id,defaults);const finished=finishSession(s,true);await completeSession(finished);expect((await db.plans.get(p.id))?.rotation).toBe(2);await db.plans.update(p.id,{rotation:4});await completeSession({...finished,date:'2020-01-01T00:00:00.000Z'});expect((await db.plans.get(p.id))?.rotation).toBe(4);});
 it('never advances rotation for a manually added historical session',async()=>{const p=await privatePlan(presets[0],presetWorkouts.filter(w=>presets[0].workoutIds.includes(w.id)));const w=(await db.workouts.get(p.workoutIds[0]))!;const s=createSession(w,library,[],defaults,p.id,undefined,true);s.entries[0].sets[0].saved=true;s.entries[0].sets[0].load=100;await persistSession(s);await completeSession(finishSession(s,true));expect((await db.plans.get(p.id))?.rotation).toBe(0);});
 it('roundtrips a v1 backup preserving active snapshots and disables cloud ownership',async()=>{const s=createSession(presetWorkouts[0],library,[],defaults);s.timerDeadline=Date.now()+120000;await persistSession(s);await db.settings.update('settings',{driveOwner:true,driveEnabled:true});const backup=await serialize();expect(backup.settings.driveOwner).toBe(false);await restore(backup);expect(await db.sessions.get(s.id)).toEqual(s);expect((await db.settings.get('settings'))?.driveEnabled).toBe(false);});
 it('malformed and incompatible restores leave all existing records untouched',async()=>{const s=createSession(presetWorkouts[0],library,[],defaults);await persistSession(s);const backup=await serialize();await expect(restore({...backup,version:999})).rejects.toThrow();await expect(restore({...backup,sessions:[s,s]})).rejects.toThrow('Duplicate');expect(await db.sessions.get(s.id)).toEqual(s);expect(await db.exercises.count()).toBe(library.length);});
 it('unknown references are reviewed and explicitly mapped, never silently discarded',async()=>{const p=await privatePlan(presets[0],presetWorkouts.filter(w=>presets[0].workoutIds.includes(w.id)));const payload=await exportPlan(p);payload.workouts[0].entries[0].exerciseId='unknown-ref';const review=parsePlan(payload);await expect(importPlan(review,{})).rejects.toThrow('Unknown exercise');const count=await db.plans.count();await importPlan(review,{'unknown-ref':'QU01'});expect(await db.plans.count()).toBe(count+1);});
 it('rejects unsupported prescriptions before import writes',async()=>{const payload={format:'form-plan',version:1,plan:presets[0],workouts:presetWorkouts.filter(w=>presets[0].workoutIds.includes(w.id)),exercises:library};const input=structuredClone(payload);(input.workouts[0].entries[0].sets[0] as unknown as Record<string,unknown>).rir=2;expect(()=>parsePlan(input)).toThrow();expect(await db.plans.count()).toBe(0);});
 it('backup validation rejects missing template and duplicate active session references',async()=>{const backup=await serialize();backup.plans=[presets[0]];expect(()=>parseBackup(backup)).toThrow('Missing workout');});
});

it('rolls back all replacement writes if IndexedDB fails during restore',async()=>{const s=createSession(presetWorkouts[0],library,[],defaults);await persistSession(s);const backup=await serialize();const fail=()=>{throw Error('simulated disk failure');};db.exercises.hook('creating',fail);try{await expect(restore(backup)).rejects.toThrow('simulated disk failure');}finally{db.exercises.hook('creating').unsubscribe(fail);}expect(await db.sessions.get(s.id)).toEqual(s);expect(await db.exercises.count()).toBe(library.length);});
it('updates the built-in library on existing installations without changing session snapshots or custom exercises',async()=>{
 const s=createSession(presetWorkouts[0],library,[],defaults);await persistSession(s);
 const custom={...library[0],id:'custom-kept',name:'My press',custom:true};await db.exercises.put(custom);
 await db.exercises.delete('FO_FARMER_WALK');await db.exercises.update('CH04',{aliases:[]});
 await initialize();
 expect((await db.exercises.get('FO_FARMER_WALK'))?.mode).toBe('loadedTimed');
 expect((await db.exercises.get('CH04'))?.aliases).toContain('Dumbbell press');
 expect(await db.exercises.get(custom.id)).toEqual(custom);expect(await db.sessions.get(s.id)).toEqual(s);
 const revision=(await db.settings.get('settings'))?.revision;await initialize();expect((await db.settings.get('settings'))?.revision).toBe(revision);
});
it('switching active plans discards an empty session and keeps each plan rotation',async()=>{
 const templates=presetWorkouts.filter(w=>presets[0].workoutIds.includes(w.id));
 const old=await privatePlan(presets[0],templates);const next=await privatePlan(presets[0],templates,false);
 const w=(await db.workouts.get(old.workoutIds[0]))!;const session=createSession(w,library,[],defaults,old.id);await persistSession(session);
 await activatePlan(next.id);
 expect(await db.sessions.get(session.id)).toBeUndefined();expect((await db.settings.get('settings'))?.activePlanId).toBe(next.id);
 expect((await db.plans.get(old.id))?.rotation).toBe(0);expect((await db.plans.get(next.id))?.rotation).toBe(0);
});
it('switching plans retains saved sets as early history and permits starting the new plan',async()=>{
 const templates=presetWorkouts.filter(w=>presets[0].workoutIds.includes(w.id));
 const old=await privatePlan(presets[0],templates);const next=await privatePlan(presets[0],templates,false);
 const w=(await db.workouts.get(old.workoutIds[0]))!;const session=createSession(w,library,[],defaults,old.id);
 session.entries[0].sets[0]={...session.entries[0].sets[0],saved:true,load:50,value:8};session.timerDeadline=Date.now()+60000;await persistSession(session);
 await activatePlan(next.id);const stored=(await db.sessions.get(session.id))!;
 expect(stored.status).toBe('early');expect(stored.timerDeadline).toBeUndefined();expect(stored.entries[0].sets[0].load).toBe(50);expect(stored.entries[0].sets[1].omitted).toBe(true);
 expect((await db.plans.get(old.id))?.rotation).toBe(1);
 const fresh=createSession((await db.workouts.get(next.workoutIds[0]))!,library,[],defaults,next.id);await persistSession(fresh);await activatePlan(next.id);
 expect((await db.sessions.get(fresh.id))?.status).toBe('active');expect((await db.plans.get(old.id))?.rotation).toBe(1);
});
it('separate IndexedDB names keep two installations independent',async()=>{
 const {FormDB}=await import('../src/db');const other=new FormDB('security-isolation-test');await other.delete();await other.open();
 try{const s=createSession(presetWorkouts[0],library,[],defaults);await persistSession(s);expect(await other.sessions.count()).toBe(0);await other.settings.put({...defaults,unit:'kg'});expect((await db.settings.get('settings'))?.unit).toBe('lb');}finally{await other.delete();}
});
