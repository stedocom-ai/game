/* Calibrate the cached stereo sample once. The same gain applies to both channels.
   K-weighted, 400 ms windows at 100 ms intervals, with a relative silence gate.
   No gain riding during playback. The file retains its crescendo and natural tail. */
(function(root){
  'use strict';
  function filters(rate) {
    function stage(f,Q,H=1,B=1,shelf=false) {
      const k=Math.tan(Math.PI*f/rate),s=k/Q,j=k*k,d=1+s+j;
      const b=shelf?[(H+B*s+j)/d,2*(j-H)/d,(H-B*s+j)/d]:[1,-2,1];
      return [...b,2*(j-1)/d,(1-s+j)/d];
    }
    const h=10**(3.999843854/20);
    return [stage(1681.974451,.707175237,h,h**.4996667742,true),stage(38.135471,.5003270373)];
  }
  function measure(channels,rate) {
    const [[b0,b1,b2,a1,a2],[,,,h1,h2]]=filters(rate);
    const step=Math.round(rate*.1), size=channels[0].length;
    const bins=new Float64Array(Math.max(4,Math.ceil(size/step)));
    let peak=0;
    for(const data of channels){
      let x=0,y=0,u=0,v=0;
      for(let j=0,i=0;j<bins.length;j++){
        let energy=0;
        const end=Math.min(size,(j+1)*step);
        for(;i<end;i++){
          const s=data[i];
          peak=Math.max(peak,Math.abs(s));
          const a=b0*s+x;
          x=b1*s-a1*a+y;y=b2*s-a2*a;
          const z=a+u;
          u=-2*a-h1*z+v;v=a-h2*z;
          energy+=z*z;
        }
        bins[j]+=energy/(4*step);
      }
    }
    const blocks=[];
    for(let i=3;i<bins.length;i++)blocks.push(bins[i-3]+bins[i-2]+bins[i-1]+bins[i]);
    const mean=a=>a.reduce((s,x)=>s+x,0)/Math.max(1,a.length);
    const loud=x=>-.691+10*Math.log10(Math.max(x,1e-14));
    const gate=mean(blocks)*.1;
    return {integrated:loud(mean(blocks.filter(x=>x>gate))),momentary:loud(Math.max(...blocks)),peak};
  }
  function balance(channels,rate,id) {
    // Leave room for the user's +50% trim. UI taps and the build-up to impact
    // deliberately sit below scene audio. Very short bursts use a tighter ceiling.
    const target=({Pick:-28,Draw:-27,Turn:-26,incoming:-26,hit:-22.7,shield:-22.7})[id]??-23;
    const m=measure(channels,rate);
    if(!m.peak)return;
    const adjustment=Math.min(target-m.integrated,target+(id==='hit'?4.1:3.35)-m.momentary);
    const scale=Math.pow(10,adjustment/20);
    for(const ch of channels)for(let i=0;i<ch.length;i++){
      const s=ch[i]*scale,a=Math.abs(s);
      ch[i]=a<=.44?s:Math.sign(s)*(.44+.11*Math.tanh((a-.44)/.11));
    }
  }
  root.ResonanceMix=Object.freeze({measure,balance});
})(typeof window==='undefined'?globalThis:window);
