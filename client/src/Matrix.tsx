import type { AudioEngine } from "./AudioEngine";
import { useEffect, useRef, type RefObject } from "react";

export const LIGHT = {
  columns: 23, rows: 13, fill: .74, gamma: 1.28, glow: .84,
  attack: .024, release: .105, pause: .68, crossfade: .82
};

type Input = {
  strike:RefObject<{at:number;x:number;y:number}>;
  brightness:number; id: number | null; engine:RefObject<AudioEngine>; playing: boolean;
  audio: RefObject<HTMLAudioElement | null>; peaks: number[];
};

// Centres and radii in the same grid as the emitter collection in Blender.
const groups = [
  [2,3,2.05],[4,2,1.32],[3,9,1.3],[6,7,1.42],[8,9,1.32],
  [10,10,1.68],[10,2,.91],[11,3,.87],[15,8,1.62],[17,10,1.15],
  [19,5,2.67],[21,4,1.55]
] as const;
// Independent bass, midrange and treble clusters on the original grid.
const bands = [0,1,2,1,2,0,2,1,1,2,0,1] as const;
function clusters(phase:number, levels:readonly number[] | null, still:boolean) {
  return groups.map(([u,v,r],i)=>{
    const power=levels?.[bands[i]!] ?? .5;
    const motion=still ? 0 : power-.5;
    const x=u+1.2*Math.sin(phase*1.8)*Math.cos(v+phase)+motion*Math.cos(i)*1.6;
    const y=v+1.6*Math.sin(phase*2.2)*Math.sin(u*.52+phase)+motion*Math.sin(i)*1.9;
    return {x,y,r:r*(1+.87*motion),gain:levels ? .06+1.43*power : 1};
  });
}
function field(x:number,y:number,spots:ReturnType<typeof clusters>) {
  let light=0;
  for(const spot of spots) {
    const d=Math.hypot(x-spot.x,y-spot.y);
    light=Math.max(light,Math.min(1,(spot.r+.78-d)/1.37)*spot.gain);
  }
  return light;
}

export function Matrix(props: Input) {
  const latest = useRef(props);
  useEffect(() => { latest.current = props; });
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d");
    if (!g) return;
    const {columns:w, rows:h, fill, gamma, glow} = LIGHT;
    const cell = 48, size = cell*fill;
    const dots = new Float32Array(w*h);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let last = 0, frame = 0, phase = 0, previous = 0, mix = 1;
    let track: number | null = null;
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (!g || (last && now-last < 30)) return;
      const dt = Math.min(.1,(now-last)/1000);
      const first = !last;
      last = now;
      const {id,engine,playing,audio,peaks} = latest.current;
      const a = audio.current;
      const fallback = peaks[Math.floor((a?.currentTime || 0)/(a?.duration || 1)*peaks.length)] ?? .55;
      const levels=playing ? engine.current?.levels() ?? [fallback,fallback,fallback] : null;
      const energy=levels ? Math.max(...levels) : 0;
      if (track !== id) {
        track = id; previous = phase; phase = ((id ?? 1)-1)*2.4; mix = 0;
      }
      mix = Math.min(1,mix+dt/LIGHT.crossfade);
      const blend = mix*mix*(3-2*mix);
      if (!reduced.matches) phase += dt*(playing ? energy*1.12 : id===null ? .042 : 0);
      const gain = playing ? 1
        : id===null ? .95+(reduced.matches ? 0 : .05*Math.cos(now*.0016)) : .26;
      const spots=clusters(phase,levels,reduced.matches);
      const oldSpots=mix<1 ? clusters(previous,levels,reduced.matches) : null;
      const hit=latest.current.strike.current;
      const age=(now-hit.at)/480;
      g.clearRect(0,0,w*cell,h*cell);
      for(let i=0;i<dots.length;i++) {
        const x=i%w, y=Math.floor(i/w);
        const v=field(x,y,spots)*blend+(oldSpots ? field(x,y,oldSpots)*(1-blend) : 0);
        const wave=age>=0 && age<1 && !reduced.matches
          ? (1-age)*Math.max(0,1-Math.abs(Math.hypot(x-hit.x,y-hit.y)-age*13)/2.3) : 0;
        const target=Math.min(1,(Math.pow(v,gamma)*gain+wave)*(.08+latest.current.brightness*1.19));
        const old=dots[i] ?? 0;
        const tau=wave>.02 ? .038 : (!playing && id!==null) ? LIGHT.pause : reduced.matches ? .22 : target>old ? LIGHT.attack : LIGHT.release;
        const level=first ? target : old+(target-old)*(1-Math.exp(-dt/tau));
        dots[i]=level;
        g.fillStyle="white";
        g.globalAlpha=.011+.989*level;
        g.shadowColor="rgba(255,255,255,"+level+")";
        g.shadowBlur=level>.045 ? glow*cell : 0;
        g.fillRect((x+.5)*cell-size/2,(y+.5)*cell-size/2,size,size);
      }
    }
    frame=requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  },[]);
  return <canvas className="matrix" aria-hidden ref={ref} width={48*LIGHT.columns} height={48*LIGHT.rows}/>;
}
