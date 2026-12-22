/* Short tabletop cues. One attack per play, including a double lunar flight.
   The shared room and volume calibration run after these dry sources. */
(function(root){
  'use strict';
  const labels={
    Meteor:['星铃寄愿','流萤落雨','月纱微光'],
    Lunar:['逐月轻航','静海着陆','银轨泛音']
  };
  const lengths={Meteor:1.48,Lunar:1.5};
  for(const row of Object.values(labels))Object.freeze(row);

  function render(id,v,pair,{l,r,n,at,rate,hz,tau,rand,ring,air,glide}){
    const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
    if(id==='Meteor'){
      if(v===0){
        // Stable pitches throughout. Only the breath moves as the wish crosses
        // from right to left. An unstruck harmonic carries into the second bell.
        air(.006,.59,3490,722,.086,.43,.79,-1.42,.81,.19);
        air(.027,.477,1560,375,.071,.53,.66,-1.24,.64,.27);
        air(.019,.44,5890,2205,.018,.42,.36,-.82,.39,.16);
        const chime=(t,p,g,d,x)=>{
          const f=hz(p);
          ring(t,f,.89*g,d,.005,x);
          ring(t+.005,f*1.003,.32*g,d*.86,.009,-.71*x);
          ring(t,f*2.004,.32*g,d*.44,.002,x);
          ring(t,f*3.092,.095*g,d*.33,.002,-x);
          ring(t,f*4.238,.045*g,d*.14,.001,x);
          ring(t+.022,f*.5,.32*g,d,.034,x*.55);
        };
        chime(.279,16,.164,.163,.19);
        chime(.452,21,.206,.222,-.355);
        ring(.219,hz(9),.071,.234,.082,.44);
        ring(.349,hz(28),.049,.165,.015,-.21);
        ring(.549,hz(33),.036,.15,.024,.24);
        ring(.661,hz(21),.038,.148,.037,.51);
        for(let j=0;j<9;j++){
          const p=[40,35,33,28,33,35,40,33,28][j];
          ring(.235+.041*j+.009*rand(),hz(p),.019-.0008*j,.082,.008,.66-.154*j);
        }
      }else if(v===1){
        // Falling beads. The lowest one is cradled by a short warm string
        // rather than a slide or a pitch sweep in the middle of the flight.
        const pitches=[30,25,23,18,13],times=[.012,.112,.195,.257,.421];
        for(let j=0;j<5;j++){
          const t=times[j],x=.79-j*.357,f=hz(pitches[j]),g=.061+.022*j;
          const d=j===4?.245:.077+j*.014;
          ring(t,f,g,d,.006,x);
          ring(t+.004,f*1.999,g*.31,.51*d,.003,-.5*x);
          ring(t,f*3.992,g*.093,d*.29,.001,x);
          ring(t+.178,f*.998,g*.18,d,.019,-x);
        }
        for(const x of [-.56,.56]){
          const f=hz(1)*(1+x*.003);
          ring(.292,f,.129,.246,.113,x);
          ring(.39,f*1.5,.067,.211,.086,-x);
        }
        air(.019,.69,4300,1030,.038,.38,.82,-1.45,.68,.25);
      }else{
        // A single velvet stroke. Open the upper partials, then lose them
        // one by one, leaving a distant pair of bowed glass edges.
        for(let k=0;k<5;k++){
          const f=hz([2,9,14,21,26][k]),gain=[.083,.09,.109,.094,.064][k];
          const offset=.067*(4-k),d=1.147-.061*k;
          const begin=at(offset),end=Math.min(n,begin+at(d));
          const step=tau*f/rate;
          let phi=tau*rand();
          for(let i=begin;i<end;i++){
            const u=(i-begin)/(d*rate),turn=smooth(u/.35)*smooth((1-u)/.65);
            const x=(1-2*smooth(u))*(.72-.059*k);
            phi+=step*(1+.0015*Math.sin(tau*(u*3.22+k*.41)));
            const s=gain*turn*(Math.sin(phi)+.18*turn*Math.sin(2.002*phi));
            l[i]+=s*(1-.72*x);r[i]+=s*(1+.72*x);
          }
        }
        ring(.279,hz(33),.059,.144,.016,.62);
        ring(.548,hz(26),.048,.26,.046,-.56);
        air(.024,1.015,1424,3468,.062,.38,.69,-1.32,.8,.21);
      }
      return true;
    }
    if(id!=='Lunar')return false;
    const width=pair?.78:.36;
    if(v===0){
      // Ignition is a lift in pressure. Two thrust streams converge on
      // one initial pressure peak. A paired craft widens the exhaust.
      for(const dir of [-1,1]){
        const x=dir*width;
        air(.009,1.079,146,590,.331,.305,x,-.48*x,.77,.63);
        air(.074,.941,617,2033,.094,.394,.74*x,-.84*x,.83,.57);
        air(.023,.719,349,115,.235,.273,-x,.49*x,.69,.52);
        const change=pair?x*.113:x*.045;
        glide(.028,.894,87*(1+change),123*(1+change),.116,.32,x,-.11*x,.39);
        ring(.191,220*(1+.009*x),.129,.324,.146,x);
        ring(.234,440*(1+.005*x),.05,.296,.196,-x);
      }
      air(.01,.189,2843,972,.099,.23,0,0,.81,.31);
      glide(.036,.336,142,55,.194,.19,0,0,.43);
      ring(.117,110,.122,.221,.071,-.19);
      ring(.367,329.628,.19,.288,.115,.29);
      ring(.463,659.255,.106,.229,.071,-.27);
      ring(.516,987.767,.067,.188,.042,.33);
      ring(.571,1318.51,.042,.144,.066,-.48);
      if(pair)ring(.32,493.883,.11,.28,.121,-.53);
    }else if(v===1){
      // Landing: pressure vents downwards, contact under a softly resonant hull.
      for(const dir of [-1,1]){
        const x=dir*width;
        air(.005,.67,1241,209,.258,.36,x,-.39*x,.93,.44);
        glide(.005,.61,173*(1+.21*x),82,.121,.34,x,-x,.52);
        ring(.393,82.407*(1+.007*x),.154,.186,.009,x);
        air(.386,.453,367,153,.21,.131,-.25*x,x,.73,.56);
        air(.402,.634,1748,3761,.054,.19,-.18*x,x,.76,.21);
      }
      ring(.387,197,.274,.087,.002,-.046);
      ring(.39,424,.129,.041,.002,.17);
      ring(.398,686,.077,.036,.001,.35);
      ring(.431,246.942,.135,.27,.067,-.37);
      ring(.476,370,.096,.186,.061,.31);
      if(pair)ring(.453,740,.054,.188,.027,.66);
    }else{
      // A signal travelling above the terminator. The harmonics are lightly
      // stretched, like the upper register of a lightly touched string.
      for(const [j,p]of [-7,0,12].entries()){
        const f=hz(p),t=[.018,.161,.364][j],x=width*[.66,-.8,.13][j];
        for(let k=1;k<=7;k++){
          const g=[.193,.139,.121][j]*(k%2===0?.39:1)/Math.pow(k,1.28);
          ring(t,f*k*(1+.00013*k*k),g,.31/Math.sqrt(k),.005/k,x);
          ring(t+.021,f*k*1.006,g*.41,.217/Math.sqrt(k),.008/k,-x);
        }
      }
      air(.026,.733,278,1629,.079,.38,-.47,.91,.73,.39);
      glide(.038,.899,61,124,.128,.351,-.23,.51,.53);
      ring(.292,hz(-19),.201,.253,.132,.047);
      ring(.533,hz(12),.063,.229,.036,.48);
      if(pair){
        ring(.322,hz(9),.134,.266,.023,-.66);
        ring(.37,hz(21),.062,.177,.032,.61);
      }
    }
    return true;
  }
  root.SonataCombos=Object.freeze({labels:Object.freeze(labels),lengths:Object.freeze(lengths),render});
})(typeof window==='undefined'?globalThis:window);
