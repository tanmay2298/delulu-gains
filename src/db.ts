import Dexie,{type Table} from 'dexie';
import seed from './seed.json';
import {exerciseSchema,workoutSchema,planSchema,defaults,uid,type Exercise,type Plan,type WorkoutTemplate,type WorkoutSession,type Settings,type Backup,type PlanImport,backupSchema,importSchema,timed} from './model';
import {nextRotation,validateActual,finishSession} from './engine';
export const library=seed.exercises.map(e=>exerciseSchema.parse(e));
export const presetWorkouts=seed.workouts.map(w=>workoutSchema.parse(w));
export const presets=seed.presets.map(p=>planSchema.parse(p));
export class FormDB extends Dexie{
 exercises!:Table<Exercise,string>;plans!:Table<Plan,string>;workouts!:Table<WorkoutTemplate,string>;sessions!:Table<WorkoutSession,string>;settings!:Table<Settings,string>;
 constructor(name='form-workout'){super(name);this.version(1).stores({exercises:'id,name',plans:'id',workouts:'id',sessions:'id,status,date',settings:'id'});}
}
export const db=new FormDB();
export async function initialize(){await db.transaction('rw',db.exercises,db.settings,async()=>{
 if(!await db.settings.get('settings'))await db.settings.put(defaults);
 const existing=new Map((await db.exercises.toArray()).map(e=>[e.id,e]));
 const changed=library.filter(e=>!existing.get(e.id)?.custom&&JSON.stringify(existing.get(e.id))!==JSON.stringify(e));
 if(changed.length){await db.exercises.bulkPut(changed);await touch();}
});const settings=await db.settings.get('settings');if(settings?.activePlanId&&await db.plans.get(settings.activePlanId))await activatePlan(settings.activePlanId);}
export async function touch(){await db.settings.update('settings',{revision:((await db.settings.get('settings'))?.revision||0)+1});}
export async function activatePlan(planId:string){
 await db.transaction('rw',db.plans,db.sessions,db.settings,async()=>{
  if(!await db.plans.get(planId))throw Error('Plan not found.');
  const settings=await db.settings.get('settings');
  const previous=(await db.sessions.where('status').equals('active').toArray()).filter(s=>s.planId!==planId&&!s.historical);
  for(const session of previous){
   if(session.entries.some(e=>e.sets.some(s=>s.saved))){
    await db.sessions.put(finishSession(session,true));
    const oldPlan=session.planId?await db.plans.get(session.planId):undefined;
    if(oldPlan&&session.workoutId)await db.plans.update(oldPlan.id,{rotation:nextRotation(oldPlan.workoutIds,session.workoutId)});
   }else await db.sessions.delete(session.id);
  }
  if(settings?.activePlanId!==planId||previous.length){await db.settings.update('settings',{activePlanId:planId});await touch();}
 });
}
export async function privatePlan(plan:Plan,workouts:WorkoutTemplate[],activate=true){
 const map=new Map(workouts.map(w=>[w.id,uid()]));const copy:Plan={...structuredClone(plan),id:uid(),workoutIds:plan.workoutIds.map(id=>map.get(id)!),rotation:0};
 await db.transaction('rw',db.plans,db.workouts,db.sessions,db.settings,async()=>{await db.workouts.bulkPut(workouts.map(w=>({...structuredClone(w),id:map.get(w.id)!})));await db.plans.put(copy);if(activate)await activatePlan(copy.id);await touch();});return copy;
}
export async function persistSession(session:WorkoutSession){await db.transaction('rw',db.sessions,db.settings,async()=>{const active=await db.sessions.where('status').equals('active').toArray();if(session.status==='active'&&active.some(s=>s.id!==session.id))throw Error('Another workout is already active. Resume it first.');await db.sessions.put(session);await touch();});}
export async function completeSession(session:WorkoutSession){await db.transaction('rw',db.sessions,db.plans,db.settings,async()=>{const prior=await db.sessions.get(session.id);await db.sessions.put(session);if(!session.historical&&prior?.status==='active'&&session.planId&&session.workoutId){const plan=await db.plans.get(session.planId);if(plan)await db.plans.update(plan.id,{rotation:nextRotation(plan.workoutIds,session.workoutId)});}await touch();});window.dispatchEvent(new Event('form-session-completed'));}
export async function serialize():Promise<Backup>{return db.transaction('r',db.exercises,db.plans,db.workouts,db.sessions,db.settings,async()=>({format:'form-backup',version:1,createdAt:new Date().toISOString(),exercises:await db.exercises.toArray(),plans:await db.plans.toArray(),workouts:await db.workouts.toArray(),sessions:await db.sessions.toArray(),settings:{...(await db.settings.get('settings'))!,driveEnabled:false,driveOwner:false}}));}
function unique(items:{id:string}[],label:string){if(new Set(items.map(i=>i.id)).size!==items.length)throw Error(`Duplicate ${label} IDs.`);}
export function validateRelations(data:Pick<Backup,'plans'|'workouts'|'exercises'>,allowUnknown=false){
 unique(data.exercises,'exercise');unique(data.plans,'plan');unique(data.workouts,'workout');
 for(const plan of data.plans){if(plan.rotation>=plan.workoutIds.length)throw Error('Rotation is outside the workout list.');unique(plan.workoutIds.map(id=>({id})),'workout slots');for(const id of plan.workoutIds)if(!data.workouts.some(w=>w.id===id))throw Error(`Missing workout ${id}.`);}
 for(const w of data.workouts){unique(w.entries,'entry');for(const e of w.entries){unique(e.sets,'set');const exercise=data.exercises.find(x=>x.id===e.exerciseId);if(!exercise&&!allowUnknown)throw Error(`Unknown exercise ${e.exerciseId}. Map it before import.`);if(exercise&&!timed(exercise)&&e.sets.some(s=>(s.min!==undefined&&!Number.isInteger(s.min))||(s.max!==undefined&&!Number.isInteger(s.max))))throw Error(`Repetition targets must be whole numbers: ${exercise.name}.`);}}
}
export function parseBackup(input:unknown):Backup{
 const data=backupSchema.parse(input);validateRelations(data);unique(data.sessions,'session');if(data.sessions.filter(s=>s.status==='active').length>1)throw Error('Backup contains more than one active workout.');
 if(data.settings.activePlanId&&!data.plans.some(p=>p.id===data.settings.activePlanId))throw Error('Active plan is missing.');
 for(const s of data.sessions){unique(s.entries,'session entry');for(const e of s.entries){unique(e.sets,'session set');for(const set of e.sets){if(set.saved){if(set.omitted)throw Error(`A saved set cannot be omitted in ${s.name}.`);validateActual(e.exercise,set);}}}}
 return data;
}
export function parsePlan(input:unknown):PlanImport{const data=importSchema.parse(input);validateRelations({plans:[data.plan],workouts:data.workouts,exercises:data.exercises},true);return data;}
export async function restore(input:unknown){const data=parseBackup(input);await db.transaction('rw',db.exercises,db.plans,db.workouts,db.sessions,db.settings,async()=>{await Promise.all([db.exercises.clear(),db.plans.clear(),db.workouts.clear(),db.sessions.clear(),db.settings.clear()]);await db.exercises.bulkPut(data.exercises);await db.plans.bulkPut(data.plans);await db.workouts.bulkPut(data.workouts);await db.sessions.bulkPut(data.sessions);await db.settings.put({...data.settings,driveEnabled:false,driveOwner:false,lastBackup:undefined,revision:data.settings.revision+1});});}
export async function importPlan(data:PlanImport,mapping:Record<string,string>){
 const known=await db.exercises.toArray();const resolved:Record<string,string>=Object.assign(Object.create(null),mapping);const custom:Exercise[]=[];
 for(const incoming of data.exercises){const local=known.find(e=>e.id===incoming.id);if(local&&JSON.stringify(local)!==JSON.stringify(incoming)){const id='imported-'+uid();resolved[incoming.id]=id;custom.push({...incoming,id,custom:true});}else if(!local)custom.push({...incoming,custom:true});}
 const workouts=data.workouts.map(w=>({...w,entries:w.entries.map(e=>({...e,exerciseId:resolved[e.exerciseId]||e.exerciseId}))}));
 validateRelations({plans:[data.plan],workouts,exercises:[...known,...custom]});
 await db.transaction('rw',db.exercises,db.workouts,db.plans,db.sessions,db.settings,async()=>{await db.exercises.bulkPut(custom);await privatePlan(data.plan,workouts);});
}
export async function exportPlan(plan:Plan):Promise<PlanImport>{const workouts=(await db.workouts.bulkGet(plan.workoutIds)).filter((w):w is WorkoutTemplate=>!!w);const ids=new Set(workouts.flatMap(w=>w.entries.map(e=>e.exerciseId)));return {format:'form-plan',version:1,plan,workouts,exercises:(await db.exercises.toArray()).filter(e=>ids.has(e.id))};}
export async function download(data:unknown,name:string){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const file=new File([blob],name,{type:blob.type});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return;}catch(e){if((e as Error).name==='AbortError')return;}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
