import {db} from './db';
export async function registerPwa(onWaiting:(registration:ServiceWorkerRegistration)=>void){
 if(!('serviceWorker'in navigator)||!import.meta.env.PROD)return;
 const reg=await navigator.serviceWorker.register('/sw.js');if(reg.waiting)onWaiting(reg);
 reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)onWaiting(reg);});});
}
export async function activateUpdate(reg:ServiceWorkerRegistration){
 if(await db.sessions.where('status').equals('active').count())throw Error('Finish your active workout before updating.');
 navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting?.postMessage('ACTIVATE');
}
