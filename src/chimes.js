/* Optional, local short cues. No context or sound is created until the user chooses a palette. */
(function (root) {
  'use strict';
  const rate = 32000, tau = Math.PI * 2;
  const none = () => {};
  let audio = null, current = null;
  const instruments = new Map();
  const clips = new Map();
  // Offsets from D4. The space between strikes expresses the action.
  const music = {
    Star: [0,7,16], Lunar: [-12,-5,2,12], Meteor: [19,16,7,14], Nebula: [-5,4,11,14],
    Asteroid: [-12,0,-5], Convert: [-5,0,7], Transfer: [12,7,2,-5], Blocked: [-5,2,2],
    StarRain: [19,14,9,7,2], MeteorShower: [16,12,7,4,9], StarlightPower: [0,12,19,16],
    CelestialHarvest: [7,12,9,4], AsteroidBelt: [-5,2,-3], Blackhole: [7,2,-5,-10,-17],
    TimeFold: [0,7,12,7,0], Discovery: [-12,0,4,7,14], Entropy: [4,-3,-8,-15],
    Brilliance: [0,4,7,12,16], Gemini: [4,11,4,11], TwinDraw: [4,11],
    Shield: [-5,2,7], Locker: [2,-5], EventOrder: [4,9,12], NebulaKit: [-5,4,9],
    DualStrike: [-12,-5,-12], WishAmp: [7,14,16], LunarDock: [-5,0,12],
    StarSurvey: [0,7,12], WishChorus: [4,7,14], MoonLine: [-12,-5,7], NebulaNet: [-5,4,11],
    OuterRim: [-12,-5,2], Reward: [0,7,12,16], Swap: [9,4], Pass: [0,-5], Phase: [-5,0,7]
  };
  function voice(palette, offset) {
    const key = palette + offset;
    if (instruments.has(key)) return instruments.get(key);
    const glass = palette === 'crystal';
    const hz = 293.6648 * Math.pow(2, (offset + (glass ? 5 : -5))/12);
    const out = new Float32Array(Math.round(rate * (glass ? .8 : .69)));
    let seed = 11317 + Math.round(hz * 21);
    const noise = () => ((seed = Math.imul(seed,1664525)+1013904223|0) >>> 0)/2147483648-1;
    // Damped modes, including a slightly detuned pair in the glass.
    function mode(freq, weight, decay, attack) {
      if (freq > rate * .44) return;
      const q = tau*freq/rate, r = Math.exp(-1/(decay*rate)), k = Math.exp(-1/(attack*rate));
      const step = 2*Math.cos(q)*r;
      let prev = -Math.sin(q)/r, now = 0, rise = 1;
      for (let i=0;i<out.length;i++) {
        out[i] += now*weight*(1-rise);
        const next=step*now-r*r*prev;
        prev=now; now=next; rise*=k;
      }
    }
    if (glass) {
      mode(hz, .64, .205, .0043);
      mode(hz*1.005, .26, .156, .009);
      mode(hz*2.002, .31, .118, .0028);
      mode(hz*2.756, .17, .055, .0014);
      mode(hz*4.073, .116, .062, .003);
      mode(hz*5.43, .054, .027, .0013);
      mode(hz*.5, .17, .101, .002);
    } else {
      // Fractional-delay plucked string, a little bridge damping, and two body resonances.
      const delay = rate/hz-.5, n = Math.floor(delay), frac = delay-n;
      const pluck = Math.max(2,Math.round(n*.24)), wav = new Float32Array(out.length);
      let smooth = 0, last = 0, energy = 1;
      for (let i=0;i<n;i++) {
        smooth=.61*smooth+.39*noise();
        wav[i]=smooth;
      }
      let mean = 0;
      for (let i=0;i<n;i++) mean+=wav[i]/n;
      for (let i=0;i<n;i++) wav[i]-=mean;
      const gain = Math.exp(-1/(hz*.175));
      for (let i=0;i<out.length;i++) {
        if (i>=n) {
          const x=wav[i-n]*(1-frac)+(i>n?wav[i-n-1]:0)*frac;
          wav[i]=(x+last)*.5*gain; last=x;
        }
        energy*=.99994;
        out[i]=(wav[i]-(i>pluck?wav[i-pluck]:0))*.65*energy;
      }
      mode(hz,.38,.146,.0029);
      mode(hz*2.006,.145,.074,.0014);
      mode(188,.129,.042,.0021);
      mode(413,.078,.022,.0009);
    }
    let tap=0, attack=glass?.059:.113;
    const soften=Math.exp(-1/(rate*.008));
    for(let i=0;i<out.length;i++){
      if(i<rate*.09) {
        tap=tap*.63+noise()*.37;
        out[i]+=tap*attack;
        attack*=soften;
      }
      if(i<rate*.001) out[i]*=i/(rate*.001);
      if(i>=out.length-rate*.075) out[i]*=(out.length-1-i)/(rate*.075);
    }
    instruments.set(key,out);
    return out;
  }
  function createClip(ctx,palette,story) {
    const {kind,key} = story;
    const melody = kind==='transfer' ? (story.attack?.blocked?'Blocked':'Transfer') :
      kind==='convert'?'Convert':kind==='phase'?'Phase':kind==='pass'?'Pass':
      key==='Gemini' && kind==='event'?'TwinDraw':key;
    const cacheKey=[palette,kind,melody,!!story.achievement].join('/');
    if(clips.has(cacheKey)) return clips.get(cacheKey);
    const notes = (Object.prototype.hasOwnProperty.call(music,melody)?music[melody]:music.Star).slice();
    if (story.achievement && notes.length<5) notes.push(19);
    const epoch=kind==='epoch', shop=kind==='market', quiet=kind==='pass'||kind==='phase'||melody==='TwinDraw';
    const gap=epoch?.106:shop?.071:quiet?.079:.088;
    const length=Math.round(rate*Math.min(1.2,(notes.length-1)*gap+(epoch?.76:shop?.53:quiet?.43:.66)));
    const clip=ctx.createBuffer(2,length,rate);
    const sides=[clip.getChannelData(0),clip.getChannelData(1)];
    for(let j=0;j<notes.length;j++) {
      const pitch=notes[j], sample=voice(palette,pitch);
      const pos=(j/Math.max(1,notes.length-1)-.5)*(melody==='Transfer'?-1:1);
      let delay=j*gap;
      if (melody==='Gemini'&&j>=2) delay+=.067;
      if (melody==='Blackhole') delay*=1.35-.11*j;
      if (melody==='Lunar') delay*=1.25-.097*j;
      const level=(j===0?1:j===notes.length-1?.88:.63)*Math.pow(2,-pitch/50);
      for(let side=0;side<2;side++) {
        const dst=sides[side], pan=1+(side===0?-pos:pos)*.44;
        const start=Math.round(rate*delay);
        const echo=Math.round(rate*(side===0?.049:.066));
        for(let i=0;i<sample.length && start+i<length;i++) {
          const dry=sample[i]*level;
          dst[start+i]+=dry*pan;
          if(start+i+echo<length) dst[start+i+echo]+=dry*(epoch?.18:.097)*(2-pan);
        }
      }
    }
    for(const channel of sides)for(let i=Math.floor(length-rate*.105);i<length;i++)channel[i]*=(length-1-i)/(rate*.105);
    root.ResonanceMix.balance(sides,rate,quiet?'Draw':'theme');
    // Keep common actions instant without retaining every possible event buffer.
    if(clips.size>=10) clips.delete(clips.keys().next().value);
    clips.set(cacheKey,clip);
    return clip;
  }
  function play(palette,story,level=1) {
    if(current) current();
    if(!story || story.kind==='asteroid' || (palette!=='crystal' && palette!=='wood')) return none;
    let source,volume,stopped=false;
    const stop=()=>{
      if(stopped)return;
      stopped=true;
      if(current===stop) current=null;
      try {
        const at=audio.currentTime;
        volume.gain.setValueAtTime(volume.gain.value,at);
        volume.gain.linearRampToValueAtTime(0,at+.013);
        source.stop(at+.015);
      } catch (_) {}
    };
    try {
      const Audio=root.AudioContext||root.webkitAudioContext;
      if (!Audio) return none;
      if (!audio||audio.state==='closed') audio=new Audio();
      const ctx=audio, unlock=ctx.state==='running'?null:ctx.resume();
      const requested=Date.now();
      source=ctx.createBufferSource(); volume=ctx.createGain();
      source.buffer=createClip(ctx,palette,story);
      volume.gain.value=level;
      stop.alive=()=>!stopped;
      stop.setVolume=x=>{if(!stopped)volume.gain.setTargetAtTime(x,ctx.currentTime,.012)};
      source.connect(volume); volume.connect(ctx.destination);
      const finish=()=>{
        if(current===stop) current=null;
        stopped=true;
        try {source.disconnect();volume.disconnect();} catch (_) {}
      };
      source.onended=finish;
      current=stop;
      const start=()=>{
        if(stopped || current!==stop || Date.now()-requested>200 || ctx.state!=='running') return finish();
        try {source.start();} catch (_) {finish();}
      };
      if(unlock) Promise.resolve(unlock).then(start,finish);
      else start();
      return stop;
    } catch (_) {
      stop();
      return none;
    }
  }
  root.SGChimes=Object.freeze({play});
})(typeof window==='undefined'?globalThis:window);
