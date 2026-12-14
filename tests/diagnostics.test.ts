import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {recordDiagnostic,diagnosticReport,diagnosticEntries,clearDiagnostics,installDiagnosticHandlers} from '../src/diagnostics';
const stored=new Map<string,string>();
beforeEach(()=>{stored.clear();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value),removeItem:(key:string)=>stored.delete(key)});clearDiagnostics();});
afterEach(()=>vi.unstubAllGlobals());
it('never stores messages, tokens, user data, stack paths or arbitrary rejection objects',()=>{
 const e=new TypeError('Bearer secret-token private-workout');e.stack='TypeError: private-workout\n at secretName (https://private.example/assets/index-xyz.js:123:45)';
 recordDiagnostic('workout-save',e);recordDiagnostic('promise',{name:'private-name',message:'secret',token:'secret'});
 const report=JSON.stringify(diagnosticReport());
 for(const value of ['secret','private','Bearer','https','secretName','index-xyz'])expect(report).not.toContain(value);
 expect(diagnosticEntries()[0].frames).toEqual(['123:45']);expect(diagnosticEntries()[0].type).toBe('TypeError');
});
it('caps records, expires old records and clears diagnostics only',()=>{
 stored.set('unrelated-workout','keep');
 for(let i=0;i<110;i++)recordDiagnostic('app-action',new Error('ignored'));
 expect(diagnosticEntries()).toHaveLength(100);
 vi.spyOn(Date,'now').mockReturnValue(Date.now()+8*24*60*60*1000);
 expect(diagnosticEntries()).toHaveLength(0);vi.restoreAllMocks();
 clearDiagnostics();expect(diagnosticEntries()).toEqual([]);expect(stored.get('unrelated-workout')).toBe('keep');
});
it('keeps logging safely in memory when storage is denied or full',()=>{
 vi.stubGlobal('localStorage',{getItem:()=>{throw Error('denied');},setItem:()=>{throw Error('full');},removeItem:()=>{throw Error('denied');}});
 expect(()=>recordDiagnostic('startup',new Error('failure'))).not.toThrow();
 expect(diagnosticEntries()).toHaveLength(1);expect(clearDiagnostics()).toBe(false);expect(diagnosticEntries()).toEqual([]);
});
it('survives corrupt stored logs and hostile error objects',()=>{
 stored.set('delulu-diagnostics-v1','{');expect(()=>recordDiagnostic('startup',new Error())).not.toThrow();
 expect(()=>recordDiagnostic('promise',{get name(){throw Error('hostile');}})).not.toThrow();
 stored.set('delulu-diagnostics-v1',JSON.stringify([{time:new Date().toISOString(),operation:'startup',build:'secret',type:'secret',frames:['secret','1:2'],online:true,payload:'secret'}]));
 expect(JSON.stringify(diagnosticReport())).not.toContain('secret');
});
it('captures and removes global handlers without suppressing browser errors',()=>{
 const listeners=new Map<string,(e:any)=>void>();vi.stubGlobal('window',{addEventListener:(name:string,fn:any)=>listeners.set(name,fn),removeEventListener:(name:string)=>listeners.delete(name)});
 const stop=installDiagnosticHandlers();listeners.get('error')!({error:new TypeError()});listeners.get('unhandledrejection')!({reason:new Error()});
 expect(diagnosticEntries().map(e=>e.operation)).toEqual(['uncaught','promise']);stop();expect(listeners.size).toBe(0);
});

it('preserves successive in-memory errors when storage writes fail but reads still work',()=>{
 recordDiagnostic('startup',new Error());
 vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:()=>{throw Error('quota');},removeItem:(key:string)=>stored.delete(key)});
 recordDiagnostic('workout-save',new Error());recordDiagnostic('workout-finish',new Error());
 expect(diagnosticEntries().map(e=>e.operation)).toEqual(['startup','workout-save','workout-finish']);
});

it('rejects untyped operation labels before storing anything',()=>{
 recordDiagnostic('fake-secret-operation' as never,new Error());
 expect(stored.has('delulu-diagnostics-v1')).toBe(false);
});
it('drops fake secrets in nested errors, messages, URLs, numeric message lines and browser suffixes',()=>{
 const secrets=['fake-email@example.invalid','FAKE-OAUTH-TOKEN','FAKE-REFRESH-TOKEN','FAKE-WORKOUT-NAME','FAKE-PLAN-ID','/Users/fake-person/Documents/private.json','98765432101234567890'];
 vi.stubGlobal('navigator',{onLine:true,userAgent:'Chrome/131.0 '+secrets.join(' ')});
 const error=Object.assign(new Error(secrets.join(' ')),{cause:{token:secrets[1],sessions:[{name:secrets[3]}]},request:{headers:{Authorization:secrets[2]}}});
 error.stack='Error: '+secrets.join(' ')+'\nprivate numeric value 123456:789012\n at action (https://fake-email@example.invalid/assets/index.js:12:34)\n at action (https://example.invalid/app.js?token=FAKE-OAUTH-TOKEN:56:78)';
 recordDiagnostic('backup',error);
 const storedText=stored.get('delulu-diagnostics-v1')!;
 const exportText=JSON.stringify(diagnosticReport());
 for(const text of [storedText,exportText])for(const secret of [...secrets,'123456','789012','Authorization','request','cause'])expect(text).not.toContain(secret);
 expect(diagnosticEntries()[0].frames).toEqual(['12:34']);
 expect(diagnosticReport().browser).toBe('Chrome/131');
});
it('does not make network requests while recording or preparing reports',()=>{
 const fetch=vi.fn();vi.stubGlobal('fetch',fetch);const sendBeacon=vi.fn();vi.stubGlobal('navigator',{onLine:true,userAgent:'Version/18.0 Safari/605.1.15',sendBeacon});
 recordDiagnostic('startup',new Error());diagnosticReport();clearDiagnostics();
 expect(fetch).not.toHaveBeenCalled();expect(sendBeacon).not.toHaveBeenCalled();
});
