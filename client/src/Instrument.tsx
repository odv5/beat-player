import {camera,home,renderer,type MachineState,type View} from "./view3d";
import { useLayoutEffect, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import chassis from "./chassis.webp";

import key from "./key.webp";
import pilot from "./pilot.webp";
import cap from "./cap.webp";

const clamp = (n:number) => Math.max(0,Math.min(1,n));
const pct = (n:number) => Math.round(n*100)+"%";

type ControlProps = {
  name:string; x:number; value:number; change:(v:number)=>void;
  view:View; dial?:boolean; hint:(v:string)=>void;
};
function Control({view,name,x,value,change,dial,hint}:ControlProps) {
  const origin = useRef({x:0,y:0,value:0});
  function apply(v:number) {
    const n=clamp(v);
    change(n);hint(name+"  "+pct(n));
  }
  function coords(e:PointerEvent<HTMLDivElement>){
    const box=e.currentTarget.getBoundingClientRect();
    return view.local(e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
  }
  function slide(e:PointerEvent<HTMLDivElement>) {
    const r=e.currentTarget.getBoundingClientRect();
    const p=origin.current;
    if(dial) {
      apply(p.value+((p.y-e.clientY)+(e.clientX-p.x))/Math.max(110,r.width*1.45));
    } else {
      // 30 mm travel inside a 52 mm hit area
      const width=e.currentTarget.closest(".instrument")!.getBoundingClientRect().width;
      apply(.5-coords(e)[1]*1000/(30*width));
    }
  }
  return <>
    {!dial && <img alt="" className="cap" src={cap} style={view.at(x,51+value*30,2.7)}/>}
    <div role="slider" aria-label={name} tabIndex={0} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={Math.round(value*100)} aria-orientation="vertical"
      className={dial?"rotary":"fader"} style={{...(dial?view.at(x,129,18):view.at(x,66,2.7)),transform:view.transform}}
      onPointerEnter={()=>hint(name+"  "+pct(value))}
      onPointerDown={e=>{
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        origin.current={x:e.clientX,y:e.clientY,value};
        if(!dial) slide(e);
        else {
          const r=e.currentTarget.getBoundingClientRect();
          const [dx,dy]=coords(e);
          if(Math.hypot(dx,dy)>r.width*.07){
            const angle=Math.atan2(dx,-dy)*180/Math.PI;
            const n=clamp(.5+(angle < -180 ? angle+360 : angle)/280);
            apply(n);origin.current.value=n;
          } else hint(name+"  "+pct(value));
        }
      }}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))slide(e)}}
      onKeyDown={e=>{
        if(["ArrowUp","ArrowRight","ArrowDown","ArrowLeft","Home","End"].includes(e.key)){
          e.preventDefault();
          apply(e.key==="Home"?0:e.key==="End"?1:value+(/Up|Right/.test(e.key)?.05:-.05));
        }
      }}>
      {dial && <div className="dialPlane" style={{transform:"none"}}><i style={{transform:"rotate("+((value-.5)*280)+"deg)"}}/></div>}
    </div>
  </>;
}
type Props = {
  children:ReactNode; volume:number; setVolume:(n:number)=>void;
  brightness:number; setBrightness:(n:number)=>void;
  ratio:number; seek:(n:number)=>void;
  onYaw:(angle:number)=>void;
  strike:(i:number,cue:boolean)=>void;
  titles:string[]; active:number; trigger:(index:number)=>void;
  playing:boolean; library:boolean;
  readout:(hint:string,page:number,banks:number,next:()=>void,focus:()=>void,focused:boolean)=>ReactNode;
  browser:ReactNode;
};

export function Instrument(p:Props) {
  const [yaw,rotate]=useState(home);
  const frame=useRef(0);
  function turn(delta:number|null) {
    cancelAnimationFrame(frame.current);
    const change=delta??(Math.atan2(Math.sin(home-yaw),Math.cos(home-yaw)));
    const start=performance.now();
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){rotate(delta===null?home:yaw+delta);return}
    function tick(t:number) {
      const k=Math.min(1,Math.max(0,(t-start)/320));
      rotate(k===1&&delta===null?home:yaw+change*k*k*(3-2*k));
      if(k<1)frame.current=requestAnimationFrame(tick);
    }
    frame.current=requestAnimationFrame(tick);
  }
  const [live,setLive]=useState(false);
  const {onYaw}=p;
  useLayoutEffect(()=>onYaw(live?yaw:0),[live,yaw,onYaw]);
  const [pressed,press]=useState(-1);
  const [hovered,hover]=useState(-1);
  const canvas=useRef<HTMLCanvasElement>(null);
  const draw=useRef<((state:MachineState)=>void)|undefined>(undefined);
  const drag=useRef<{x:number;angle:number;id:number}|null>(null);
  const view=camera(live?yaw:0,!live);
  const [bank,setBank]=useState(0);
  const [hint,setHint]=useState("");
  const [focused,focus]=useState(false);
  const timeout=useRef<number|undefined>(undefined);
  useEffect(()=>()=>window.clearTimeout(timeout.current),[]);
  function flash(message:string) {
    setHint(message);
    window.clearTimeout(timeout.current);
    timeout.current=window.setTimeout(()=>setHint(""),1900);
  }
  useLayoutEffect(()=>{
    if(p.library||focused){cancelAnimationFrame(frame.current);rotate(0)}
    if(p.library)focus(false)
  },[p.library,focused]);
  const banks=Math.max(1,Math.ceil(p.titles.length/16));
  const page=Math.min(bank,banks-1);
  const current=p.active;
  useEffect(()=>{
    if(current>=0 && !Array.from({length:16},(_,i)=>(page*16+i)%p.titles.length).includes(current))
      setBank(Math.floor(current/16));
    // A deliberate BANK press should stay put until a different track starts.
  },[current]);
  const state:MachineState={
    view,volume:p.volume,ratio:p.ratio,brightness:p.brightness,pressed,hovered,
    activeKey:current>=0 && current>=page*16 && current<page*16+16?current-page*16+10:-1,
    activeCue:current>=0?26+Math.min(7,Math.floor(p.ratio*8)):-1
  };
  const latest=useRef(state);
  useLayoutEffect(()=>{latest.current=state;draw.current?.(state)});
  useEffect(()=>{
    const abort=new AbortController();
    const node=canvas.current!;
    const update=()=>draw.current?.(latest.current);
    node.addEventListener("webglcontextlost",()=>{draw.current=undefined;setLive(false)},{signal:abort.signal});
    const observer=new ResizeObserver(update);
    observer.observe(node);
    renderer(node,abort.signal).then(fn=>{
      if(!fn||abort.signal.aborted)return;
      draw.current=fn;update();setLive(true);
    }).catch(error=>console.warn("Static Blender view",error));
    return ()=>{cancelAnimationFrame(frame.current);observer.disconnect();abort.abort();draw.current=undefined};
  },[]);
  function buttons(cues:boolean){
    return Array.from({length:cues?8:16},(_,i)=>{
      const index=(page*16+i)%Math.max(1,p.titles.length);
      const text=cues?"定位 "+(i+1)+" / 8":(p.titles[index] ? String(index+1).padStart(2,"0")+" · "+p.titles[index]:"请先选择曲目");
      const selected=cues ? p.active>=0 && Math.min(7,Math.floor(p.ratio*8))===i : p.active===index;
      return <button key={i} type="button" aria-label={(cues?"":"采样键 "+(i+1)+" · ")+text}
        aria-pressed={selected} className={cues?"cue":"pad"}
        style={{...(cues?view.at(15,162-i*8,2.1):view.at(46+16.2*(i%8),27.5-16*Math.floor(i/8),3.1)),transform:view.transform}}
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);press((cues?26:10)+i)}}
        onLostPointerCapture={()=>press(-1)} onPointerLeave={()=>hover(-1)}
        onPointerEnter={()=>{hover((cues?26:10)+i);flash(text)}} onFocus={()=>flash(text)}
        onClick={e=>{
          e.currentTarget.animate([{filter:"brightness(1.6)",scale:".91"},{filter:"brightness(1)",scale:"1"}],{duration:230});
          flash(text);p.strike(i,cues);
          if(cues)p.seek(i/8);else p.trigger(index);
        }}>
        {<img draggable={false} alt="" src={cues?pilot:key}/>}
      </button>
    });
  }
  return <>
    <div className={"instrument"+(live?" live":"")+(focused?" zoomed":"")+(p.library?" browsing":"")} data-yaw={Math.round(yaw*180/Math.PI)}
      onPointerDown={e=>{
        if((e.target as Element).closest('button,[role=slider],.readout,#library'))return;
        if(focused){focus(false);return}
        if(!live||p.library)return;
        e.currentTarget.setPointerCapture(e.pointerId);
        cancelAnimationFrame(frame.current);
        drag.current={x:e.clientX,angle:yaw,id:e.pointerId};
        e.currentTarget.classList.add("turning");
        hover(-1);
      }}
      onPointerMove={e=>{
        const g=drag.current;
        if(g && e.pointerId===g.id)rotate(g.angle-(e.clientX-g.x)*Math.PI*1.22/e.currentTarget.clientWidth);
      }}
      onLostPointerCapture={e=>{
        if(e.pointerId===drag.current?.id){drag.current=null;e.currentTarget.classList.remove("turning")}
      }}
      onDoubleClick={e=>{if(!p.library&&!focused&&!(e.target as Element).closest('button,[role=slider],.readout'))turn(null)}}>
      {live&&<svg className="ground" viewBox="0 0 1000 600" aria-hidden>
        <defs><filter id="ambient" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22"/></filter>
        <filter id="contact" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter></defs>
        <polygon points={view.shadow} fillOpacity=".38" filter="url(#ambient)" transform="translate(14 1)"/>
        <polygon points={view.shadow} fillOpacity=".5" filter="url(#contact)"/>
      </svg>}
      <canvas className="geometry" ref={canvas} hidden={!live}/>
      <img hidden={live} alt="金属采样器" className="housing" src={chassis}/>
      <div>
        {p.library ? <div className="browserPlane" style={{...view.at(25,164,.1),transform:view.transform}}>{p.browser}</div> :
          <div className="screen" style={{...view.at(28.2,161.1,.05),transform:view.transform}}>{p.children}</div>}
        <div className="readout" style={{...view.at(241.2,36.2,.06),transform:view.transform}}>
          {p.readout(hint,page,banks,()=>{setBank((page+1)%banks);flash("BANK "+((page+1)%banks+1)+" / "+banks)},()=>focus(v=>!v),focused)}
        </div>
        {buttons(false)}{buttons(true)}
        <Control view={view} name="旋钮音量" x={278.5} dial value={p.volume} change={p.setVolume} hint={flash}/>
        <Control view={view} name="推杆进度" x={261} value={p.ratio} change={p.seek} hint={flash}/>
        <Control view={view} name="光点亮度" x={294} value={p.brightness} change={p.setBrightness} hint={flash}/>
      </div>
    </div>
  </>;
}
