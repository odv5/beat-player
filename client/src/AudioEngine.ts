// Analyse the source before volume and position so turning the instrument
// does not change the light pattern. Keep the original stereo image at rest.
export function createEngine(audio: HTMLAudioElement) {
  if (typeof AudioContext === "undefined") return null;
  let ctx: AudioContext;
  try { ctx = new AudioContext({latencyHint:"interactive"}); }
  catch { return null; }
  try {
    const spectrum = ctx.createAnalyser();
    spectrum.fftSize = 2048;
    spectrum.smoothingTimeConstant = .14;
    const bins = new Float32Array(spectrum.frequencyBinCount);
    const hz = ctx.sampleRate / spectrum.fftSize;
    const pan = ctx.createStereoPanner();
    const shade = ctx.createBiquadFilter();
    shade.type = "highshelf";
    shade.frequency.value = 3200;
    const split = ctx.createChannelSplitter(2);
    const left = ctx.createDelay(.005), right = ctx.createDelay(.005);
    const stereo = ctx.createChannelMerger(2);
    const trim = ctx.createGain();
    const volume = ctx.createGain();
    volume.gain.value = audio.volume;
    spectrum.connect(shade).connect(pan).connect(split);
    split.connect(left,0);
    split.connect(right,1);
    left.connect(stereo,0,0);
    right.connect(stereo,0,1);
    stereo.connect(trim).connect(volume).connect(ctx.destination);
    ctx.createMediaElementSource(audio).connect(spectrum);

    function smooth(param:AudioParam, value:number) {
      param.setTargetAtTime(value,ctx.currentTime,.022);
    }
    function rotate(yaw:number) {
      // A narrow neutral zone includes the default hero view and front view.
      // Dragging left reveals the right side and moves the sound to the right.
      const x = Math.sin(yaw);
      const side = x>0 ? Math.max(0,(x-.14)/.86) : x;
      const rear = Math.max(0,-Math.cos(yaw));
      // StereoPanner folds the far channel into the near one. Compensate
      // for correlated material such as a centred bass hit.
      smooth(trim.gain,1/Math.sqrt(1+Math.sin(1.27*Math.abs(side))));
      smooth(pan.pan,.81*side);
      smooth(left.delayTime,.00056*Math.max(0,side));
      smooth(right.delayTime,.00056*Math.max(0,-side));
      smooth(shade.gain,-6*rear);
    }
    // Integrate spectral power instead of counting bins above a threshold.
    function band(lo:number, hi:number, floor:number) {
      let power=0;
      for(let i=Math.ceil(lo/hz); i<Math.min(bins.length,Math.ceil(hi/hz)); i++)
        power += 10**(bins[i]!/10);
      return Math.min(1,Math.max(0,(10*Math.log10(power)-floor)/33));
    }
    function levels() {
      spectrum.getFloatFrequencyData(bins);
      return [band(30,180,-55), band(180,2000,-58), band(2000,12000,-68)] as const;
    }
    return {
      levels, rotate,
      resume() {
        if(ctx.state!=="running") void ctx.resume().catch(()=>{});
      },
      setVolume(value:number) { smooth(volume.gain,value); },
      close(){ void ctx.close(); }
    };
  } catch {
    void ctx.close();
    return null;
  }
}
export type AudioEngine = ReturnType<typeof createEngine>;
