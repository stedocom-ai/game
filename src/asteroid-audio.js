/* Local stereo cues. The incoming sound ends at the contact frame. */
(function (root) {
  'use strict';
  const MAX_DELAY_MS = 4000;
  const LATE_TOLERANCE_MS = 120;
  const noop = function () {};
  let context = null;
  let output = null;
  let soundBuffers = null;
  let activeVoice = null;

  function now() {
    return root.performance && typeof root.performance.now === 'function' ? root.performance.now() : Date.now();
  }
  function forgetContext() { context = null; output = null; soundBuffers = null; }
  function getContext() {
    if (context && context.state !== 'closed') return context;
    forgetContext();
    const Constructor = root.AudioContext || root.webkitAudioContext;
    if (typeof Constructor !== 'function') return null;
    let next = null;
    try {
      try { next = new Constructor({latencyHint:'interactive'}); }
      catch (_) { next = new Constructor(); }
      // Identical gain staging to the other effects. Cached clips already have
      // headroom for +50% trim so no second compressor or automatic makeup is needed.
      context = next; output = next.destination;
      return context;
    } catch (_) {
      try { if (next && typeof next.close === 'function') Promise.resolve(next.close()).catch(noop); } catch (_) {}
      forgetContext();
      return null;
    }
  }
  function warmup() {
    const audio = getContext();
    if (!audio) return Promise.resolve(false);
    if (audio.state === 'running') return Promise.resolve(true);
    try { return Promise.resolve(audio.resume()).then(() => audio.state === 'running', () => false); }
    catch (_) { return Promise.resolve(false); }
  }
  function loadRecording(audio, recordings, variant) {
    // PCM is packaged as a script so double-clicking index.html also works offline.
    const {sampleRate, channels} = recordings;
    const bytesPerFrame = channels * 2;
    const data = root.atob(recordings[variant]);
    const frames = data.length / bytesPerFrame;
    if (!Number.isInteger(frames) || frames <= 0) throw new Error('Invalid asteroid recording');
    const clip = audio.createBuffer(channels, frames, sampleRate);
    for (let channel = 0; channel < channels; channel++) {
      const samples = clip.getChannelData(channel);
      for (let frame = 0, offset = channel * 2; frame < frames; frame++, offset += bytesPerFrame) {
        const sample = data.charCodeAt(offset) + 256 * data.charCodeAt(offset + 1);
        samples[frame] = (sample >= 32768 ? sample - 65536 : sample) / 32768;
      }
    }
    const sides=Array.from({length:channels},(_,i)=>clip.getChannelData(i));
    // Let the debris read clearly after the initial transient. One smooth ramp
    // under the original A4→A3 take, with no edits to the contact timing.
    if(variant==='hit')for(const ch of sides)for(let i=0;i<frames;i++){
      const u=Math.min(1,Math.max(0,(i/sampleRate-.105)/.48));
      ch[i]*=1+.20*u*u*(3-2*u);
    }
    root.ResonanceMix.balance(sides,sampleRate,variant);
    return clip;
  }
  function buffers(audio) {
    if (!soundBuffers) {
      const recordings = root.SGAsteroidRecordings;
      soundBuffers = {
        hit: loadRecording(audio, recordings, 'hit'),
        shield: loadRecording(audio, recordings, 'shield'),
        incoming: loadRecording(audio, recordings, 'incoming'),
      };
    }
    return soundBuffers;
  }
  function dispose(voice) {
    if (voice.disposed) return;
    voice.disposed = true; voice.cancelled = true;
    for (const timer of voice.timers) root.clearTimeout(timer);
    voice.timers.clear();
    for (const source of voice.sources) {
      source.onended = null;
      try { source.stop(); } catch (_) {}
    }
    voice.sources.clear();
    for (const node of voice.nodes) { try { node.disconnect(); } catch (_) {} }
    voice.nodes.length = 0;
    if (activeVoice === voice) activeVoice = null;
  }
  function cancel(voice) {
    if (voice.cancelled) return;
    voice.cancelled = true;
    for (const timer of voice.timers) root.clearTimeout(timer);
    voice.timers.clear();
    if (activeVoice === voice) activeVoice = null;
    if (!voice.bus || voice.audio.state !== 'running') { dispose(voice); return; }
    const at = voice.audio.currentTime;
    try {
      voice.bus.gain.cancelScheduledValues(at);
      voice.bus.gain.setValueAtTime(voice.bus.gain.value, at);
      voice.bus.gain.linearRampToValueAtTime(0, at + 0.006);
    } catch (_) {}
    for (const source of voice.sources) { try { source.stop(at + 0.007); } catch (_) {} }
    // A short fade prevents a click while still silencing menu/mute/next-action tails.
    const timer = root.setTimeout(() => dispose(voice), 12);
    voice.timers.add(timer);
  }
  function track(voice, node, source) {
    voice.nodes.push(node);
    if (source) {
      voice.sources.add(node);
      node.onended = () => {
        voice.sources.delete(node);
        try { node.disconnect(); } catch (_) {}
        if (!voice.sources.size) dispose(voice);
      };
    }
    return node;
  }
  function bufferSource(voice, buffer, at, offset, duration, part) {
    if(voice.solo&&voice.solo!==part)return;
    const source = track(voice, voice.audio.createBufferSource(), true);
    const gain = track(voice, voice.audio.createGain());
    source.buffer = buffer; gain.gain.value = voice.levels[part];
    voice.trims[part]=gain;
    source.connect(gain); gain.connect(voice.bus);
    source.start(at, offset || 0, duration);
    source.stop(at + duration + 0.005);
  }
  function incoming(voice, clip, impact) {
    const remaining = impact - voice.audio.currentTime;
    if (remaining < 0.10) return;
    // The supplied approach has ~100 ms of trailing silence. Align its
    // natural decay with contact, including on the first decode.
    const end = clip.duration - .095;
    const duration = Math.min(end, remaining - 0.014);
    bufferSource(voice, clip, impact - duration, end - duration, duration, 'incoming');
  }
  function schedule(voice, delay, startedAt) {
    if (voice.cancelled || voice.disposed || activeVoice !== voice) return;
    const audio = voice.audio;
    const elapsed = Math.max(0, now() - startedAt);
    if (audio.state !== 'running' || elapsed > delay + LATE_TOLERANCE_MS) { cancel(voice); return; }
    try {
      // Account for first-use decoding so that the recording still meets the impact frame.
      const prepared = buffers(audio);
      const remaining = delay - Math.max(0, now() - startedAt);
      if (remaining < -LATE_TOLERANCE_MS) { cancel(voice); return; }
      const at = audio.currentTime + Math.max(0.004, remaining / 1000);
      voice.bus = track(voice, audio.createGain());
      voice.bus.gain.value = 1; voice.bus.connect(output);
      incoming(voice, prepared.incoming, at);
      const clip = prepared[voice.variant];
      const duration = clip.duration;
      bufferSource(voice, clip, at, 0, duration, 'impact');
      for (const timer of voice.timers) root.clearTimeout(timer);
      voice.timers.clear();
      const timer = root.setTimeout(() => dispose(voice), Math.max(0, remaining) + duration * 1000 + 100);
      voice.timers.add(timer);
    } catch (_) { cancel(voice); }
  }
  function play(variant, impactDelayMs, options={}) {
    if (activeVoice) cancel(activeVoice);
    if (variant !== 'hit' && variant !== 'shield') return noop;
    const startedAt = now();
    const audio = getContext();
    if (!audio) return noop;
    const value = Number(impactDelayMs);
    const delay = Number.isFinite(value) ? Math.max(0, Math.min(MAX_DELAY_MS, value)) : 0;
    const levels={incoming:options.incoming??1,impact:options.impact??1};
    const voice = {audio, variant, levels, trims:{}, solo:options.solo, bus:null, sources:new Set(), nodes:[], timers:new Set(), cancelled:false, disposed:false};
    activeVoice = voice;
    const cleanup = () => cancel(voice);
    cleanup.alive=()=>!voice.cancelled&&!voice.disposed;
    cleanup.setVolume=values=>{
      if(!cleanup.alive())return;
      for(const id of ['incoming','impact']){
        levels[id]=values[id];
        voice.trims[id]?.gain.setTargetAtTime(values[id],audio.currentTime,.012);
      }
    };
    // resume() stays in the real confirmation-click call stack; no timers attempt unlocks.
    if(root.SGClips){
      const resume=audio.state==='running'?null:audio.resume();
      const impact=root.SGClips.load(variant,audio);
      const approach=root.SGClips.load('incoming',audio);
      Promise.all([impact,approach,resume]).then(([clip,fly])=>{
        if(voice.cancelled||voice.disposed||voice!==activeVoice)return;
        soundBuffers={incoming:fly,[variant]:clip};
        schedule(voice,delay,startedAt);
      }).catch(()=>cancel(voice));
    }else if (audio.state === 'running') schedule(voice, delay, startedAt);
    else {
      const watchdog = root.setTimeout(() => cancel(voice), delay + LATE_TOLERANCE_MS + 10);
      voice.timers.add(watchdog);
      try { Promise.resolve(audio.resume()).then(() => schedule(voice, delay, startedAt), () => cancel(voice)); }
      catch (_) { cancel(voice); }
    }
    return cleanup;
  }
  root.SGAsteroidAudio = Object.freeze({play, warmup});
})(typeof window !== 'undefined' ? window : globalThis);
