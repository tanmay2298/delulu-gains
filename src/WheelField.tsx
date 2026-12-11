import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Modal} from './components';

type Props={label:string;context:string;value:number|undefined;min?:number;max:number;step?:number;unit?:string;optional?:boolean;disabled?:boolean;onChange:(value:number|undefined)=>void};
export function WheelField(props:Props){
 const [open,setOpen]=useState(false);
 return <label className="wheel-field"><span>{props.label}</span><button type="button" disabled={props.disabled} aria-label={`${props.context}: ${props.label}${props.unit?' in '+props.unit:''}`} aria-haspopup="dialog" onClick={()=>setOpen(true)}>{props.disabled?'—':props.value??'—'}</button>{open&&createPortal(<WheelEditor {...props} onClose={()=>setOpen(false)}/>,document.body)}</label>;
}
export function WheelEditor({label,context,value,min=0,max,step=1,unit='',optional=false,onChange,onClose}:Props&{onClose:()=>void}){
 const [manual,setManual]=useState(false),[text,setText]=useState(value===undefined?'':String(value)),[selected,setSelected]=useState(value??min);
 const list=useRef<HTMLDivElement>(null),id=useId();
 // Preserve imported/custom increments without filling the wheel with thousands of rows.
 const interval=Math.max(step,(max-min)/2000);
 const start=Math.ceil(min/interval)*interval;
 const options=Array.from({length:Math.floor((max-start)/interval)+1},(_,i)=>Number((start+i*interval).toFixed(2)));
 if(!options.includes(min))options.unshift(min);
 if(value!==undefined&&!options.includes(value))options.push(value);
 if(!options.includes(max))options.push(max);
 options.sort((a,b)=>a-b);
 const index=Math.max(0,options.indexOf(selected));
 useEffect(()=>{if(!manual&&list.current)list.current.scrollTop=Math.max(0,options.indexOf(selected))*48;},[manual]); // Initial position, or return from keyboard entry.
 function go(i:number){const next=Math.max(0,Math.min(options.length-1,i));setSelected(options[next]);list.current?.scrollTo({top:next*48,behavior:'auto'});}
 const number=Number(text),valid=text.trim()!==''&&Number.isFinite(number)&&number>=min&&number<=max;
 function commit(){const next=manual?number:options[Math.max(0,Math.min(options.length-1,Math.round((list.current?.scrollTop??index*48)/48)))];onChange(next);onClose();}
 return <Modal title={label} className="wheel-sheet" onClose={onClose}><p className="wheel-context">{context}{unit&&` · ${unit}`}</p>{manual?<label className="wheel-manual">Enter value<input autoFocus inputMode="decimal" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&valid)commit();}}/>{!valid&&<small>Enter a number from {min} to {max}.</small>}</label>:<div className="wheel-wrap"><div className="wheel-selection"/><div ref={list} className="value-wheel" role="listbox" tabIndex={0} aria-label={`${label}${unit?' in '+unit:''}`} aria-activedescendant={`${id}-${index}`} onScroll={e=>{const i=Math.max(0,Math.min(options.length-1,Math.round(e.currentTarget.scrollTop/48)));setSelected(options[i]);}} onKeyDown={e=>{const delta=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:e.key==='PageDown'?10:e.key==='PageUp'?-10:0;if(delta){e.preventDefault();go(index+delta);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:options.length-1);}else if(e.key==='Enter'){e.preventDefault();commit();}}}>{options.map((n,i)=><div id={`${id}-${i}`} role="option" aria-selected={selected===n} key={n} onClick={()=>go(i)}>{n}{unit&&<small>{unit}</small>}</div>)}</div></div>}<div className="wheel-actions"><button className="text-button" onClick={()=>{setText(String(selected));setManual(!manual);}}>{manual?'Use wheel':'Type a value'}</button>{optional&&<button className="text-button" onClick={()=>{onChange(undefined);onClose();}}>Clear</button>}<button className="primary" disabled={manual&&!valid} onClick={commit}>Done</button></div></Modal>;
}
