import {type Exercise,type WorkoutSession,type SessionEntry,type Actual,type WorkoutTemplate,type Settings,type Unit,type Region,uid,loaded,timed} from './model';
export const kg=(load:number,unit:Unit)=>unit==='kg'?load:load*0.45359237;
export const convert=(load:number,from:Unit,to:Unit)=>Math.round((from===to?load:to==='kg'?load*.45359237:load/.45359237)*100)/100;
export const working=(entry:SessionEntry)=>entry.sets.filter(s=>s.prescription.kind==='working');
export const completed=(entry:SessionEntry)=>working(entry).filter(s=>s.saved);
export function reference(exerciseId:string,sessions:WorkoutSession[],before=Infinity):SessionEntry|undefined{
 const candidates=sessions.filter(s=>s.status!=='active'&&Date.parse(s.date)<=before).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||b.startedAt.localeCompare(a.startedAt));
 for(const session of candidates){const entries=session.entries.filter(e=>e.exercise.id===exerciseId&&completed(e).length);if(entries.length)return {...entries[0],sets:entries.flatMap(e=>e.sets)};}
}
export function eligible(ref:SessionEntry|undefined):boolean{
 if(!ref||!working(ref).length)return false;
 const sets=working(ref),first=sets[0];
 return sets.every(s=>s.saved&&!s.omitted&&s.prescription.max!==undefined&&s.value!==undefined&&s.value>=s.prescription.max&&(!loaded(ref.exercise)||(s.load!==undefined&&first.load!==undefined&&(ref.exercise.mode==='assisted'?kg(s.load,s.unit)<=kg(first.load,first.unit)+.00001:kg(s.load,s.unit)+.00001>=kg(first.load,first.unit)))));
}
export function createEntry(entry:WorkoutTemplate['entries'][number],exercise:Exercise,history:WorkoutSession[],settings:Settings,before=Infinity):SessionEntry{
 const ref=reference(exercise.id,history,before),baseline=ref&&completed(ref)[0];
 const unit=settings.exerciseUnits[exercise.id]||settings.unit;
 const firstWorking=entry.sets.find(p=>p.kind==='working');
 return {id:uid(),templateEntryId:entry.id,exercise:structuredClone(exercise),superset:entry.superset,boosted:false,sets:entry.sets.map(p=>({id:uid(),prescription:structuredClone(p),unit,load:loaded(exercise)?(p.kind==='warmup'||(p.load!==undefined&&firstWorking?.load!==p.load))&&p.load!==undefined?convert(p.load,p.unit,unit):baseline?.load!==undefined?convert(baseline.load,baseline.unit,unit):p.load!==undefined?convert(p.load,p.unit,unit):undefined:undefined,value:p.min,saved:false,edited:false,omitted:false,drops:Array.from({length:p.drops},()=>({})),}))};
}
export function createSession(workout:WorkoutTemplate,exercises:Exercise[],history:WorkoutSession[],settings:Settings,planId?:string,date=new Date().toISOString(),historical=false):WorkoutSession{
 return {version:1,id:uid(),name:workout.name,workoutId:workout.id,planId,date,startedAt:new Date().toISOString(),status:'active',historical,entries:workout.entries.map(e=>{const exercise=exercises.find(x=>x.id===e.exerciseId);if(!exercise)throw Error('Unknown exercise '+e.exerciseId);return createEntry(e,exercise,history,settings,Date.parse(date));})};
}
export function toggleBoost(entry:SessionEntry,on:boolean,settings:Settings):SessionEntry{
 if(entry.exercise.mode==='bodyweight'||entry.exercise.mode==='loadedTimed')return entry;
 return {...entry,boosted:on,sets:entry.sets.map(s=>{
  if(s.saved||s.edited||s.omitted||s.prescription.kind==='warmup')return s;
  if(on&&!s.boostOriginal){
   const original={load:s.load,value:s.value};
   if(timed(entry.exercise))return {...s,value:(s.value||0)+settings.timeStep,boostOriginal:original};
   if(s.load===undefined)return s;
   const step=s.unit==='lb'?settings.lbStep:settings.kgStep;
   return {...s,load:Math.max(0,s.load+(entry.exercise.mode==='assisted'?-step:step)),boostOriginal:original};
  }
  if(!on&&s.boostOriginal){const {boostOriginal,...rest}=s;return {...rest,...boostOriginal};}
  return s;
 })};
}
export function validateActual(e:Exercise,s:Pick<Actual,'load'|'value'|'drops'>){
 if(s.value===undefined||s.value<=0||(!timed(e)&&!Number.isInteger(s.value)))throw Error(timed(e)?'Choose a duration greater than zero.':'Choose a whole number of repetitions greater than zero.');
 if(loaded(e)&&(s.load===undefined||s.load<0))throw Error('Choose a load before saving this set.');
 for(const drop of s.drops){if(drop.value===undefined||drop.value<=0||(!timed(e)&&!Number.isInteger(drop.value))||(loaded(e)&&drop.load===undefined))throw Error('Complete every drop segment before finishing the set.');}
}
export function saveSet(session:WorkoutSession,entryId:string,setId:string,settings:Settings,now=Date.now()):WorkoutSession{
 const next=structuredClone(session),entry=next.entries.find(e=>e.id===entryId)!,index=entry.sets.findIndex(s=>s.id===setId),set=entry.sets[index];
 validateActual(entry.exercise,set); const wasSaved=set.saved;set.saved=true;delete set.boostOriginal;
 if(set.prescription.kind==='working'){
  entry.sets.forEach((s,i)=>{if(i<=index||s.saved||s.edited||s.omitted||s.prescription.kind!=='working')return;
   const explicitLoad=s.prescription.load!==undefined&&s.prescription.load!==set.prescription.load;
   const explicitTarget=s.prescription.min!==set.prescription.min||s.prescription.max!==set.prescription.max;
   if(!explicitLoad){s.load=set.load===undefined?undefined:convert(set.load,set.unit,s.unit);}
   if(!explicitTarget)s.value=set.value;
  });
  const remaining=next.entries.some(e=>e.sets.some(s=>s.prescription.kind==='working'&&!s.saved&&!s.omitted));
  const round=entry.sets.slice(0,index+1).filter(s=>s.prescription.kind==='working').length-1;
  const group=entry.superset?next.entries.filter(e=>e.superset===entry.superset):[entry];
  const roundDone=group.every(e=>{const member=working(e).filter(s=>!s.omitted)[round];return !member||member.saved;});
  if(!wasSaved&&remaining&&roundDone&&settings.autoRest&&set.prescription.rest>0)next.timerDeadline=now+set.prescription.rest*1000;
  if(!remaining)delete next.timerDeadline;
 }
 return next;
}
export function suggestedNext(session:WorkoutSession):{entry:SessionEntry;set:Actual}|undefined{
 const visited=new Set<string>();
 for(const e of session.entries){
  if(e.superset){if(visited.has(e.superset))continue;visited.add(e.superset);const group=session.entries.filter(x=>x.superset===e.superset);const max=Math.max(...group.map(x=>x.sets.length));
   for(let i=0;i<max;i++)for(const g of group){const s=g.sets[i];if(s&&!s.saved&&!s.omitted)return {entry:g,set:s};}
  }else{const s=e.sets.find(s=>!s.saved&&!s.omitted);if(s)return {entry:e,set:s};}
 }
}
export function finishSession(session:WorkoutSession,early:boolean):WorkoutSession{
 if(!session.entries.some(e=>e.sets.some(s=>s.saved)))throw Error('Save at least one set before finishing.');
 const next=structuredClone(session);next.status=early?'early':'completed';next.endedAt=new Date().toISOString();delete next.timerDeadline;
 next.entries.forEach(e=>e.sets.forEach(s=>{if(!s.saved)s.omitted=true;delete s.boostOriginal;}));return next;
}
export function swapEntry(session:WorkoutSession,entryId:string,replacement:Exercise,history:WorkoutSession[],settings:Settings,reviewed=false):WorkoutSession{
 const next=structuredClone(session),idx=next.entries.findIndex(e=>e.id===entryId),old=next.entries[idx];
 if(old.exercise.mode!==replacement.mode&&!reviewed)throw Error('Review target units and ranges for this logging mode.');
 const remaining=old.sets.filter(s=>!s.saved&&!s.omitted);if(!remaining.length)throw Error('All sets are already saved.');
 const fresh=createEntry({id:old.templateEntryId,exerciseId:replacement.id,superset:old.superset,sets:remaining.map(s=>({...s.prescription,load:undefined,...(timed(old.exercise)!==timed(replacement)?{min:timed(replacement)?30:8,max:timed(replacement)?60:12}:{})}))},replacement,history,settings,Date.parse(session.date));
 if(old.sets.some(s=>s.saved)){old.sets.forEach(s=>{if(!s.saved)s.omitted=true;});next.entries.splice(idx+1,0,fresh);}else next.entries[idx]=fresh;
 return next;
}
export function alternatives(original:Exercise,all:Exercise[],available:string[],sessions:WorkoutSession[]):Exercise[]{
 const usage=new Map<string,number>();sessions.filter(s=>s.status!=='active').forEach(s=>s.entries.forEach(e=>usage.set(e.exercise.id,(usage.get(e.exercise.id)||0)+completed(e).length)));
 const score=(e:Exercise)=>[e.primary.filter(m=>original.primary.includes(m)).length/(new Set([...e.primary,...original.primary]).size),Number(e.movement===original.movement),Number(e.kind===original.kind),Number(e.unilateral===original.unilateral),usage.get(e.id)||0];
 return all.filter(e=>e.id!==original.id&&e.equipment.some(option=>option.every(eq=>eq==='None'||available.includes(eq)))).sort((a,b)=>{const sa=score(a),sb=score(b);for(let i=0;i<sa.length;i++)if(sa[i]!==sb[i])return sb[i]-sa[i];return a.name.localeCompare(b.name);});
}
export function coverage(exercises:Exercise[]):Map<Region,{primary:boolean;names:string[]}>{
 const result=new Map<Region,{primary:boolean;names:string[]}>();
 for(const e of exercises)for(const [list,isPrimary] of [[e.secondaryRegions,false],[e.primaryRegions,true]] as const)for(const r of list){const prev=result.get(r);result.set(r,{primary:!!prev?.primary||isPrimary,names:[...new Set([...(prev?.names||[]),e.name])]});}
 return result;
}
export type Records={load?:number;reps?:number;duration?:number;byReps:Record<number,number>};
export function records(exercise:Exercise,sessions:WorkoutSession[]):Records{
 const out:Records={byReps:{}};const better=(a:number,b:number|undefined)=>b===undefined|| (exercise.mode==='assisted'?a<b:a>b);
 sessions.filter(s=>s.status!=='active').forEach(s=>s.entries.filter(e=>e.exercise.id===exercise.id).forEach(e=>completed(e).forEach(set=>{
  if(timed(exercise)){out.duration=Math.max(out.duration||0,set.value||0);return;}
  if(!loaded(exercise)){out.reps=Math.max(out.reps||0,set.value||0);return;}
  if(set.load!==undefined){const k=kg(set.load,set.unit);if(better(k,out.load))out.load=k;if(set.value!==undefined&&better(k,out.byReps[set.value]))out.byReps[set.value]=k;}
 })));return out;
}
export function newRecords(session:WorkoutSession,history:WorkoutSession[]):string[]{
 const names:string[]=[];for(const entry of session.entries){const before=records(entry.exercise,history.filter(s=>s.id!==session.id)),after=records(entry.exercise,[...history.filter(s=>s.id!==session.id),session]);if(JSON.stringify(before)!==JSON.stringify(after)&&completed(entry).length)names.push(entry.exercise.name);}return [...new Set(names)];
}
export function nextRotation(workoutIds:string[],selectedId:string):number{const i=workoutIds.indexOf(selectedId);return i<0?0:(i+1)%workoutIds.length;}
