import 'fake-indexeddb/auto';
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {db,initialize,serialize,persistSession,presetWorkouts,library} from '../src/db';
import {createSession} from '../src/engine';
import {defaults} from '../src/model';
let failAuth=false;
let fetched:typeof fetch;
beforeEach(async()=>{await db.delete();await db.open();await initialize();vi.stubEnv('VITE_GOOGLE_CLIENT_ID','test-client');vi.resetModules();failAuth=false;
 const values=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(k:string)=>values.get(k)||null,setItem:(k:string,v:string)=>values.set(k,v)});
 vi.stubGlobal('window',{google:{accounts:{oauth2:{initTokenClient:({callback}: {callback:(r:unknown)=>void})=>({requestAccessToken:()=>callback(failAuth?{error:'access_denied'}:{access_token:'test-token',expires_in:3600})}),revoke:(_t:string,cb:()=>void)=>cb()}}}});
 fetched=vi.fn() as unknown as typeof fetch;vi.stubGlobal('fetch',fetched);
});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
async function localStillWorks(){const s=createSession(presetWorkouts[0],library,[],defaults);await persistSession(s);expect(await db.sessions.get(s.id)).toEqual(s);}
it('OAuth denial never prevents local logging',async()=>{const {connectDrive}=await import('../src/backup');failAuth=true;await expect(connectDrive()).rejects.toThrow('not granted');await localStillWorks();});
it('expired authorization requests reconnect without uploading',async()=>{const {connectDrive,driveProvider}=await import('../src/backup');await connectDrive();await db.settings.update('settings',{driveEnabled:true,driveOwner:true});vi.mocked(fetched).mockResolvedValue(new Response('',{status:401}));await expect(driveProvider.save(await serialize())).rejects.toThrow('expired');await localStillWorks();});
it('network failure preserves local data and does not mark success',async()=>{const {connectDrive,driveProvider}=await import('../src/backup');await connectDrive();await db.settings.update('settings',{driveEnabled:true,driveOwner:true});vi.mocked(fetched).mockRejectedValue(new TypeError('Failed to fetch'));await expect(driveProvider.save(await serialize())).rejects.toThrow('Failed to fetch');expect((await db.settings.get('settings'))?.lastBackup).toBeUndefined();await localStillWorks();});
it('quota failure never marks a backup successful or deletes snapshots',async()=>{const api=await import('../src/backup');await api.connectDrive();await db.settings.update('settings',{driveEnabled:true,driveOwner:true});localStorage.setItem('form-installation','this-phone');vi.mocked(fetched).mockImplementation(async(url)=>{const u=String(url);if(u.includes('upload'))return new Response('',{status:403});if(u.includes('alt=media'))return Response.json({installation:'this-phone'});return Response.json({files:[{id:'lease',name:'form-backup-owner.json'}]});});await expect(api.driveProvider.save(await serialize())).rejects.toThrow('403');expect((await db.settings.get('settings'))?.lastBackup).toBeUndefined();expect(vi.mocked(fetched).mock.calls.some(([,init])=>init?.method==='DELETE')).toBe(false);await localStillWorks();});
it('another phone taking ownership disables uploads before snapshot creation',async()=>{const api=await import('../src/backup');await api.connectDrive();await db.settings.update('settings',{driveEnabled:true,driveOwner:true});vi.mocked(fetched).mockImplementation(async url=>String(url).includes('alt=media')?Response.json({installation:'other-phone'}):Response.json({files:[{id:'lease',name:'form-backup-owner.json'}]}));await expect(api.driveProvider.save(await serialize())).rejects.toThrow('Another phone');expect((await db.settings.get('settings'))?.driveEnabled).toBe(false);expect(vi.mocked(fetched).mock.calls.some(([url])=>String(url).includes('upload'))).toBe(false);await localStillWorks();});
it('retains five snapshots only after a successful upload',async()=>{const api=await import('../src/backup');await api.connectDrive();await db.settings.update('settings',{driveEnabled:true,driveOwner:true});localStorage.setItem('form-installation','this-phone');let uploaded=false;vi.mocked(fetched).mockImplementation(async(url,init)=>{if(init?.method==='DELETE'){expect(uploaded).toBe(true);return new Response(null,{status:204});}const u=String(url);if(u.includes('upload')){uploaded=true;return Response.json({id:'new'});}if(u.includes('alt=media'))return Response.json({installation:'this-phone'});return Response.json({files:[{id:'lease',name:'form-backup-owner.json'},...Array.from({length:7},(_,i)=>({id:'snap'+i,name:'form-snapshot-'+i,createdTime:`2026-12-0${i+1}T00:00:00Z`}))]});});await api.driveProvider.save(await serialize());expect(vi.mocked(fetched).mock.calls.filter(([,init])=>init?.method==='DELETE')).toHaveLength(2);expect((await db.settings.get('settings'))?.lastBackup).toBeTruthy();});
it('blocks account reconnection while an automatic backup is in flight',async()=>{
 const api=await import('../src/backup');await api.connectDrive();await db.settings.update('settings',{driveEnabled:true,driveOwner:true});
 let release!:(response:Response)=>void;let started!:()=>void;const reached=new Promise<void>(resolve=>started=resolve);
 vi.mocked(fetched).mockImplementation(()=>new Promise<Response>(resolve=>{release=resolve;started();}));
 const saving=api.driveProvider.save(await serialize());await reached;
 await expect(api.connectDrive()).rejects.toThrow('current backup');
 release(Response.json({files:[]}));await expect(saving).rejects.toThrow('Another phone');
});
