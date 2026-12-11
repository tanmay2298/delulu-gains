import type {WorkoutTemplate} from './model';
type Entry=WorkoutTemplate['entries'][number];
export function planGroups(entries:Entry[]):Entry[][]{
 const groups:Entry[][]=[];
 for(const entry of entries){const group=entry.superset&&groups.find(g=>g[0].superset===entry.superset);if(group)group.push(entry);else groups.push([entry]);}
 return groups;
}
export function cleanGroups(entries:Entry[]):Entry[]{
 return planGroups(entries).flatMap(group=>group.map(e=>group.length===1?{...e,superset:undefined}:e));
}
export function pairEntries(entries:Entry[],anchorId:string,partnerId:string,label:string):Entry[]{
 const anchor=entries.find(e=>e.id===anchorId),partner=entries.find(e=>e.id===partnerId);
 if(!anchor||!partner||anchorId===partnerId)return entries;
 const group=anchor.superset||label;
 return cleanGroups(entries.map(e=>e.id===anchorId||e.id===partnerId?{...e,superset:group}:e));
}
export function detachEntry(entries:Entry[],id:string):Entry[]{
 const groups=planGroups(entries),group=groups.find(g=>g.some(e=>e.id===id));
 if(!group)return entries;
 return cleanGroups(groups.flatMap(g=>g===group?[...g.filter(e=>e.id!==id),{...g.find(e=>e.id===id)!,superset:undefined}]:g));
}
export function nextSupersetLabel(entries:Entry[]):string{
 const used=new Set(entries.map(e=>e.superset));
 for(let i=0;;i++){const label=i<26?String.fromCharCode(65+i):`S${i+1}`;if(!used.has(label))return label;}
}
