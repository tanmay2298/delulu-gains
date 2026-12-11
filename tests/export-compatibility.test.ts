import 'fake-indexeddb/auto';
import {readFileSync} from 'node:fs';
import {it,expect} from 'vitest';
import {db,parseBackup,restore,serialize,initialize} from '../src/db';

it.skipIf(!process.env.VERIFY_BACKUP_PATH)('restores a supplied export through initialization and reopen without losing user data',async()=>{
 const original=JSON.parse(readFileSync(process.env.VERIFY_BACKUP_PATH!,'utf8'));
 const parsed=parseBackup(original);
 expect(parsed.plans).toEqual(original.plans);
 expect(parsed.workouts).toEqual(original.workouts);
 expect(parsed.sessions).toEqual(original.sessions);
 await db.delete();await db.open();await restore(original);await initialize();db.close();await db.open();await initialize();
 const exported=await serialize();
 const ordered=(items:{id:string}[])=>[...items].sort((a,b)=>a.id.localeCompare(b.id));
 expect(ordered(exported.plans)).toEqual(ordered(parsed.plans));
 expect(ordered(exported.workouts)).toEqual(ordered(parsed.workouts));
 expect(ordered(exported.sessions)).toEqual(ordered(parsed.sessions));
 expect(exported.settings).toEqual({...parsed.settings,driveEnabled:false,driveOwner:false,lastBackup:undefined,revision:exported.settings.revision});
 for(const custom of parsed.exercises.filter(e=>e.custom))expect(await db.exercises.get(custom.id)).toEqual(custom);
 expect(()=>parseBackup(exported)).not.toThrow();
 await db.delete();
});
