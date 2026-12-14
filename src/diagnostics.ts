// Deliberately never store error messages, arbitrary metadata, URLs or user data.
const KEY='delulu-diagnostics-v1';
const LIMIT=100, MAX_AGE=7*24*60*60*1000;
const operations=['startup','update','backup','app-action','settings','plan-save','workout-save','workout-finish','workout-swap','render','uncaught','promise'] as const;
type Operation=typeof operations[number];
const types=['Error','TypeError','RangeError','ReferenceError','SyntaxError','QuotaExceededError','SecurityError','InvalidStateError','AbortError','NetworkError','NotFoundError','ConstraintError','DataError','VersionError','DatabaseClosedError','OpenFailedError','ZodError','UnknownError'];
export const BUILD=typeof __APP_BUILD__==='string'?__APP_BUILD__:'development';
type Entry={time:string;build:string;operation:Operation;type:string;frames:string[];online:boolean};
let memory:Entry[]=[];
let memoryOnly=false;
function clean(entries:unknown):Entry[]{
 if(!Array.isArray(entries))return [];
 return entries.filter(e=>e&&Date.parse(e.time)>Date.now()-MAX_AGE&&Date.parse(e.time)<=Date.now()&&operations.includes(e.operation)).slice(-LIMIT).map(e=>({
  time:new Date(e.time).toISOString(),build:typeof e.build==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(e.build)&&Number.isFinite(Date.parse(e.build))?e.build:'development',operation:e.operation,
  type:types.includes(e.type)?e.type:'UnknownError',online:e.online===true,
  frames:Array.isArray(e.frames)?e.frames.filter((f:unknown)=>typeof f==='string'&&/^\d{1,8}:\d{1,8}$/.test(f)).slice(0,8):[],
 }));
}
export function diagnosticEntries(){
 try{const raw=memoryOnly?null:localStorage.getItem(KEY);if(raw&&raw.length<100000){memory=clean(JSON.parse(raw));const pruned=JSON.stringify(memory);if(pruned!==raw){try{localStorage.setItem(KEY,pruned);}catch{memoryOnly=true;}}}}catch{/* Memory fallback also works when browser storage is unavailable. */}
 memory=clean(memory);return memory.map(e=>({...e,frames:[...e.frames]}));
}
export function recordDiagnostic(operation:Operation,error:unknown){
 try{
  if(!operations.includes(operation))return;
  const candidate=error as {name?:unknown;stack?:unknown}|null;
  const name=candidate?.name,stack=candidate?.stack;
  const type=typeof name==='string'&&types.includes(name)?name:'UnknownError';
  // Only numeric source locations survive. No stack text, hostnames, paths or messages.
  const frames=typeof stack==='string'?stack.slice(0,16000).split('\n').slice(1,20).flatMap(line=>{const match=line.match(/\.(?:[cm]?js|tsx?):(\d{1,8}):(\d{1,8})\)?\s*$/);return match?[`${match[1]}:${match[2]}`]:[];}).slice(0,8):[];
  memory=[...diagnosticEntries(),{time:new Date().toISOString(),build:BUILD,operation,type,frames,online:typeof navigator!=='undefined'&&navigator.onLine}].slice(-LIMIT);
  try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{memoryOnly=true;/* Logging must never break an action. */}
 }catch{/* Untrusted rejection values can contain throwing getters. */}
}
export function clearDiagnostics(){memory=[];try{localStorage.removeItem(KEY);memoryOnly=false;return true;}catch{memoryOnly=true;return false;}}
export function diagnosticReport(){
 const ua=typeof navigator==='undefined'?'':navigator.userAgent;
 const browser=/Firefox\/(\d{1,3})(?!\d)/.exec(ua)||/Edg\/(\d{1,3})(?!\d)/.exec(ua)||/Chrome\/(\d{1,3})(?!\d)/.exec(ua)||/Version\/(\d{1,3})(?!\d)/.exec(ua);
 return {format:'delulu-diagnostics',version:1,build:BUILD,exportedAt:new Date().toISOString(),browser:browser?browser[0]:'unknown',platform:/iPhone|iPad/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Macintosh/.test(ua)?'macOS':/Windows/.test(ua)?'Windows':'other',entries:diagnosticEntries()};
}
export function exportDiagnostics(){
 const blob=new Blob([JSON.stringify(diagnosticReport(),null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='delulu-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function installDiagnosticHandlers(){
 diagnosticEntries();
 const error=(e:ErrorEvent)=>recordDiagnostic('uncaught',e.error);
 const rejection=(e:PromiseRejectionEvent)=>recordDiagnostic('promise',e.reason);
 window.addEventListener('error',error);window.addEventListener('unhandledrejection',rejection);
 return ()=>{window.removeEventListener('error',error);window.removeEventListener('unhandledrejection',rejection);};
}
