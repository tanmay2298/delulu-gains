import {useState} from 'react';
import {BUILD,clearDiagnostics,exportDiagnostics} from './diagnostics';
export function DiagnosticControls(){
 const [status,setStatus]=useState('');
 return <section><h3>Troubleshooting</h3><p>Up to 100 error records are kept on this device for seven days. Reports include error types, numeric code locations, build and browser details. They exclude error messages, workout data and credentials. Nothing is uploaded automatically.</p><p className="muted">Build: {BUILD}</p><div className="inline wrap"><button className="secondary" onClick={()=>{try{exportDiagnostics();setStatus('Diagnostic file prepared. Share it only if you want help investigating an issue.');}catch{setStatus('Could not export diagnostics. Try reopening the app.');}}}>Export diagnostics</button><button className="secondary" onClick={()=>setStatus(clearDiagnostics()?'Diagnostics cleared.':'Browser storage is unavailable. In-memory diagnostics cleared; stored records could not be removed.')}>Clear diagnostics</button></div>{status&&<p role="status">{status}</p>}</section>;
}
