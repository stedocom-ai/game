/* Original stereo chamber instruments and fabrication sounds. One seeded
   performance per scene, including the short gestures after the reveal. */
(function(root){
  'use strict';
  const labels={
    Matter:['粒子熔炉','磁轨阵列','折光重构'],
    Task:['远航勋章','苍穹合唱','金色终章']
  };
  const lengths={Matter:3.62,Task:3.11};
  Object.values(labels).forEach(Object.freeze);
  const size=2048,mask=2047,tau=2*Math.PI;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function wave(coeff){
    const data=new Float32Array(size+1);
    for(let j=0;j<coeff.length;j++){
      const w=(j+1)*tau/size;
      for(let i=0;i<size;i++)data[i]+=coeff[j]*Math.sin(i*w+j*(j+1)*.731);
    }
    data[size]=data[0];return data;
  }
  const core=wave([1,.29,.095,.11,.07]);
  const plasma=wave([.87,.11,.251,.54,.024,.22,.11,.016,.13,.056]);
  const haze=wave([.97,.097,.043,.013]);
  const strings=wave([.74,.28,.14,.23,.21,.145,.101,.156,.12,.068,.093,.081,.03,.078,.052]);
  const vowel=wave([.66,.8,.234,.021,.056,.136,.065,.053,.021,.038]);
  const vowelsLow=wave([.51,.59,.131,.14,.08,.061,.093,.12,.07,.048,.023,.033,.016]);
  const pulse=wave([.93,.06,.42,.01,.161,.124,.12,.063,.047,.061,.01,.02]);
  function render(id,v,pair,{l,r,n,rate,at,hz,rand,ring,air,glide}){
    const pitch=p=>hz(p-62);
    // A continuous pitch path, performed by a pair of ranks. Every 1.5 ms
    // interpolate timbre, position and bow pressure from the same envelope.
    function line(t,d,p,g,x,dx,tone,attack,fall,bend=0,cents=0,vib=.003,repeat=0){
      const a=at(t),frames=Math.min(n-a,at(d)),w=pitch(p+cents*.01)*size/rate;
      const vibrato=tau*(5.18+.58*rand()),offset=rand()*tau;
      let phase=size*(.5+.5*rand()),left=0,right=0,mix=0;
      for(let i=0;i<frames;){
        const count=Math.min(36,frames-i),end=i+count,u=end/rate;
        const weight=smooth(u/attack)*smooth((d-u)/fall);
        const lfo=Math.sin(vibrato*u+offset),gate=repeat?Math.sin(tau*repeat*u+offset):0;
        const pos=x+dx*smooth(u/d);
        const value=g*weight*(1+.045*lfo)*(repeat?.68+.32*gate:1);
        const dl=(value*(1-pos*.7)-left)/count,dr=(value*(1+pos*.7)-right)/count;
        const dm=((.2+.8*weight)*(repeat?.67+.33*gate:1)-mix)/count;
        const step=w*(1+vib*lfo+bend*(1-smooth(u/(attack+.084)))+.0012*gate);
        for(;i<end;i++){
          const base=phase|0,k=base&mask,z=phase-base;
          const s=haze[k]+(haze[k+1]-haze[k])*z;
          const color=tone[k]+(tone[k+1]-tone[k])*z;
          const y=s+(color-s)*mix;
          l[a+i]+=left*y;r[a+i]+=right*y;
          phase+=step;left+=dl;right+=dr;mix+=dm;
        }
      }
    }
    // Body and edge vibrations of a hinged metal panel. The second
    // contact is a softer, slightly delayed lock on the far side.
    function latch(t,p,g,x,width=.055){
      const f=pitch(p)*(1+.013*rand());
      for(const [m,a,b]of [[1,.64,.87],[1.54,.35,1],[2.88,.16,.81],[4.63,.14,.73],[7.04,.112,.4]])
        ring(t,f*m,g*a,width*b,.0013,x);
      air(t,.036,2870,390,g*.35,.072,x,-.07*x,.81,.37);
      ring(t+.022,f*1.83,g*.244,.026,.001,-x*.6);
      ring(t+.025,f*3.83,g*.082,.022,.0009,-x*.4);
    }
    function membrane(t,p,g,d,x=0){
      const f=pitch(p);
      glide(t,.11,f*1.75,f,g*.65,.088,x,0,.162);
      ring(t+.01,f,g*.68,d,.004,x);
      ring(t,f*1.584,g*.26,d*.61,.0014,x);
      ring(t,f*2.146,g*.154,d*.52,.001,x);
      air(t,.073,1170,198,g*.167,.119,x,0,.68,.34);
    }
    if(id==='Matter'){
      if(v===0){
        // Two intakes feed the same laser sintering bed. The carriers
        // coalesce as the spatial spread and speed of the feed change.
        for(const x of [-1,1]){
          line(.009,2.017,45,.106,.73*x,-.7*x,plasma,1.301,.294,x*.083,3*x,.003,3.7);
          line(.056,1.881,x<0?57:64,.094,.66*x,-.61*x,core,.32,.412,-x*.069,-5*x,.002,2.09);
          air(.092,1.704,839,250,.12,.71,.76*x,-.66*x,.29,.34);
          for(let i=0;i<18;i++){
            const u=(i+(x>0?.5:0))/18,k=.021+1.66*(1-Math.pow(1-u,1.36));
            const pan=x*(.88-u*.82),p=69+[0,4,7,14][(i+(x>0?2:0))%4];
            const g=(i%3===0?.121:.079)*(1-.43*u);
            const f=pitch(p);
            const d=.069-.026*u;
            glide(k,d,f*(1+x*.028),f,g*.7,.47,pan,-pan*.35,.39);
            ring(k+.018,f*2.006,g*.59,.027,.002,pan);
            ring(k+.027,f*3.947,g*.28,.018,.001,pan);
            ring(k+.005,f/4,g,.025,.001,pan);
            air(k,.021,1860,3540,g*.93,.17,pan,0,.68);
            if(i%2===0)latch(k+.008,p-8,.101*(1-.36*u),pan,.049);
          }
        }
        for(const [j,t] of [.048,.41,.746,1.021,1.284,1.479].entries()){
          const x=(j%2?-.67:.67)*(1-.13*j);
          latch(t,45+(j%2?12:7),.28,x,.064);
          ring(t+.011,pitch(j%2?45:33),.229,.17,.011,x);
        }
        // The press is short and weighty. A sustained resonating block
        // emerges from it. Four released cubes leave tiny stereo shadows.
        latch(1.741,57,.274,-.13,.082);
        membrane(1.787,37,.491,.32);
        air(1.803,.29,2508,236,.147,.061,.31,-.67,.67,.46);
        for(const [j,p] of [38,50,57,61,64].entries()){
          const x=(j%2?.51:-.54)*(j===0?.18:1);
          line(1.542+.044*j,1.743-.044*j,p,.149-.016*j,x,-.71*x,j<2?core:haze,.276-.025*j,1.07,-.012+.004*j,0,.0013);
        }
        for(const [i,t]of [1.908,2.079,2.306,2.579].entries()){
          const x=.21+.19*i,p=[69,64,62,57][i];
          latch(t,p-.04,.216-.022*i,x,.092);
          ring(t+.016,pitch(p+12),.143-.018*i,.176,.011,x);
          ring(t+.098,pitch(p),.051,.167,.028,-x*.43);
        }
      }else if(v===1){
        // A staggered assembly line. A rail energises, then each pass of
        // the carriage moves a shorter distance. Interlocking engine rhythm.
        for(const [i,t]of [.012,.442,.887,1.255,1.559].entries()){
          const x=i%2?-.76:.76,d=[.43,.41,.34,.262,.19][i],f=[110,146.8,164.8,196,220][i];
          latch(t,[45,50,52,55,57][i],.37,x,.081);
          membrane(t+.013,33+(i%2)*5,.3,.126,x*.31);
          air(t+.033,d,297,2014,.115,.65,x,-x*1.62,.54,.48);
          glide(t+.022,d,f*.53,f,.147,.43,x,-1.61*x,.74);
          glide(t+.024,d,f*1.79,f*3,.044,.73,-x,x*1.32,.155);
          for(let j=0;j<9;j++){
            const u=j/9,k=t+u*d;
            const pan=x*(1-2*u);
            ring(k,f*(j%2?4.98:7.53),.062,.02,.0013,pan);
            air(k,.017,2660,790,.065,.12,pan,0,.66,.16);
          }
          latch(t+d*.81,69+i,.142,-x,.026);
        }
        line(.01,1.909,33,.225,0,0,pulse,.26,.318,0,0,.001,4.59);
        for(const x of [-1,1])line(.697,1.174,57,.156,x*.89,-.79*x,plasma,1.01,.108,x*.16,x*3);
        membrane(1.77,33,.696,.299);
        for(const x of [-1,1]){
          latch(1.79+x*.011,52,.26,.32*x,.218);
          line(1.799,1.248,45,.102,.24*x,.68*x,core,.075,.847,.069*x,x*8,.002,7);
          air(1.798,.64,1573,211,.136,.054,.16*x,.53*x,.51,.74);
        }
        for(const [i,t]of [1.823,2.046,2.295,2.532,2.749].entries()){
          const f=pitch([76,73,69,64,57][i]);
          const x=.83*Math.sin(1.38*i+.88);
          ring(t,f,.128-i*.018,.167,.004,x);
          ring(t+.024,f*1.003,.071,.14,.006,-x);
          air(t,.072,3419,981,.047,.107,x,0,.61);
        }
      }else{
        // Powder in suspension. Reversed grains converge on a common
        // bright centre and fan out again as flexible, luminous material.
        const pitches=[54,61,66,68,73,78,82];
        for(let j=0;j<56;j++){
          const u=j/56,d=.094+.171*(1-u);
          const x=rand()*.88, t=.04+1.72*u-d*.15;
          const p=pitches[(j*5+(j>>2))%7]+(j%4?0:12);
          line(t,d,p,.079+.046*rand(),x,-x*.65,plasma,d*.81,d*.19,.124*x,rand()*7,.005);
          ring(t+.75*d,pitch(p),.049,.12,.004,x*.65);
        }
        for(let j=0;j<4;j++){
          const x=j%2?-.73:.73;
          line(.011+.081*j,2.08-.086*j,[42,54,61,66][j],.197-j*.021,x,-x,haze,.757,.425,.107*x,0,.005,1.383);
        }
        for(const side of [-1,1]){
          glide(.063,1.817,side===1?98:367,184.997,.086,.642,side*.71,-side*.64,.27);
          glide(1.79,.833,740,side===1?1480:370,.051,.096,0,.69*side,.14);
        }
        ring(1.79,92.499,.243,.301,.013);
        latch(1.803,61,.282,0,.208);
        for(const [j,p]of [42,49,58,65,68].entries()){
          const x=(j%2?-.44:.44),f=pitch(p);
          line(1.491+j*.045,1.88-j*.047,p,.149-j*.013,x,-x*.56,vowel,.458,.965,.031*x,3*x,.004);
          ring(1.797+.011*j,f*3.002,.081,.294,.017,-x);
        }
        for(let j=0;j<22;j++){
          const u=j/22,t=1.812+.621*u+.456*u*u,x=.88*rand();
          const f=pitch([73,78,80,82,85,92,97][j%7]);
          ring(t,f,.104*(1-u),.134,.017,x);
          ring(t+.049,f*1.006,.046*(1-u),.163,.024,-x);
        }
      }
      return true;
    }
    if(id!=='Task')return false;
    if(v===0){
      // Badge reveal. Short bow strokes and low skin accents hand off to
      // sustained strings. The same top note changes colour on the seal.
      for(const [i,t]of [.003,.297,.461,.881,1.101,1.303].entries()){
        const pitches=[[38,50,57,62],[38,50,57,62],[43,50,59,66],[45,52,57,64],[45,52,61,64],[45,52,61,69]][i];
        const d=[.251,.134,.389,.18,.165,.31][i],g=i===1||i===4?.79:1;
        for(const [j,p]of pitches.entries()){
          const x=j%2?.51:-.49;
          line(t+.009*j,d,p,g*(.179-.016*j),x,-.19*x,j===0?core:strings,.037,d*.59,-.022,rand()*8,.0053);
          if(j>1)line(t+.012*j,d,p,g*.082,-x,0,strings,.059,d*.63,.018,-12,.006);
        }
        membrane(t,[38,50,43,45,57,45][i],g*.427,.134,i%2?.18:-.19);
        air(t,.103,2980,863,.084*g,.17,.52*rand(),0,.81,.46);
        air(t+.022,d,1468,3178,.049*g,.177,.66*rand(),0,.74,.63);
      }
      for(let i=0;i<11;i++){
        const u=i/11,t=1.073+.566*u;
        membrane(t,54+2*(i%2),.079+u*.106,.039,i%2?-.41:.41);
      }
      membrane(1.639,38,.541,.361);
      air(1.641,.714,4374,1120,.097,.059,0,0,.83,.49);
      for(const x of [-.64,.64]){
        air(1.531,1.131,4130,2510,.059,.135,x,0,.72,.21);
        air(1.615,.471,4500,3340,.044,.075,-x,0,.48,.19);
      }
      for(const [j,p]of [38,50,57,66,69,74].entries()){
        const x=(j%2?.48:-.41)*(j===0?.13:1);
        const g=[.211,.139,.096,.101,.085,.099][j];
        line(1.584+j*.009,1.311-j*.012,p,g,x,-.43*x,j<2?core:strings,.12,.879,-.014,5,.0057);
        if(j>0)line(1.592+j*.013,1.274-j*.012,p,g*.82,-x,.11*x,strings,.147,.836,.018,-11,.0063);
        if(j>2)line(1.623+j*.014,1.182,p,g*.51,x,.16,strings,.184,.672,-.029,13,.0062);
      }
      for(let j=0;j<11;j++){
        const f=pitch([81,86,90][j%3])*(1+rand()*.018);
        ring(1.631+j*.052,f,.034-.0015*j,.174,.016,.83*rand());
      }
    }else if(v===1){
      // A wordless solo over a travelling lower part. The solo sustains
      // across a cadence while the backing choir changes vowels.
      const lead=[[.003,.54,69],[.419,.404,67],[.711,.507,72],[1.107,.61,74],[1.531,1.399,76]];
      for(const [j,[t,d,p]] of lead.entries()){
        const x=.34*Math.sin(j*1.17-.77);
        line(t,d,p,.209,x,-.66*x,vowel,j===4?.23:.112,d*.41,-.04,0,.0087);
        line(t+.017,d-.018,p-.03,.092,-x,0,haze,.151,d*.39,.026,-2,.005);
        air(t,.246,4210,1752,.057,.192,x,0,.61);
        air(t,d,1200,878,.047,.436,-x,0,.29,.26);
        line(t+.025,d-.035,p-12,.112,-x,0,vowelsLow,.17,d*.49,-.017,-8,.0055);
      }
      for(const [k,time]of [.012,.646,1.398].entries()){
        const voices=[[41,53,60,64],[43,55,59,67],[36,48,55,64,71,79]][k];
        const duration=[.934,1.016,1.591][k];
        for(const [j,p]of voices.entries()){
          const x=(j%2?-.53:.5);
          const g=(k===2?.192:.143)-.014*j;
          line(time+.026*j,duration-.025*j,p,g,x,-.4*x,j===0?core:j<3?vowelsLow:vowel,k===2?.34:.262,duration*.62,-.008,6,.0054);
          line(time+.037*j,duration-.039*j,p,g*.67,-x,.4*x,j<3?vowelsLow:vowel,k===2?.328:.24,duration*.61,.017,-7,.0059);
        }
      }
      membrane(1.636,36,.438,.259);
      for(const x of [-1,1])line(.923,1.923,79,.091,.26*x,.45*x,haze,.968,.866,x*.172,9*x,.006);
      ring(1.658,261.626,.193,.299,.043,.16);
      for(const side of [-1,1])ring(1.68,1046.5*(1+.003*side),.081,.272,.072,.66*side);
    }else{
      // The amber pulse keeps the former C's harmonic destination.
      // Breath-like syncopation replaces the plucked note ladder.
      const hits=[0,.191,.395,.496,.796,1.091,1.195,1.401];
      for(let j=0;j<16;j++){
        const t=.101*j,x=.77*Math.sin(j*1.618);
        air(t,j%4===0?.141:.066,4510,2400,j%4===0?.097:.047,.051,x,0,.81,.74);
        if(j%4===2)membrane(t,63,.174,.069,x);
        if(j%4===0)membrane(t,34,.438,.113,0);
      }
      for(const [i,t]of hits.entries()){
        const x=(i%2?-.42:.45),f=pitch([46,53,48,60,50,50,57,62][i]);
        const strong=[0,2,4,6].includes(i);
        const g=strong?.311:.199;
        const d=strong?.214:.136;
        glide(t,d,f*1.062,f,g,.182,x,-x*.49,.29);
        ring(t,f*2,g*.44,.083,.007,x);
        ring(t+.047,f*3.008,g*.19,.11,.018,-x);
        air(t,.094,1804,377,.084,.083,x,0,.74,.51);
      }
      for(const [j,p]of [50,57,62,65].entries()){
        const x=j%2?-.73:.73;
        line(.109+.131*j,1.591-j*.104,p,.144-j*.013,x,-x,pulse,.53,.439,-.032,.003,.0045,4.95);
      }
      for(const [j,p]of [46,58,67,74,79,82].entries()){
        const x=(j%2?.58:-.57)*(j===0?.18:1);
        line(1.524+.023*j,1.422-.033*j,p,.183-.014*j,-x,x*.43,j===0?core:pulse,.193,.826,.007,3,.0026);
        line(1.547+.023*j,1.387-.036*j,p,.107-.011*j,x,-x*.43,core,.206,.858,-.026,-4,.0035);
      }
      membrane(1.646,34,.44,.245);
      for(let j=0;j<20;j++){
        const t=1.61+.037*j+.027*rand();
        ring(t,pitch([82,86,89,94][j%4]),.056-.002*j,.131,.011,.88*rand());
      }
    }
    return true;
  }
  root.SonataFactory=Object.freeze({labels:Object.freeze(labels),lengths:Object.freeze(lengths),render});
})(typeof window==='undefined'?globalThis:window);
