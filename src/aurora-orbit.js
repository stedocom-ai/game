/* Two independent orbital soundscapes. The charge, movement and release
   are generated on one timebase, timed to the unlock artwork at 1.8 s. */
(function(root){
  'use strict';
  const labels={
    Launch:['极光引擎','逐月长风','跃迁点火'],
    Defense:['棱镜穹顶','月华镜面','相位护盾']
  };
  const lengths={Launch:3.62,Defense:3.62};
  const size=16384,turn=size/(Math.PI*2);
  const table=Float32Array.from({length:size+1},(_,j)=>Math.sin(Math.PI*2*j/size));
  function sin(phase){
    const q=phase*turn,j=Math.floor(q),a=j&(size-1);
    return table[a]+(q-j)*(table[a+1]-table[a]);
  }
  function render(id,v,pair,tools){
    const {l,r,n,at,rate,rand,ring,air,glide,tau}=tools;
    const {min,max,cos,exp}=Math;
    const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    const f=(key)=>440*Math.pow(2,(key-69)/12);
    // Sustained bow / glass voices. Each one has two drifting ranks, with
    // the bright rank blossoming later and falling away before the warm core.
    function veil(t,len,key,g,attack,pan,curve=.006,shine=.3){
      const base=f(key),begin=at(t),end=min(n,begin+at(len)),inc=base*tau/rate;
      for(const side of [-1,1]){
        let ph=tau*rand(),vib=tau*rand();
        const detune=side*(.0017+.0008*rand()),drift=(.4+.16*rand())*tau/rate;
        const x=pan+side*.29;
        for(let i=begin;i<end;i++){
          const t=(i-begin)/rate,k=smooth(t/attack),release=smooth((len-t)/((len-attack)*.88));
          const swell=k*release,brilliance=shine*swell;
          ph+=inc*(1+detune+curve*(1-k)+.0022*sin(vib));
          vib+=drift;
          const y=sin(ph+brilliance*sin(ph*2.001+vib)*.56)+brilliance*(sin(2*ph+.7)+.55*sin(ph*3)+.31*sin(ph*5));
          const w=g*y*swell*.56;
          l[i]+=w*(1-x*.67);r[i]+=w*(1+x*.67);
        }
      }
    }
    function corona(t,key,g,d,x){
      const p=f(key);
      ring(t,p,g,d,.029,x);
      ring(t+.009,p*1.004,g*.43,d*.8,.047,-x);
      ring(t,p*2.01,g*.27,d*.55,.012,x);
      ring(t+.014,p*3.978,g*.086,d*.38,.006,-x);
    }
    if(id==='Launch'){
      const space=pair?.88:.6;
      const base=[38,41,35][v],rootHz=f(base);
      const pitch=rootHz*tau/rate,crest=[1.775,1.866,1.662][v];
      const wind=[.665,.34,.66][v],pulse=[.097,.066,.153][v];
      // A low magnetic spool turns into a jet. Two nozzles share the
      // throttle and ignition, while the angle and turbulence are independent.
      for(const side of [-1,1]){
        let phase=0,turbine=0,trem=0,mod=.4*side;
        const x=side*space,drift=(pair?.005:.002)*side;
        for(let i=0;i<n;i++){
          const t=i/rate,approach=smooth(t/crest),rise=smooth((t-.35)/(crest-.37));
          const lift=smooth((t-crest+.19)/.52),away=smooth((t-crest+.05)/1.37);
          const pressure=smooth(t/.26)*(.31+.69*approach)*(1-away);
          const tone=.51+rise*.51-.26*away;
          const spread=x*(1-.65*rise+.38*lift);
          phase+=pitch*(tone+drift+.006*sin(trem));
          trem+=tau*(6.9+22*rise-17*away)/rate;
          turbine+=pitch*(1+drift)*(.79+2.17*rise+1.05*lift);
          mod+=tau*(2+15*rise)/rate;
          const engine=sin(phase)+.64*sin(2*phase+.4)+.21*sin(phase*4+sin(trem)*.44);
          const ion=sin(turbine+.72*sin(turbine*2+.22*side))+.22*sin(turbine*2.999);
          const sample=pressure*pulse*((1+.14*sin(trem))*engine+.74*(1-away)*ion*(1+.17*sin(mod)));
          l[i]+=sample*(1-.73*spread);r[i]+=sample*(1+.73*spread);
        }
        air(.008,3.09,83,320,wind,.54,x,-x*.27,.77,.79);
        air(.23,2.74,169,1680,wind*.41,.56,x,-x*.87,.67,.88);
        air(.679,2.26,1660,3700,wind*.093,.454,-x,x*1.75,.75,.41);
      }
      // The shimmering slipstream resolves to the harmony as the engine
      // leaves the frame. Individual versions have different trajectories.
      if(v===0){
        // Ignition sparks a thin plasma streak that spirals upward into
        // the plume. The two pitches part as the craft shoots past.
        air(.014,.301,3540,641,.149,.26,.08,-.31,.81,.5);
        glide(.051,.463,155,42,.203,.156,-.16,.25,.44);
        ring(.09,69,.165,.177,.013);
        for(const x of [-1,1]){
          air(.063,.754,98,363,.458,.35,x*.58,-.22*x,.62,.89);
          glide(.401,1.62,177+x*24,881+x*21,.055,.765,.27*x,.66*x,.31);
          air(1.162,1.112,750,4280,.125,.588,.3*x,.57*x,.41,.27);
          glide(1.763,.824,1320+x*85,518,.036,.17,.74*x,-.68*x,.26);
        }
        ring(1.728,73.416,.37,.315,.066);
        veil(.015,2.04,50,.086,.31,-.39,-.021,.41);
        veil(.08,2.09,57,.096,.52,.36,.022,.37);
        veil(.376,2.62,64,.09,1.22,-.15,-.031,.42);
        for(let j=0;j<9;j++){
          const t=.105+1.6*(1-Math.pow(1-j/9,1.43));
          const key=[62,69,76,81,85,88,90,95,100][j];
          corona(t,key,.122/(1+.093*j),.18+j*.012,.71*sin(2.1*j));
        }
        for(const [i,k] of [38,57,66,73,76,81].entries())
          veil(1.31+.043*i,2.18-.054*i,k,[.28,.115,.154,.1,.119,.076][i],.48-i*.03,(i%2?.44:-.42),-.007,.38);
        // Diffuse high particles in the wake, in tune with the ion trail.
        for(let j=0;j<31;j++){
          const t=1.59+.91*(rand()*.5+.5);
          const key=[85,88,90,93,97,100,102][j%7];
          ring(t,f(key)*(1+.004*rand()),.032*(2.89-t),.144,.018,rand()*.9);
        }
      }else if(v===1){
        // A long legato moonrise, with a distinct melody carried across lift-off.
        const notes=[[.02,1.52,60,.18],[.513,1.48,65,.16],[1.04,1.15,67,.181],[1.458,1.92,72,.19]];
        for(const [i,[t,d,p,g]]of notes.entries()){
          veil(t,d,p,g,.24,i%2?.38:-.29,-.026,.17);
          corona(t+.182,p+12,.059,.272,(i%2?-.51:.51));
        }
        for(const [i,p]of [41,53,57,64,69,74].entries())
          veil(.087+i*.135,3.29-i*.126,p,.176-i*.014,1.34-.085*i,.45*cos(i*1.78),.007,.61);
        air(.54,2.42,505,1648,.189,.536,-.6,1.17,.4,.38);
        for(const [i,k]of [88,86,81,79,76].entries())corona(1.86+i*.12,k,.043,.21,.6-i*.285);
      }else{
        // Three-to-one pitch convergence, a brief pressure trough, then warp.
        for(const j of [-1,0,1]){
          glide(.003,1.88,rootHz*(1.04+.44*j),4*rootHz,.139,.71,j*.63,-j*.5,.62);
          glide(.41,1.37,rootHz*2.1,rootHz*(6+j*.07),.082,.741,-j*.62,j*.62,.48);
        }
        for(let j=0;j<14;j++){
          const t=.04+1.43*(1-Math.pow(1-j/14,1.68)),x=.55*cos(j*2);
          ring(t,rootHz*(j%2?4:6),.114,.055,.005,x);
          air(t,.095,740,2251,.102,.22,x,.15,.52,.57);
        }
        for(let i=at(1.05);i<at(1.83);i++){
          const h=1-.74*smooth((i/rate-1.05)/.48)*smooth((1.83-i/rate)/.16);
          l[i]*=h;r[i]*=h;
        }
        glide(1.683,.58,198,47,.43,.105,0,0,.42);
        air(1.68,1.12,3150,171,.36,.073,-.3,.66,.59,.5);
        for(const [i,k]of [35,47,54,61,66,73].entries())
          veil(1.655+.021*i,1.72-.032*i,k,.224-.024*i,.167,(i%2?.41:-.39),.031,.67);
        for(let j=0;j<5;j++)corona(1.78+j*.058,[78,83,85,90,95][j],.084,.32,.63*sin(j*2));
      }
      return true;
    }
    if(id!=='Defense')return false;
    if(v===0){
      // Six faces refract one moving fan of light. A brightening band of
      // tuned overtones contracts to a single sparkling edge at the seal.
      for(let j=0;j<6;j++){
        const x=cos(j*tau/6+.4)*.85,t=.015+.263*j;
        const key=[68,75,80,82,85,87][j],p=f(key);
        ring(t,p,.158,.234,.009,x);
        ring(t+.012,p*1.503,.073,.176,.006,x*.65);
        ring(t+.029,p*2.001,.045,.14,.006,-x);
        glide(t,.302,p*.87,p,.041,.201,x,-x*.84,.33);
        air(t,.194,2821,684,.071,.129,x,.09,.68,.18);
        ring(t+.226,p*1.004,.047,.238,.019,-x);
      }
        // An inharmonic ripple visits each vertex one beat before lock.
        for(let j=0;j<24;j++){
          const u=j/24, t=.158+1.543*(1-(1-u)**1.45),x=sin(u*tau*2.3);
          const p=f([87,92,94,96,99,104][j%6]);
          ring(t,p,.026+u*.019,.119,.004,x);
          ring(t+.016,p*1.992,.012,.062,.001,-x);
        }
        const tonic=f(44);
      let phase=0,orbit=0;
      for(let i=0;i<n;i++){
        const t=i/rate,open=smooth(t/1.8),power=smooth(t/.23)*(1-smooth((t-1.9)/1.22));
        phase+=tau/rate*tonic*(1-.016*(1-open));
        orbit+=tau/rate*(1.1+open*2.17);
        const x=.63*sin(orbit),low=.153*sin(phase)+.061*sin(phase*2);
        const halo=(.11+.08*open)*sin(phase*3+.56*sin(orbit))+.053*sin(phase*4-.71*sin(orbit));
        l[i]+=power*(low+halo*(1-x));r[i]+=power*(low+halo*(1+x));
      }
      for(const s of [-1,1]){
        air(.02,1.96,625,3114,.087,.832,s*.92,-s*.78,.46,.3);
        glide(.05,2.1,tonic*(2.12+s*.74),tonic*2,.087,.68,s*.77,-s*.76,.5);
      }
      // Field locks once. The afterimage moves outward into the room.
      glide(1.736,.45,157,51,.414,.139,0,0,.29);
      ring(1.788,tonic*.5,.37,.445,.039,0);
      air(1.751,.642,4037,322,.146,.081,0,0,.72,.38);
      for(const [i,k]of [56,63,70,72,75,82,87].entries())
        veil(1.705+.016*i,1.68-.012*i,k,.151-i*.015,.145+.019*i,.51*sin(i*1.82),.009,.17);
      for(const [i,k] of [99,94,92,87].entries()){
        corona(1.812+i*.109,k,.079,.37,i%2?-.67:.67);
      }
      for(let j=0;j<16;j++){
        const d=.046*j;
        ring(1.83+d,f([96,94,92,87][j%4])*(1+.002*rand()),.045*(1-d),.18,.013,rand()*.96);
      }
    }else if(v===1){
      // Glacial glass. Opposing elliptical strokes meet, then descend in a canon.
      for(const [i,p] of [81,76,85,78,83,71,73].entries()){
        const x=cos(i*1.47)*.69;
        veil(.024+.153*i,1.75-.107*i,p,.118,.283,x,.012,.32);
        corona(.16+.153*i,p+12,.041,.29,-x);
      }
      for(const s of [-1,1]){
        glide(.034,2.23,114+s*49,110,.24,.698,s*.63,-s*.63,.51);
        air(.23,1.89,2463,573,.108,.75,s*.81,-s*.63,.62,.16);
      }
      for(const [i,p] of [45,52,61,68,71,73].entries())
        veil(1.117+i*.073,2.32-.067*i,p,.192-.012*i,.563-i*.052,-.35+.14*i,-.012,.31);
      for(const [i,p]of [92,88,85,83,80,76,71].entries())
        corona(1.77+i*.099,p,.144-.014*i,.252,.66*cos(i*1.58));
      ring(1.801,55,.41,.38,.023);
    }else{
      // A magnetic lattice with a syncopated, band-limited pulse train.
      const freq=f(40);
      let carrier=0,mod=0;
      for(let i=0;i<n;i++){
        const t=i/rate,u=smooth(t/1.67),a=smooth(t/.16)*(1-smooth((t-1.82)/1.24));
        carrier+=freq*tau/rate;
        mod+=freq*(2.14-u*.14)*tau/rate;
        const scan=.5+.5*sin(t*(9.4+6.3*t));
        const index=(.11+1.13*u)*(.2+scan*.8)*(1-smooth((t-1.63)/.29));
        const b=.168*sin(carrier)+.068*sin(2*carrier);
        l[i]+=a*(b+.123*sin(carrier*3+index*sin(mod)));
        r[i]+=a*(b+.123*sin(carrier*3.005+index*sin(mod+.5)));
      }
      for(let i=0;i<12;i++){
        const t=.029+.138*i,x=.74*(i%2?1:-1);
        const p=f([71,66,59,64][i%4]);
        ring(t,p,.17,.067,.002,x);
        ring(t,p*2.82,.044,.027,.003,x);
        air(t,.155,3120,785,.095,.123,x,-x*.9,.6,.32);
      }
      glide(1.713,.418,232,50,.48,.131,0,0,.32);
      for(let j=0;j<2;j++){
        const x=j?-.76:.76;
        air(1.727,1.05,3062,186,.269,.06,x,-1.8*x,.46,.22);
        ring(1.799,164*(1+x*.006),.19,.421,.021,x);
        ring(1.805,393*(1+x*.006),.119,.526,.019,-x);
      }
      for(const [i,k]of [40,59,66,71].entries())veil(1.62+.061*i,1.71,k,.175,.223,.48*sin(i*2),.016,.71);
    }
    return true;
  }
  root.AuroraOrbit=Object.freeze({labels,lengths,render});
})(typeof window==='undefined'?globalThis:window);
