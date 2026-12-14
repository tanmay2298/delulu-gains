import {Component,type ReactNode} from 'react';
import {recordDiagnostic} from './diagnostics';
import {DiagnosticControls} from './DiagnosticControls';
export class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:Error){recordDiagnostic('render',error);}
 render(){return this.state.failed?<main className="fatal"><h1>Something went wrong</h1><p>Your saved workout data has not been cleared. Reload to try again. Your latest unsaved change may not have been recorded.</p><button className="primary" onClick={()=>location.reload()}>Reload app</button><DiagnosticControls/></main>:this.props.children;}
}
