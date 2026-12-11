import {readBoundedJson} from './importIO';
import {db,serialize,parseBackup,download} from './db';
import {type Backup} from './model';
export interface BackupProvider{save(data:Backup):Promise<void>;}
export const fileProvider:BackupProvider={save:async data=>download(data,`form-backup-${new Date().toISOString().slice(0,10)}.json`)};
type DriveFile={id:string;name:string;createdTime?:string};
type TokenResponse={access_token?:string;expires_in?:number;error?:string};
declare global{interface Window{google?:{accounts:{oauth2:{initTokenClient(config:{client_id:string;scope:string;callback:(r:TokenResponse)=>void;error_callback:()=>void}):{requestAccessToken(args:{prompt:string}):void};revoke(token:string,callback:()=>void):void}}}}}
let token='',expires=0;let leaseId:string|undefined;let inFlight=false;
const clientId=import.meta.env.VITE_GOOGLE_CLIENT_ID as string|undefined;
export const driveConfigured=!!clientId;
export function driveAuthorized(){return !!token&&Date.now()<expires;}
export async function connectDrive(){
 if(inFlight)throw Error('Wait for the current backup to finish before reconnecting.');
 if(!clientId)throw Error('Google Drive is not configured for this deployment. File backups are available.');
 if(!window.google){await new Promise<void>((resolve,reject)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=()=>resolve();s.onerror=()=>reject(Error('Could not reach Google. Check your connection.'));document.head.append(s);});}
 await new Promise<void>((resolve,reject)=>{window.google!.accounts.oauth2.initTokenClient({client_id:clientId,scope:'https://www.googleapis.com/auth/drive.appdata',callback:r=>{if(r.error||!r.access_token){reject(Error('Google authorization was not granted. Your local data is unchanged.'));return;}token=r.access_token;expires=Date.now()+((r.expires_in||3600)-60)*1000;resolve();},error_callback:()=>reject(Error('Google sign-in was cancelled or blocked.'))}).requestAccessToken({prompt:''});});
}
export function disconnectDrive(){if(token)window.google?.accounts.oauth2.revoke(token,()=>{});token='';expires=0;}
async function request(path:string,init:RequestInit={}){if(!driveAuthorized())throw Error('Reconnect Google Drive to continue backups.');const r=await fetch(`https://www.googleapis.com${path}`,{...init,headers:{...init.headers,Authorization:`Bearer ${token}`}});if(!r.ok){if(r.status===401){token='';throw Error('Authorization expired. Tap Reconnect Google Drive.');}throw Error(`Drive backup failed (${r.status}). Your workout is saved on this phone.`);}return r;}
async function files():Promise<DriveFile[]>{let all:DriveFile[]=[],page='';do{const r=await request('/drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name,createdTime)&q=trashed%3Dfalse'+(page?'&pageToken='+encodeURIComponent(page):''));const data=await r.json();all=all.concat(data.files);page=data.nextPageToken||'';}while(page);return all;}
async function upload(name:string,data:unknown,id?:string){const boundary='form_boundary_'+crypto.randomUUID();const metadata=id?{name}:{name,parents:['appDataFolder']};const body=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(data)}\r\n--${boundary}--`;const r=await request(`/upload/drive/v3/files${id?'/'+id:''}?uploadType=multipart&fields=id`,{method:id?'PATCH':'POST',headers:{'Content-Type':`multipart/related; boundary=${boundary}`},body});return (await r.json()).id as string;}
function installation(){let id=localStorage.getItem('form-installation');if(!id){id=crypto.randomUUID();localStorage.setItem('form-installation',id);}return id;}
async function owner(){const leases=(await files()).filter(f=>f.name==='form-backup-owner.json').sort((a,b)=>(a.createdTime||'').localeCompare(b.createdTime||''));leaseId=leases[0]?.id;if(!leaseId)return undefined;return (await (await request(`/drive/v3/files/${leaseId}?alt=media`)).json()).installation as string;}
export async function takeOverDrive(){if(inFlight)throw Error('Wait for the current backup to finish before changing ownership.');await owner();await upload('form-backup-owner.json',{installation:installation(),claimedAt:new Date().toISOString()},leaseId);await db.settings.update('settings',{driveEnabled:true,driveOwner:true});}
export async function driveSnapshots(){return (await files()).filter(f=>f.name.startsWith('form-snapshot-')).sort((a,b)=>(b.createdTime||'').localeCompare(a.createdTime||''));}
export async function readSnapshot(id:string){return parseBackup(await readBoundedJson(await request(`/drive/v3/files/${encodeURIComponent(id)}?alt=media`)));}
export const driveProvider:BackupProvider={save:async data=>{
 if(inFlight)return;inFlight=true;
 try{const settings=await db.settings.get('settings');if(!settings?.driveEnabled||!settings.driveOwner)throw Error('Take over backups on this phone before uploading.');if(await owner()!==installation()){await db.settings.update('settings',{driveOwner:false,driveEnabled:false});throw Error('Another phone took over backups. Local logging is still available.');}
 await upload(`form-snapshot-${new Date().toISOString()}.json`,data);
 const snapshots=await driveSnapshots();for(const f of snapshots.slice(5))await request(`/drive/v3/files/${f.id}`,{method:'DELETE'});
 await db.settings.update('settings',{lastBackup:new Date().toISOString()});
 }finally{inFlight=false;}
}};
export async function backupNow(){await driveProvider.save(await serialize());}
