/* Dry stereo sources for Stargazing. All variation is seeded by the host.
   The mix bus applies loudness, shared room reflections and user controls. */
(function(root) {
  'use strict';
  const labels = {
    Convert:['磁轨换向','棘轮咬合','相位折返'],
    StarRain:['雨打芭蕉','贝壳雨棍','沙粒倾泻'],
    MeteorShower:['双轨交错','穿云疾行','群星掠空'],
    StarlightPower:['朝阳圆号','光圈快门','日珥绽放'],
    CelestialHarvest:['月下贝斯','采月拨弦','绳索收帆'],
    AsteroidBelt:['砾岩滚动','岩块碰撞','牵引绞盘']
  };
  const lengths={Convert:.87,StarRain:1.17,MeteorShower:1.41,StarlightPower:1.24,CelestialHarvest:1.2,AsteroidBelt:1.07};
  function render(id,v,pair,{l,r,n,rate,at,rand,ring,air,glide,tau}) {
    const unit=()=>(rand()+1)*.5;
    // Swept acoustic voice. Phase integrates the tuning curve rather than
    // changing the playback rate, so vibrato continues through a bend.
    function voice(t,d,f,g,h,peak,pan,travel,bend,vib=0) {
      const start=at(t),N=at(d),end=Math.min(n,start+N),step=f*tau/rate;
      const phase=rand()*Math.PI, speed=tau*(4.8+.54*rand()), wobble=tau*2.3;
      let phi=0;
      for(let i=start,j=0;i<end;i++,j++) {
        const u=j/N,x=pan+travel*u,sec=j/rate;
        const pressure=Math.min(u/peak,(1-u)/(1-peak));
        const env=pressure*pressure*(3-2*pressure);
        const wave=Math.sin(speed*sec+phase);
        phi+=step*(bend(u)+vib*(u*wave+.22*Math.sin(wobble*sec+phase)));
        // Recurrence for sin(k*phi) keeps simultaneous bowed voices cheap.
        let prev=0,cur=Math.sin(phi),tone=cur;
        const twice=2*Math.cos(phi), color=.37+.63*env;
        for(let k=0;k<h.length;k++){
          const next=twice*cur-prev;
          tone+=h[k]*next*color;
          prev=cur;cur=next;
        }
        const s=g*env*tone*(1+.055*wave);
        l[i]+=(1-.62*x)*s;r[i]+=(1+.62*x)*s;
      }
    }
    // Short, irregular resonances of solid materials, with contact noise.
    function tap(t,f,g,x,d=.023) {
      ring(t,f,g,d,.0012,x);
      ring(t,f*1.56,g*.45,d*.62,.0007,x);
      ring(t,f*3.19,g*.31,d*.39,.0004,x);
      air(t,d*1.5,Math.min(3900,f*5),f,.36*g,.08,x,0,.88,.21);
    }
    switch(id) {
      case 'Convert': {
        const shift=[.37,.47,.42][v];
        tap(.018,468,.26,-.38);
        if(v===0) {
          air(.03,.42,360,1850,.32,.6,-.71,1.41,.36,.15);
          glide(.034,.35,98,234,.155,.54,-.62,1.24,.39);
        } else if(v===1) {
          for(let k=0;k<8;k++)tap(.06+.031*k+.0034*k*k,680+rand()*55,.14+.04*rand(),.17*k-.65,.009);
          air(.03,.48,780,340,.25,.34,-.5,1,.66,.73);
        } else {
          for(const sign of [1,-1]) {
            air(.012,.51,sign>0?292:2070,sign>0?2070:292,.185,.56,.7*sign,-1.4*sign,.12);
          }
        }
        tap(shift,171,.43,.19,.045);
        tap(shift+.038,819,.18,.26,.016);
        break;
      }
      case 'StarRain': {
        // Rainstick. Grain density and position follow the tipping angle.
        const count=[87,83,173][v],center=[937,1320,2350][v];
        air(0,1.03,center*.9,center*.45,.13,.31,-.57,1.04,.8,.44);
        for(let k=0;k<count;k++) {
          const u=.5*(unit()+unit()),x=Math.min(.96,Math.max(-.96,1.54*(u-.5)+rand()*.49));
          const t=.895*u**1.27, f=center*(1+.68*rand()), g=(1-u*.74)*(.07+.23*unit()**2);
          if(v===0){
              air(t,.035+.019*unit(),f*2.4,f*.74,g*.62,.12,x,0,.79,.45);
              ring(t,f*.61,g*.29,.009+.008*unit(),.001,x);
            }
          if(v===1)tap(t,f,g*.72,x,.006+.009*unit());
          if(v===2)air(t,.011+unit()*.021,f,f*.52,g,.14,x,0,.65,.26);
        }
        break;
      }
      case 'MeteorShower': {
        // Doppler pitch drop and stereo crossover occur together.
        const passes=[[[0,264,.91],[.31,395,.78]],[[0,186,1.13],[.156,240,.84]],
          [[0,310,.56],[.109,278,.7],[.244,415,.54],[.38,222,.79]]][v];
        for(const [i,[t,f,d]] of passes.entries()) {
          const side=i%2?1:-1;
          air(t,d,f*7,f*.95,.21,.39,side,-2*side,.21,.18);
          air(t+.05,d*.83,2700,530,.17,.41,side,-2*side,.93,.26);
          voice(t,d,f,.097,[.36,.11],.46,side,-2*side,
            u=>1-.38*Math.tanh((u-.47)*8),.002);
        }
        break;
      }
      case 'StarlightPower': {
        if(v===0) {
          const swell=u=>1-.18*Math.exp(-u*26)-.014*u;
          voice(0,.9,233,.238,[.78,.41,.28,.15,.06],.18,-.19,.31,swell,.005);
          voice(.045,.97,349.23,.087,[.46,.21],.24,.42,-.43,swell,.007);
          air(.02,.59,1890,620,.103,.23,-.32,.67,.82,.29);
        } else if(v===1) {
          for(let i=0;i<5;i++)tap(.016+i*.026,510+i*51,.155,-.4+.2*i,.014);
          air(.096,.82,4270,298,.41,.042,-.37,.97,.65,.44);
          tap(.147,203,.45,.1,.064);
          tap(.497,546,.137,.3);
        } else {
          air(0,.83,260,2780,.29,.37,-.73,1.58,.29,.18);
          air(.222,.87,2640,780,.24,.14,.84,-1.61,.71,.24);
          glide(.21,.81,205,82,.23,.12,0,0,.39);
          ring(.324,103,.24,.138,.008);
        }
        break;
      }
      case 'CelestialHarvest': {
        // A plucked bass with a muted pickup, or lines snapping taut.
        if(v===2) {
          air(0,.46,740,1810,.22,.64,-.8,1.21,.71,.85);
          air(.3,.54,1910,354,.26,.17,.46,-.89,.42,.72);
          tap(.359,122,.43,.24,.077);
          tap(.586,181,.19,-.39,.05);
        } else {
          const freq=v===0?92.5:174.61;
          for(const [t,f,d,g,x] of [[.01,freq*1.5,.047,.25,-.37],[.196,freq,.186,.32,.18]]) {
            const weights=v===0?[1,.74,.35,.21,.11,.08]:[.69,.91,.47,.07,.2,.06,.1];
            weights.forEach((a,k)=>ring(t,f*(k+1)*(1+.00038*k*k),g*a,d/(1+.31*k),.002,x));
            tap(t,290,.16,x,.022);
            air(t,.085,2530,445,.2,.07,x,0,.82,.31);
          }
          if(v===1)air(.014,.258,920,2450,.084,.58,-.38,.55,.46,.43);
        }
        break;
      }
      case 'AsteroidBelt': {
        const beats=v===1?[.057,.217,.448,.529,.622,.692]:[.04,.476,.561];
        if(v!==1)for(let k=0;k<26;k++){
          const u=k/25;
          tap(v===0?.041+.615*u*u:.016+.419*u,253+rand()*131,.137+.09*rand(),1.38*u-.69,.014);
        }
        air(.005,.814,380,v===2?1640:184,.35,.38,-.68,1.42,.56,.74);
        beats.forEach((t,k)=>{
          const x=.6*rand(),f=88+58*unit();
          tap(t,f,.39-.032*k,x,.064);
          tap(t+.012,f*3.61,.18-.017*k,x,.024);
        });
        if(v===2)glide(.03,.53,84,193,.18,.72,-.45,.9,.51);
        break;
      }
      default:return false;
    }
    return true;
  }
  root.ResonanceFoley={labels,lengths,render};
})(typeof window==='undefined'?globalThis:window);
