import { createEngine, type AudioEngine } from "./AudioEngine";
import { Matrix } from "./Matrix";
import { Instrument } from "./Instrument";
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

const FIELDS = actionFields<typeof Actions>();
import a01Src from "./assets/asset-a01.mp3";
import a02Src from "./assets/asset-a02.mp3";
import a03Src from "./assets/asset-a03.mp3";
import a04Src from "./assets/asset-a04.mp3";
import a05Src from "./assets/asset-a05.mp3";
import a06Src from "./assets/asset-a06.mp3";
import a07Src from "./assets/asset-a07.mp3";
import a08Src from "./assets/asset-a08.mp3";
import a09Src from "./assets/asset-a09.mp3";
import a10Src from "./assets/asset-a10.mp3";
import a11Src from "./assets/asset-a11.mp3";
import a12Src from "./assets/asset-a12.mp3";
import a13Src from "./assets/asset-a13.mp3";
import a14Src from "./assets/asset-a14.mp3";
import a15Src from "./assets/asset-a15.mp3";
import a16Src from "./assets/asset-a16.mp3";
import a17Src from "./assets/asset-a17.mp3";
import a18Src from "./assets/asset-a18.mp3";
import a19Src from "./assets/asset-a19.mp3";
import a20Src from "./assets/asset-a20.mp3";
import a21Src from "./assets/asset-a21.mp3";
import a22Src from "./assets/asset-a22.mp3";
import a23Src from "./assets/asset-a23.mp3";
import a24Src from "./assets/asset-a24.mp3";
import a25Src from "./assets/asset-a25.mp3";
import a26Src from "./assets/asset-a26.mp3";
import a27Src from "./assets/asset-a27.mp3";
import a28Src from "./assets/asset-a28.mp3";
import a29Src from "./assets/asset-a29.mp3";
import a30Src from "./assets/asset-a30.mp3";
import a31Src from "./assets/asset-a31.mp3";
import a32Src from "./assets/asset-a32.mp3";
import a33Src from "./assets/asset-a33.mp3";
import a34Src from "./assets/asset-a34.mp3";
import a35Src from "./assets/asset-a35.mp3";
import a36Src from "./assets/asset-a36.mp3";
import a37Src from "./assets/asset-a37.mp3";
import a38Src from "./assets/asset-a38.mp3";
import a39Src from "./assets/asset-a39.mp3";
import a40Src from "./assets/asset-a40.mp3";
import a41Src from "./assets/asset-a41.mp3";
import a42Src from "./assets/asset-a42.mp3";
import a43Src from "./assets/asset-a43.mp3";
import a44Src from "./assets/asset-a44.mp3";
import a45Src from "./assets/asset-a45.mp3";
import a46Src from "./assets/asset-a46.mp3";
import a47Src from "./assets/asset-a47.mp3";
import a48Src from "./assets/asset-a48.mp3";
import a49Src from "./assets/asset-a49.mp3";
import a50Src from "./assets/asset-a50.mp3";
import a51Src from "./assets/asset-a51.mp3";
import a52Src from "./assets/asset-a52.mp3";
import a53Src from "./assets/asset-a53.mp3";
import a54Src from "./assets/asset-a54.mp3";
import a55Src from "./assets/asset-a55.mp3";
import a56Src from "./assets/asset-a56.mp3";
import a57Src from "./assets/asset-a57.mp3";
import a58Src from "./assets/asset-a58.mp3";
import a59Src from "./assets/asset-a59.mp3";
import a60Src from "./assets/asset-a60.mp3";
import a61Src from "./assets/asset-a61.mp3";
import a62Src from "./assets/asset-a62.mp3";
import a63Src from "./assets/asset-a63.mp3";
import a64Src from "./assets/asset-a64.mp3";
import a65Src from "./assets/asset-a65.mp3";
import a66Src from "./assets/asset-a66.mp3";
import a67Src from "./assets/asset-a67.mp3";
import a68Src from "./assets/asset-a68.mp3";
import a69Src from "./assets/asset-a69.mp3";
import a70Src from "./assets/asset-a70.mp3";
import a71Src from "./assets/asset-a71.mp3";
import a72Src from "./assets/asset-a72.mp3";
import a73Src from "./assets/asset-a73.mp3";
import a74Src from "./assets/asset-a74.mp3";
import a75Src from "./assets/asset-a75.mp3";
import a76Src from "./assets/asset-a76.mp3";
import a77Src from "./assets/asset-a77.mp3";
import a78Src from "./assets/asset-a78.mp3";
import a79Src from "./assets/asset-a79.mp3";
import a80Src from "./assets/asset-a80.mp3";

type Track = ApiResponse<typeof api, "listTracks">["tracks"][number];
type LoopMode = "off" | "all" | "one";

const ASSETS: Record<string, string> = {
  "a01": a01Src,
  "a02": a02Src,
  "a03": a03Src,
  "a04": a04Src,
  "a05": a05Src,
  "a06": a06Src,
  "a07": a07Src,
  "a08": a08Src,
  "a09": a09Src,
  "a10": a10Src,
  "a11": a11Src,
  "a12": a12Src,
  "a13": a13Src,
  "a14": a14Src,
  "a15": a15Src,
  "a16": a16Src,
  "a17": a17Src,
  "a18": a18Src,
  "a19": a19Src,
  "a20": a20Src,
  "a21": a21Src,
  "a22": a22Src,
  "a23": a23Src,
  "a24": a24Src,
  "a25": a25Src,
  "a26": a26Src,
  "a27": a27Src,
  "a28": a28Src,
  "a29": a29Src,
  "a30": a30Src,
  "a31": a31Src,
  "a32": a32Src,
  "a33": a33Src,
  "a34": a34Src,
  "a35": a35Src,
  "a36": a36Src,
  "a37": a37Src,
  "a38": a38Src,
  "a39": a39Src,
  "a40": a40Src,
  "a41": a41Src,
  "a42": a42Src,
  "a43": a43Src,
  "a44": a44Src,
  "a45": a45Src,
  "a46": a46Src,
  "a47": a47Src,
  "a48": a48Src,
  "a49": a49Src,
  "a50": a50Src,
  "a51": a51Src,
  "a52": a52Src,
  "a53": a53Src,
  "a54": a54Src,
  "a55": a55Src,
  "a56": a56Src,
  "a57": a57Src,
  "a58": a58Src,
  "a59": a59Src,
  "a60": a60Src,
  "a61": a61Src,
  "a62": a62Src,
  "a63": a63Src,
  "a64": a64Src,
  "a65": a65Src,
  "a66": a66Src,
  "a67": a67Src,
  "a68": a68Src,
  "a69": a69Src,
  "a70": a70Src,
  "a71": a71Src,
  "a72": a72Src,
  "a73": a73Src,
  "a74": a74Src,
  "a75": a75Src,
  "a76": a76Src,
  "a77": a77Src,
  "a78": a78Src,
  "a79": a79Src,
  "a80": a80Src,
};

const GENRE_LABEL: Record<string, string> = {
  "boom-bap": "Boom Bap", jazz: "爵士", trap: "Trap", rnb: "R&B", spy: "间谍",
  "west-coast": "西海岸", xiqu: "戏曲", western: "西部", soul: "灵魂乐",
  folk: "民谣", electronic: "电子", minle: "民乐", world: "世界采样",
  reggae: "雷鬼", disco: "迪斯科", cinematic: "电影", blues: "蓝调",
  gospel: "福音", rock: "摇滚", sample: "采样", other: "其他",
};
const genreLabel = (g: string) => GENRE_LABEL[g] ?? g;

const FORMAT_MIME: Record<string, string> = {
  mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", opus: "audio/opus",
  flac: "audio/flac", m4a: "audio/mp4", aac: "audio/aac", webm: "audio/webm",
  aiff: "audio/aiff", wma: "audio/x-ms-wma", amr: "audio/amr", midi: "audio/midi",
};

function canPlay(track: Track): boolean {
  const mime = track.mimeType || FORMAT_MIME[track.format] || "";
  if (!mime) return false;
  try {
    return document.createElement("audio").canPlayType(mime) !== "";
  } catch {
    return false;
  }
}

function srcOf(track: Track): string | null {
  if (track.assetId && ASSETS[track.assetId]) return ASSETS[track.assetId] ?? null;
  return track.audioUrl;
}

function fmtTime(sec: number | null | undefined): string {
  if (sec == null || !isFinite(sec)) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function fmtSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

const peaksCache = new Map<string, number[]>();

async function loadPeaks(src: string): Promise<number[]> {
  const hit = peaksCache.get(src);
  if (hit) return hit;
  const res = await fetch(src);
  const buf = await res.arrayBuffer();
  const ctx = new AudioContext();
  try {
    const decoded = await ctx.decodeAudioData(buf);
    const data = decoded.getChannelData(0);
    const bars = 96;
    const step = Math.max(1, Math.floor(data.length / bars));
    const peaks: number[] = [];
    for (let i = 0; i < bars; i++) {
      let max = 0;
      const start = i * step;
      for (let j = 0; j < step; j += Math.max(1, Math.floor(step / 64))) {
        const v = Math.abs(data[start + j] ?? 0);
        if (v > max) max = v;
      }
      peaks.push(Math.max(0.06, Math.min(1, max)));
    }
    peaksCache.set(src, peaks);
    return peaks;
  } finally {
    void ctx.close().catch(() => undefined);
  }
}

export function App() {
  const queryClient = useQueryClient();
  const tracksQuery = useQuery({ queryKey: ["tracks"], queryFn: () => api.listTracks({}) });
  const tracks = useMemo(() => tracksQuery.data?.tracks ?? [], [tracksQuery.data]);

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState<string>("all");
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loop, setLoop] = useState<LoopMode>("all");
  const [shuffle, setShuffle] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [notice, setNotice] = useState("");
  const [peaks, setPeaks] = useState<number[]>([]);
  const [waveError, setWaveError] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showFormats, setShowFormats] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const desiredPosition = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const engine = useRef<AudioEngine>(null);
  const yaw = useRef(0);
  const onYaw = useCallback((angle:number) => {
    yaw.current=angle;
    engine.current?.rotate(angle);
  }, []);
  useEffect(()=>()=> {
    audioRef.current?.pause();
    audioRef.current=null;
    engine.current?.close();
    engine.current=null;
  },[]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ loop, shuffle, currentId });
  stateRef.current = { loop, shuffle, currentId };

  const genres = useMemo(() => [...new Set(tracks.map((t) => t.genre))].sort(), [tracks]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tracks.filter((t) => {
      if (genre === "fav" && !t.favorite) return false;
      if (genre !== "all" && genre !== "fav" && t.genre !== genre) return false;
      if (q && !`${t.title} ${t.genre} ${genreLabel(t.genre)}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tracks, search, genre]);

  const current = tracks.find((t) => t.id === currentId) ?? null;
  const playableVisible = visible.filter((t) => srcOf(t) && canPlay(t));

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["tracks"] });
  const favMut = useMutation({ mutationFn: (id: number) => api.toggleFavorite({ id }), onSettled: invalidate });
  const playMut = useMutation({ mutationFn: (id: number) => api.recordPlay({ id }) });
  const syncMut = useMutation({
    mutationFn: () => api.syncFromGitHub({}),
    onSuccess: (r) => setNotice(r.message),
    onError: () => setNotice("同步没启动起来，稍后再试"),
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => api.deleteTrack({ id }),
    onSuccess: () => { setNotice("已删除"); invalidate(); },
    onError: (e) => setNotice(e instanceof Error ? e.message : "删除失败"),
  });

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const a = new Audio();
      a.preload = "auto";
      a.addEventListener("timeupdate", () => setTime(a.currentTime));
      a.addEventListener("loadedmetadata", () => {
        setDuration(a.duration || 0);
        if(desiredPosition.current!==null && Number.isFinite(a.duration)){
          a.currentTime=desiredPosition.current*a.duration;
          desiredPosition.current=null;
        }
      });
      a.addEventListener("play", () => setPlaying(true));
      a.addEventListener("pause", () => setPlaying(false));
      a.addEventListener("error", () => {
        setPlaying(false);
        setNotice("这首没播出来：浏览器可能不支持这个格式或文件已损坏，换个格式再传试试");
      });
      a.addEventListener("ended", () => {
        const { loop: lp, shuffle: sh, currentId: cid } = stateRef.current;
        if (lp === "one") { a.currentTime = 0; void a.play(); return; }
        if (lp === "off" && !sh) { setPlaying(false); return; }
        // next track handled via custom event to access latest list
        window.dispatchEvent(new CustomEvent("beat-next", { detail: { from: cid, shuffle: sh } }));
      });
      audioRef.current = a;
      engine.current=createEngine(a);
      if(engine.current) {
        a.crossOrigin="anonymous";
        engine.current.rotate(yaw.current);
      }
    }
    engine.current?.resume();
    return audioRef.current;
  }, []);

  const playTrack = useCallback((track: Track, autoplay = true) => {
    const src = srcOf(track);
    if (!src) {
      setNotice(`《${track.title}》音频还没同步进播放器（待同步音频），同步后这里直接播。`);
      return;
    }
    if (!canPlay(track)) {
      setNotice(`《${track.title}》是 ${track.format.toUpperCase()} 格式，这个浏览器播不了。转成 mp3/wav/flac 再传就能听。`);
      setCurrentId(track.id);
      return;
    }
    const a = ensureAudio();
    if (currentId !== track.id || !a.src) {
      a.src = src;
      setTime(0);
      setDuration(track.durationSec ?? 0);
      playMut.mutate(track.id);
    }
    setCurrentId(track.id);
    if(engine.current) engine.current.setVolume(volume);
    else a.volume = volume;
    if (autoplay) void a.play().catch((error:unknown) => {
      // Replacing a pending source by hitting another pad cancels its play request.
      if (error instanceof DOMException && error.name==="AbortError") return;
      setNotice("播放被浏览器拦了，再点一次播放");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, ensureAudio, volume]);

  const step = useCallback((dir: 1 | -1, shufflePick = false) => {
    const list = playableVisible.length ? playableVisible : tracks.filter((t) => srcOf(t) && canPlay(t));
    if (!list.length) return;
    if (shufflePick && list.length > 1) {
      let pick = list[Math.floor(Math.random() * list.length)];
      if (pick?.id === currentId) pick = list[(list.indexOf(pick) + 1) % list.length];
      if (pick) playTrack(pick);
      return;
    }
    const idx = Math.max(0,list.findIndex((t) => t.id === currentId));
    const next = list[(idx + dir + list.length) % list.length];
    if (next) playTrack(next);
  }, [playableVisible, tracks, currentId, playTrack]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ shuffle: boolean }>).detail;
      step(1, detail?.shuffle);
    };
    window.addEventListener("beat-next", handler);
    return () => window.removeEventListener("beat-next", handler);
  }, [step]);

  // waveform peaks for current track
  useEffect(() => {
    setPeaks([]);
    setWaveError(false);
    const track=current??playableVisible[0];
    if(!track)return;
    const src=srcOf(track);
    if(!src||!canPlay(track))return;
    let cancelled = false;
    loadPeaks(src)
      .then((p) => { if (!cancelled) setPeaks(p); })
      .catch(() => { if (!cancelled) setWaveError(true); });
    return () => { cancelled = true; };
  }, [current?.id??playableVisible[0]?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const [library,setLibrary] = useState(false);
  const [width,setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    if (canvasRef.current) observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, []);
  // draw waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.max(3,window.devicePixelRatio);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const g = canvas.getContext("2d");
    if (!g) return;
    g.scale(dpr, dpr);
    g.clearRect(0, 0, w, h);
    const bars = peaks.length ? peaks : Array.from({ length: 96 }, () => 0.08);
    const bw = w / bars.length;
    const progress = duration > 0 ? time / duration : 0;

    bars.forEach((p, i) => {
      const played = i / bars.length <= progress;
      g.fillStyle = played ? "#111" : "#0008";
      const bh = Math.max(1.35,p*(h-1));
      g.fillRect(i * bw + .1, (h - bh) / 2, Math.max(.25,bw*.72), bh);
    });
  }, [peaks, time, duration, width]);

  const togglePlay = () => {
    if (!current) {
      const first = playableVisible[0];
      if (first) playTrack(first);
      return;
    }
    const a = ensureAudio();
    if (playing) a.pause();
    else if (a.src) void a.play().catch((error:unknown) => {
      if (!(error instanceof DOMException && error.name==="AbortError")) setNotice("播放被浏览器拦了，再点一次");
    });
    else playTrack(current);
  };

  const formatSupport = useMemo(() => {
    const probe = document.createElement("audio");
    return Object.entries(FORMAT_MIME).map(([ext, mime]) => ({
      ext, ok: probe.canPlayType(mime) !== "",
    }));
  }, []);


  const face = current ?? playableVisible[0];
  const number = face ? tracks.indexOf(face)+1 : 0;
  const [brightness,setBrightness] = useState(.77);

  const strike = useRef({at:-1000,x:0,y:0});
  function adjustVolume(value:number) {
    setVolume(value);
    if(engine.current) engine.current.setVolume(value);
    else if(audioRef.current) audioRef.current.volume=value;
  }
  function locate(value:number) {
    const ratio=Math.max(0,Math.min(1,value));
    const a=audioRef.current;
    if(a && a.readyState>=1 && Number.isFinite(a.duration)) {
      a.currentTime=ratio*a.duration;
      setTime(a.currentTime);
    } else if(face) {
      desiredPosition.current=ratio;
      if(!current) playTrack(face);
    } else setNotice("请先选择可播放的曲目");
  }
  const shuffleKey=<button aria-label={shuffle?"关闭随机播放":"开启随机播放"} aria-pressed={shuffle} onClick={()=>setShuffle(v=>!v)}>
              <svg viewBox="0 0 24 24"><path d="M2 6h3C11 6 13 18 18 18h4m-4-4 4 4-4 4M2 18h3q2 0 4-3m5-6q2-3 4-3h4m-4-4 4 4-4 4"/></svg>
            </button>;
  const loopKey=<button aria-label={loop==="one"?"当前单曲循环，点按关闭循环":loop==="all"?"当前列表循环，点按切单曲循环":"当前不循环，点按开列表循环"}
              aria-pressed={loop!=="off"} onClick={()=>setLoop(loop==="all"?"one":loop==="one"?"off":"all")}>
              <svg viewBox="0 0 24 24"><path d="M2 13V9q0-3 3-3h16m-4-4 4 4-4 4M22 11v4q0 3-3 3H3m4-4-4 4 4 4"/>{loop==="one" && <path d="m10 11 2-2v6"/>}</svg>
            </button>;
  const [options,showOptions]=useState(false);
  const [filter,showFilter]=useState(false);
  const [tools,showTools]=useState(false);
  const toggleLibrary=()=>{
    setLibrary(v=>!v);setEditingId(null);setShowUpload(false);showFilter(false);showTools(false);showOptions(false);
  };
  const edit=tracks.find(t=>t.id===editingId);
  const fullLength=duration||face?.durationSec||0;
  useEffect(()=>{
    if(!notice)return;
    const timer=window.setTimeout(()=>setNotice(""),4200);
    return ()=>window.clearTimeout(timer);
  },[notice]);
  const browser=library&&(
    <section id="library" aria-label="采样库面板">
      <header>
        <button aria-label="关闭曲库" onClick={toggleLibrary}>×</button>
        <input aria-label="搜索beat" placeholder="搜索曲目" value={search}
          onChange={e=>{setSearch(e.target.value);showTools(false);showFilter(false);setEditingId(null);setShowUpload(false)}}/>
        <button aria-label="按风格筛选" aria-expanded={filter} onClick={()=>{showFilter(!filter);showTools(false);setEditingId(null);setShowUpload(false)}}>
          {genre==="all"?"全部":genre==="fav"?"收藏":genreLabel(genre)} ▾
        </button>
        <button aria-label="上传beat" onClick={()=>{setShowUpload(v=>!v);showFilter(false);showTools(false);setEditingId(null)}}>＋</button>
        <button aria-label="曲库设置" onClick={()=>{showTools(!tools);showFilter(false);setEditingId(null);setShowUpload(false)}}>•••</button>
      </header>
      <div className="panelScroll" key={String(filter)+String(showUpload)+String(tools)+editingId+genre+search}>
        {filter ? <div className="genres">
          {[{k:"all",label:"全部"},{k:"fav",label:"收藏"},...genres.map(g=>({k:g,label:genreLabel(g)}))].map(({k,label})=>
            <button key={k} aria-label={"筛选 "+label} aria-pressed={genre===k} onClick={()=>{setGenre(k);showFilter(false)}}>{label}</button>)}
        </div> : tools ? <div className="settings">
          <p>{tracks.length} 首 · {tracks.filter(t=>srcOf(t)&&canPlay(t)).length} 首可播</p>
          <button disabled={syncMut.isPending} onClick={()=>syncMut.mutate()}>{syncMut.isPending?"同步中…":"同步清单"}</button>
          <button aria-label="查看格式兼容情况" onClick={()=>setShowFormats(!showFormats)}>格式兼容性 ▾</button>
          {showFormats&&<p>{formatSupport.map(({ext,ok})=>ext.toUpperCase()+(ok?" ✓":" ×")).join("　")}</p>}
          <button onClick={()=>showTools(false)}>返回曲库</button>
        </div> : showUpload ? <UploadForm genres={genres} onDone={()=>{setShowUpload(false);invalidate();setNotice("已上传")}} onError={setNotice}/>
        : edit ? <TrackActions track={edit} src={srcOf(edit)} onClose={()=>setEditingId(null)}
            onSaved={()=>{setEditingId(null);invalidate();setNotice("已保存")}}
            onDelete={()=>{setEditingId(null);deleteMut.mutate(edit.id)}} onError={setNotice}/>
        : <section aria-label="beat列表">
          {tracksQuery.isPending?<p>载入中…</p>:tracksQuery.isError?<button onClick={()=>tracksQuery.refetch()}>重新载入</button>
            :!visible.length?<p>暂无匹配曲目</p>:null}
          <ul>{visible.map(t=>{
            const selected=t.id===currentId;
            const available=!!srcOf(t)&&canPlay(t);
            return <li key={t.id} aria-current={selected}>
              <button aria-label={(selected&&playing?"暂停 ":"播放 ")+t.title} onClick={()=>selected?togglePlay():playTrack(t)}>{selected&&playing?"Ⅱ":"▶"}</button>
              <button aria-label={"选择 "+t.title} onClick={()=>{playTrack(t);if(available)toggleLibrary()}}>
                <strong>{t.title}</strong>
                <small>{[genreLabel(t.genre),t.bpm&&t.bpm+" BPM",fmtTime(t.durationSec),t.format.toUpperCase(),fmtSize(t.sizeBytes),t.playCount+" 次",!srcOf(t)?"待同步":!available?"不支持":null].filter(Boolean).join(" · ")}</small>
              </button>
              <button aria-label={(t.favorite?"取消收藏 ":"收藏 ")+t.title} aria-pressed={t.favorite} onClick={()=>favMut.mutate(t.id)}>{t.favorite?"★":"☆"}</button>
              <button aria-label={"更多操作 "+t.title} onClick={()=>setEditingId(t.id)}>•••</button>
            </li>
          })}</ul>
        </section>}
      </div>
      {notice&&<button className="panelNotice" onClick={()=>setNotice("")}>{notice}</button>}
    </section>
  );
  return (
    <div className="signal">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main>
        <section id="machine" aria-label="播放器">
          <Instrument onYaw={onYaw} volume={volume} setVolume={adjustVolume}
            brightness={brightness} setBrightness={setBrightness}
            library={library} browser={browser}
            readout={(hint,page,banks,nextBank,zoom,focused)=><>
              <div className="titleRow">
                <button className="titleText" aria-label={focused?"缩小显示屏":"放大显示屏"} onClick={zoom}>
                  <span>{focused?"↙":String(number).padStart(2,"0")}</span>
                  <strong>{hint||face?.title||(tracksQuery.isPending?"…":"采样库")}</strong>
                </button>
                <span className="elapsed">{waveError?"– ":null}{fmtTime(time)}<i>/{fmtTime(fullLength)}</i></span>
              </div>
              <div className="scope">
                <canvas ref={canvasRef} aria-label="波形进度，点选跳转" role="slider"
                  aria-valuemin={0} aria-valuemax={Math.round(fullLength)} aria-valuenow={Math.round(time)}
                  tabIndex={0} onClick={e=>locate(e.nativeEvent.offsetX/e.currentTarget.clientWidth)}
                  onKeyDown={e=>{
                    if (e.key==="ArrowRight")locate((time+5)/(fullLength||1));
                    if (e.key==="ArrowLeft")locate((time-5)/(fullLength||1));
                  }}/>

              </div>
              <div className="touchKeys">
                {options?<>{shuffleKey}{loopKey}
                  <button className="bank" aria-label="切换按键组" disabled={banks===1} onClick={nextBank}>BANK {page+1}/{banks}</button>
                  <button aria-label="返回播放控制" onClick={()=>showOptions(false)}>↩</button>
                </>:<>
                  <button aria-label="采样库" aria-pressed={library} onClick={toggleLibrary}><svg viewBox="0 0 24 24"><path d="M2 5h20M2 12h20M2 19h20"/></svg></button>
                  <button aria-label="上一首" onClick={()=>step(-1)}><svg viewBox="0 0 24 24"><path className="solid" d="M4 4h3v16H4zM20 4 7 12l13 8z"/></svg></button>
                  <button aria-label={playing?"暂停":"播放"} onClick={togglePlay}>
                    <svg viewBox="0 0 24 24"><path className="solid" d={playing?"M5 3h5v18H5zM14 3h5v18h-5z":"M5 2 22 12 5 22Z"}/></svg>
                  </button>
                  <button aria-label="下一首" onClick={()=>step(1)}><svg viewBox="0 0 24 24"><path className="solid" d="M17 4h3v16h-3zM4 4l13 8-13 8z"/></svg></button>
                  <button aria-label="更多播放选项" onClick={()=>showOptions(true)}><svg viewBox="0 0 24 24"><path d="M3 12h.1M12 12h.1M21 12h.1" strokeWidth="4" strokeLinecap="round"/></svg></button>
                </>}
              </div>
              {!library&&notice&&<button className="message" aria-label="关闭提示" onClick={()=>setNotice("")}>{notice}</button>}
            </>}
            ratio={duration?time/duration:0} seek={locate} playing={playing}
            titles={playableVisible.map(t=>t.title)} active={playableVisible.findIndex(t=>t.id===currentId)}
            strike={(i,cue)=>{strike.current={at:performance.now(),x:cue?0:(i%8)*3,y:cue?i*1.7:i<8?5:11}}}
            trigger={i=>{
              const t=playableVisible[i];
              if(t)t.id===currentId?togglePlay():playTrack(t);
              else setNotice("请先选择可播放的曲目");
            }}>
            <Matrix id={currentId} engine={engine} audio={audioRef} playing={playing} peaks={peaks} brightness={brightness} strike={strike}/>
          </Instrument>
        </section>
      </main>
    </div>
  );
}

function UploadForm({ genres, onDone, onError }: {
  genres: string[];
  onDone: () => void;
  onError: (m: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("boom-bap");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setError("");
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
  };

  const submit = async () => {
    if (!file) { setError("先选一个音频文件"); return; }
    if (!title.trim()) { setError("给这首起个名字"); return; }
    if (file.size > 80 * 1024 * 1024) { setError("文件太大了，单首上限 80MB"); return; }
    setBusy(true);
    try {
      const durationSec = await probeDuration(file).catch(() => null);
      const dataBase64 = await fileToBase64(file);
      await api.addUpload({
        title: title.trim(), genre: genre.trim() || "other",
        fileName: file.name, mimeType: file.type, dataBase64, durationSec,
      });
      onDone();
    } catch (err) {
      const m = err instanceof Error ? err.message : "上传失败，再试一次";
      setError(m);
      onError(m);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="上传beat" className="mt-3  border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="font-bold">上传新beat</p>
      <p className="mt-1 text-xs text-[var(--dim)]">mp3 / wav / ogg / flac / m4a / aac / opus 等都收，播不了的格式会标出来。</p>
      <label className="mt-3 block">
        <span className="text-sm font-medium">音频文件</span>
        <input aria-label="选择音频文件" type="file"
          accept="audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.webm,.aiff,.aif,.wma,.amr,.mid,.midi,.caf,.3gp"
          onChange={pick} className="mt-1 block w-full text-sm" />
      </label>
      {file && <p className="mono mt-1 text-xs text-[var(--dim)]">{file.name} · {fmtSize(file.size)}</p>}
      <label className="mt-3 block">
        <span className="text-sm font-medium">标题</span>
        <input {...FIELDS.addUpload.title} aria-label="beat标题" value={title} onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full  border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-[var(--accent)]" />
      </label>
      <label className="mt-3 block">
        <span className="text-sm font-medium">风格</span>
        <input {...FIELDS.addUpload.genre} aria-label="beat风格" value={genre} onChange={(e) => setGenre(e.target.value)}
          list="genre-options"
          className="mt-1 w-full  border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-[var(--accent)]" />
        <datalist id="genre-options">
          {[...new Set([...genres, "boom-bap", "jazz", "trap", "rnb", "spy", "west-coast", "xiqu", "western", "soul", "folk", "electronic", "minle", "world", "reggae", "disco", "cinematic", "blues", "gospel", "rock", "sample", "other"])].map((g) => (
            <option key={g} value={g}>{genreLabel(g)}</option>
          ))}
        </datalist>
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-[var(--red)]">{error}</p>}
      <button type="button" aria-label="确认上传" disabled={busy} onClick={() => void submit()}
        className="mt-4 w-full  bg-[var(--accent)] py-2.5 font-bold text-[var(--on-accent)] disabled:opacity-50">
        {busy ? "上传中…" : "传进采样库"}
      </button>
    </section>
  );
}

function TrackActions({ track, src, onClose, onSaved, onDelete, onError }: {
  track: Track;
  src: string | null;
  onClose: () => void;
  onSaved: () => void;
  onDelete: () => void;
  onError: (m: string) => void;
}) {
  const [title, setTitle] = useState(track.title);
  const [genre, setGenre] = useState(track.genre);
  const [bpm, setBpm] = useState(track.bpm ? String(track.bpm) : "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const saveMut = useMutation({
    mutationFn: () => api.updateTrack({
      id: track.id, title: title.trim(), genre: genre.trim(),
      bpm: bpm.trim() ? Number(bpm) : null,
    }),
    onSuccess: onSaved,
    onError: (e) => onError(e instanceof Error ? e.message : "保存失败"),
  });

  return (
    <div className="border-t border-[var(--border)] px-3 py-3">
      <div className="mt-2 grid grid-cols-3 gap-2">
        <label className="col-span-3 sm:col-span-1">
          <span className="text-xs font-medium">标题</span>
          <input {...FIELDS.updateTrack.title} aria-label={`编辑标题 ${track.title}`} value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-0.5 w-full  border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-sm outline-none" />
        </label>
        <label>
          <span className="text-xs font-medium">风格</span>
          <input {...FIELDS.updateTrack.genre} aria-label={`编辑风格 ${track.title}`} value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="mt-0.5 w-full  border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-sm outline-none" />
        </label>
        <label>
          <span className="text-xs font-medium">BPM</span>
          <input {...FIELDS.updateTrack.bpm} aria-label={`编辑BPM ${track.title}`} value={bpm} inputMode="decimal"
            onChange={(e) => setBpm(e.target.value)} placeholder="未标"
            className="mt-0.5 w-full  border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-sm outline-none" />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-label={`保存 ${track.title}`} disabled={saveMut.isPending || !title.trim() || !genre.trim()}
          onClick={() => saveMut.mutate()}
          className=" bg-[var(--accent)] px-4 py-1.5 text-sm font-bold text-[var(--on-accent)] disabled:opacity-50">
          保存
        </button>
        {confirmDelete ? (
          <>
            <button type="button" aria-label={`确认删除 ${track.title}`} onClick={onDelete}
              className=" bg-[var(--red)] px-4 py-1.5 text-sm font-bold text-white">确认删除</button>
            <button type="button" aria-label="取消删除" onClick={() => setConfirmDelete(false)}
              className=" border border-[var(--border)] px-4 py-1.5 text-sm">取消</button>
          </>
        ) : (
          <button type="button" aria-label={`删除 ${track.title}`} onClick={() => setConfirmDelete(true)}
            className=" border border-[var(--border)] px-4 py-1.5 text-sm font-medium text-[var(--red)]">删除</button>
        )}
        <button type="button" aria-label="收起操作" onClick={onClose}
          className="ml-auto  px-3 py-1.5 text-sm text-[var(--dim)]">收起</button>
      </div>
    </div>
  );
}

function probeDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const a = new Audio();
    a.preload = "metadata";
    a.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(isFinite(a.duration) ? a.duration : null); };
    a.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    a.src = url;
  });
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      resolve(result.includes(",") ? result.slice(result.indexOf(",") + 1) : result);
    };
    reader.onerror = () => reject(new Error("文件读不出来，换一个试试"));
    reader.readAsDataURL(file);
  });
}
