/* Three event cards. NovaSound supplies a seeded stereo buffer and the final
   mix. Timing is in seconds, frequency in Hz, pan from -1 (left) to 1 (right). */
(function(root){
  'use strict';
  const names=rows=>{
    for(const row of Object.values(rows))Object.freeze(row);
    return Object.freeze(rows);
  };
  const labels=names({
    StarRain:['星砂入盏','水镜涟漪','银河流萤'],
    MeteorShower:['穿云寄愿','极光回信','星际脉冲'],
    CelestialHarvest:['弦月归航','引力回环','月海拾光']
  });
  const english=names({
    StarRain:['Stardust in Glass','Mirror Ripples','Milky Way Fireflies'],
    MeteorShower:['Wish in Flight','Aurora Echo','Pulsar Trails'],
    CelestialHarvest:['Moonbound','Gravity Loop','Moonlit Tide']
  });
  const lengths=Object.freeze({StarRain:1.76,MeteorShower:2.06,CelestialHarvest:1.96});
  // Reuse the short, long and damped spaces already present in AuroraHall.
  const rooms=Object.freeze({StarRain:'Meteor',MeteorShower:'Nebula',CelestialHarvest:'Lunar'});
  const {sin,cos,sqrt,min}=Math;
  const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);

  function rain(v,{hz,rand,ring,air,glide}){
    const unit=()=>.5+.5*rand();
    if(v===0){
      // Keep the timing and pitches of the first fall. Only the glass
      // continues resonating after the initial handful of grains.
      const start=.013,side=-1,rim=hz(7),x=-.15,count=32;
      air(start,.54,3890,840,.006,.36,-.52,.45,.81,.45);
      for(let i=0;i<count;i++){
        const u=(i+.84*unit())/count,t=start+.47*(.39*u+.61*u*u);
        const p=side*(.71-.57*u)+rand()*(.28+.16*u);
        const key=[31,26,24,21,19,14,12,7][Math.round(5*u+unit()*2)];
        const f=hz(key)*(1+.011*rand()),d=.02+.059*unit();
        const g=(.029+.06*unit()**2)*(.67+.33*sin(u*Math.PI));
        ring(t,f,g,d,.0027,p);
        ring(t+.002,f*2.36,g*.16,d*.25,.0014,p);
        if(i%3===0)ring(t+.032,f*.501,g*.52,d*.76,.005,p*.64);
      }
      const t=start+.329;
      ring(t,rim,.174,.265,.009,x);
      ring(t+.005,rim*2.018,.056,.148,.004,x);
      ring(t+.018,rim*2.763,.031,.071,.004,-x);
      ring(t+.014,rim*.5,.142,.264,.036,-x);
      ring(t+.019,rim*3.002,.014,.14,.027,-x);
    }else if(v===1){
      // Air bubbles pitch up briefly, then leave widening, still ripples.
      for(const [t,key,x,g] of [[.018,17,-.48,.13],[.159,10,.28,.16],[.222,22,.61,.072],
          [.404,5,-.21,.21],[.538,12,.39,.095],[.626,17,-.58,.11],[.848,0,.13,.23],[1.009,12,.49,.088]]){
        const f=hz(key);
        glide(t,.051,f*.74,f*1.276,g,.32,x,-.11*x,.38);
        ring(t+.025,f,g*.71,.118,.012,x);
        ring(t+.068,2.008*f,g*.25,.134,.036,-x);
        air(t,.067,2300,590,.05,.16,x,0,.53,.1);
        for(let k=0;k<4;k++){
          const y=rand()*.88;
          ring(t+.11*unit(),f*(2+unit()*1.72),g*.124,.019,.003,y);
        }
      }
      for(const side of [-1,1]){
        ring(.122,hz(-7)+side*.55,.099,.418,.137,.55*side);
        ring(.76,hz(-12)+side*.46,.143,.241,.098,-.45*side);
      }
    }else{
      // Small groups of light flicker into focus from opposite edges. The
      // brighter ranks open late and stop early, like wings closing.
      for(const [j,key] of [24,28,21,14,19,12,9,14,7].entries()){
        const t=.006+.103*j+.027*rand()*(j?1:0),x=.77*sin(2.4*j-.8),f=hz(key);
        const g=.091+.007*j;
        glide(t,.265,f*.976,f,g,.8,x,-.51*x,.13);
        ring(t+.208,f,g*.74,.126,.011,x*.47);
        for(let k=0;k<6;k++){
          const delay=.033*k+.008*unit();
          ring(t+delay,f*(k%2?2:1.5)*(1+.009*rand()),.035,.027,.007,x*(1-k*.34));
        }
      }
      air(.019,1.183,730,2780,.039,.53,-.55,1.1,.58,.17);
      ring(.11,hz(-3),.096,.34,.106,.31);
      ring(.68,hz(-5),.158,.269,.082,-.28);
    }
  }

  function shower(v,{hz,ring}){
    // Each trail uses stationary, damped partials. The movement comes from
    // staggered attacks and stereo reflections, without a pitch or noise sweep.
    function trail(t,key,x,g,d,a){
      const f=hz(key);
      ring(t,f,g,d,a,x);
      ring(t+.009,f*2.001,g*.14,d*.51,a*.79,.75*x);
      ring(t+.024,f*1.0018,g*.32,d*1.08,a*1.75,-.52*x);
      ring(t+.04,f*.5,g*.42,d*1.24,a*2.1,x*.18);
    }
    if(v===0){
      // A fine thread of light drifts toward a darker, sustained wish.
      for(const [t,key,x,g] of [[.019,14,-.79,.112],[.157,21,-.43,.069],
          [.287,9,-.08,.129],[.411,16,.38,.072],[.515,14,.72,.082]]){
        trail(t,key,x,g,.186,.019);
      }
      trail(.627,2,.12,.173,.347,.036);
      ring(.718,hz(9),.069,.292,.089,-.28);
      ring(.748,hz(14),.036,.277,.062,.29);
    }else if(v===1){
      // A soft, distant call answered an octave lower.
      for(const [t,key,x,g] of [[.006,7,.6,.137],[.131,19,.31,.058],
          [.342,12,.07,.097],[.524,0,-.21,.148],[.713,7,-.58,.079]]){
        trail(t,key,x,g,.337,.114);
      }
      ring(.785,hz(-12),.173,.364,.139,.03);
      ring(.838,hz(2),.070,.217,.088,.17);
    }else{
      // A sequence of small low pulses, with no soaring oscillator.
      for(let j=0;j<10;j++){
        const u=j/9,t=.016+.833*(1-(1-u)**1.42),p=.69*cos(2.1*j);
        const f=hz([10,5,3,-2][j%4]);
        ring(t,f,.101+.026*u,.063,.009,p);
        ring(t+.018,f*1.5,.036,.098,.017,-p*.64);
        ring(t+.029,f*.5,.072,.119,.021,p*.21);
      }
      trail(.882,-2,0,.177,.256,.025);
      ring(.935,hz(5),.067,.248,.044,-.17);
      ring(1.003,hz(10),.04,.177,.037,.17);
    }
  }

  function harvest(v,{l,r,at,rate,hz,tau,ring,air,glide}){
    // A tightening ellipse. Pan narrows around the player while the near
    // pass opens the upper partials. At capture the pitch settles exactly.
    function orbit(t,d,key,g,turns,side,bend){
      const start=at(t),N=at(d),step=hz(key)*tau/rate;
      let phase=0;
      for(let i=0;i<N;i++){
        const u=i/N,angle=tau*turns*(.52*u+.48*u*u);
        const radius=1-smooth((u-.34)/.61),x=side*radius*.93*cos(angle);
        const near=.5+.5*sin(angle),focus=smooth(u/.17)*smooth((1-u)/.3);
        phase+=step*(1+radius*(bend+.037*sin(angle)));
        const shine=near*radius+.08;
        const tone=sin(phase+.38*shine*sin(phase*3))+.42*shine*sin(phase*2.008);
        const sample=g*focus*tone*(1-radius*.52*(1-near));
        l[start+i]+=sample*(1-.75*x);r[start+i]+=sample*(1+.75*x);
      }
    }
    if(v===0){
      // Harp strings around the crescent, with the touch point moving
      // towards the bridge. The last stroke is left to resonate.
      orbit(.018,1.08,-5,.134,1.64,1,-.041);
      for(const [j,[t,key,x]] of [[.012,19,.69],[.182,14,.23],[.325,7,-.51],
          [.448,2,-.67],[.552,-5,-.28],[.657,7,.36],[.794,-12,.04]].entries()){
        const f=hz(key),gain=j===6 ? .28 : .127+.012*j;
        const decay=j===6 ? .337 : .141;
        for(let k=1;k<=7;k++){
          const g=gain*sin(Math.PI*k*(.31-.018*j))/(k**1.21);
          ring(t,f*k*(1+.000074*k*k),g,decay/sqrt(k),.0038/sqrt(k),x);
        }
        air(t,.06,1810,340,.038,.11,x,0,.83,.21);
      }
      ring(.817,hz(0),.189,.293,.018,-.07);
      ring(.856,hz(12),.098,.274,.054,.14);
      ring(.966,hz(19),.049,.192,.044,-.26);
    }else if(v===1){
      orbit(0,.993,-9,.206,2.33,-1,.171);
      orbit(.093,.906,3,.132,1.72,1,-.153);
      for(let k=0;k<10;k++){
        const u=k/10,t=.035+.819*(1-(1-u)**1.49),x=(1-u)*.86*cos(1.42*k);
        const f=hz(k%2?15:10);
        ring(t,f,.056,.05,.008,x);
        ring(t+.033,f*1.997,.021,.034,.006,-x);
        air(t,.125,1440,460,.051,.29,x,-.5*x,.52,.09);
      }
      glide(.758,.214,161,83,.177,.36,.27,-.28,.24);
      ring(.858,hz(-21),.231,.265,.018);
      ring(.863,hz(-9),.138,.23,.031);
      ring(.888,hz(10),.119,.263,.012,-.17);
      ring(.939,hz(15),.076,.256,.056,.21);
    }else{
      orbit(.003,1.245,5,.133,1.04,-1,-.017);
      orbit(.089,1.087,-7,.152,1.03,1,.018);
      for(const side of [-1,1]){
        const t=side<0?0:.263;
        air(t,.883,382,1480,.139,.58,side*.79,-side*.88,.82,.39);
        air(t+.35,.642,2960,342,.082,.19,-side*.57,side*.58,.66,.33);
        for(let j=0;j<4;j++){
          const f=hz([17,12,10,5][j]);
          ring(t+.046+.119*j,f+side*.91,.07,.186,.041,side*(.75-.13*j));
        }
      }
      ring(.758,hz(-19),.169,.381,.102);
      ring(.906,hz(-7),.133,.35,.067,-.19);
      ring(.987,hz(12),.092,.237,.033,.19);
      ring(1.144,hz(17),.073,.204,.034,-.29);
    }
  }
  function render(id,v,pair,tools){
    if(id==='StarRain')rain(v,tools);
    else if(id==='MeteorShower')shower(v,tools);
    else if(id==='CelestialHarvest')harvest(v,tools);
    else return false;
    return true;
  }
  root.StardustAudio=Object.freeze({labels,english,lengths,rooms,render});
})(typeof window==='undefined'?globalThis:window);
