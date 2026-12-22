/* Original stereo gestures. Notes are measured from D4. Render into the
   host's dry buffer so every alternative uses its room and loudness bus. */
(function(root){
  'use strict';
  const labels={
    Meteor:['流光寄愿','月弧回音','星芒掠影'],
    Nebula:['云海初绽','浮光织梦','玫瑰星尘'],
    Market:['星印成交','全息签收','月银入账'],
    Task:['星徽授勋','远征归航','琥珀之誓'],
    Blackhole:['视界坠落','引力深井','逆时回声'],
    Epoch:['星盘回转','跃迁之门','时光涟漪']
  };
  const lengths={Meteor:1.82,Nebula:1.96,Market:1.23,Task:3.11,Blackhole:1.94,Epoch:2.54};
  for(const row of Object.values(labels))Object.freeze(row);
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  // A linearly interpolated cycle serves the banks of bending oscillators.
  const wave=Float32Array.from({length:8193},(_,i)=>Math.sin(i*Math.PI/4096));
  const sin=p=>{
    const q=p+8192,i=q|0,k=i&8191;
    return wave[k]+(wave[k+1]-wave[k])*(q-i);
  };
  function render(id,v,pair,{l,r,n,rate,at,hz,rand,ring,air,glide,tau}){
    const pick=(a,b,c)=>[a,b,c][v];
    // Slowly changing harmonic balance and continuous pitch bends. The
    // upper voices can open late, while the body stays smooth at the joins.
    function bloom(t,d,f,g,start,end,peak,ratio,focus,spectrum,spread=.0024){
      const first=at(t),N=at(d),last=Math.min(n,first+N);
      const [b,c,e,h]=spectrum,step=f*8192/rate,ph=rand()*2700;
      const vibrato=8192*(3.08+.83*rand())/rate;
      let phase=ph;
      for(let i=first,j=0;i<last;i++,j++){
        const u=j/N,a=smooth(Math.min(u/peak,(1-u)/(1-peak)));
        const x=start+(end-start)*smooth(u);
        const tone=1+(ratio-1)*(1-smooth(u/focus));
        phase+=step*tone*(1+spread*sin(vibrato*j+ph));
        const s=sin(phase),q=sin(phase+2048),s2=2*s*q,c2=1-2*s*s;
        const s3=s2*q+c2*s,s4=2*s2*c2,s5=(2*c2*c2-1)*s+q*s4;
        const y=g*a*(s+(b*s2+c*s3)*(.59+.41*a)+(e*s4+h*s5)*a*a);
        l[i]+=y*(1-.65*x);r[i]+=y*(1+.65*x);
      }
    }
    // A shower of very short, unsynchronised overtones, panned along
    // a path. Its spectrum follows the object rather than a fixed scale.
    function glints(t,d,notes,count,g,from,to,decay){
      for(let j=0;j<count;j++){
        const u=(j+.5+.32*rand())/count;
        const f=hz(notes[(j*7+Math.floor(j/3))%notes.length])*(1+.007*rand());
        const x=from+u*(to-from)+.18*rand(),s=t+d*u;
        const k=g*(.14+.86*Math.sin(Math.PI*u))*(.77+.4*rand());
        ring(s,f,k,decay*(.91+.34*rand()),.006,x);
        ring(s+.008,f*2.003,k*.29,.58*decay,.003,-x);
      }
    }
    switch(id){
      case 'Meteor': {
        // The streak sweeps right to left with the animation. Its tail
        // separates into glass harmonics, resolving into a distant answer.
        const root=pick(3,-2,0),scale=pick([24,21,19,14,9,12],[19,16,14,12,7,9],[12,19,26,21,16,19]);
        const path=pick([.02,.119,.197,.272,.355,.55],[.01,.16,.218,.35,.48,.74],[.01,.09,.2,.34,.53,.65]);
        const curve=pick(1.39,1.105,.64);
        bloom(0,.84,hz(root+14),pick(.064,.04,.12),.95,-.87,.31,curve,.97,[.15,.035,0,0]);
        air(0,.76,2380,740,pick(.049,.026,.083),.35,.86,-1.65,.41,.27);
        for(let j=0;j<6;j++){
          const t=path[j],f=hz(root+scale[j]),x=.79-j*.31;
          const g=[.087,.075,.073,.091,.147,.199][j],d=j===5?.249:.118;
          ring(t,f,g,d,pick(.009,.022,.003),x);
          ring(t+.018,f*.995,g*.46,d*.76,.011,x*.63);
          ring(t,f*2.015,g*pick(.26,.11,.49),d*.44,.0014,x);
          ring(t,f*3.93,g*.094,d*.21,.0014,-x);
          if(v===1)ring(t+.047,f*.5,g*.73,d*1.25,.017,-x);
        }
        const target=root+scale[5];
        bloom(.198,1.28,hz(target-12),.132,-.29,.1,.34,1.007,.45,[.21,.19,.05,0]);
        ring(path[5]+.083,hz(target+12),.043,.228,.026,.31);
        glints(.11,.98,scale.map(p=>root+p+12),21,pick(.047,.029,.061),.76,-.77,.068);
        break;
      }
      case 'Nebula': {
        // A small central light unfurls into a shifting string cloud.
        // Two sides expand at different speeds, converging in pitch.
        const root=pick(-5,-3,1);
        const chord=pick([-12,0,7,11,14,19],[-12,-5,0,3,10,17],[-12,0,5,9,14,21]);
        const timbre=pick([.31,.147,.124,.066],[.49,.26,.071,.13],[.12,.28,.071,.046]);
        for(const [j,p] of chord.entries()){
          const f=hz(root+p),a=.028+j*.055,d=1.74-a;
          const k=[.17,.116,.083,.071,.073,.04][j],x=j%2?1:-1;
          const interval=pick(.963,.895,1.068);
          bloom(a,d,f,k,0,x*.84,.38+.026*j,1+(interval-1)*(j===0?.18:1),.44,timbre,.0046);
          bloom(a+.043,d-.026,f*1.005,k*.67,-x*.26,-x*.65,.51,1.016,.65,[.31,.052,.046,.023],.006);
        }
        const light=chord.slice(1).map(p=>root+p+24);
        glints(.11,1.29,light,36,pick(.033,.014,.042),-.8,.78,.111);
        if(v===2)for(let i=0;i<9;i++)ring(.071+.119*i,hz(root+chord[i%6]+12),.064,.172,.022,.67*rand());
        for(const side of [-1,1])air(.06,1.51,174,1590,.082,.48,.13*side,.73*side,.69,.57);
        break;
      }
      case 'Market': {
        // A holographic seal draws a quick arc. Its two sides reunite
        // with an electric, octave-doubled confirmation at the centre.
        if(v===2){
          // A rolling crystal coin, two bounces and a soft stereo reflection.
          for(let i=0;i<9;i++){
            const u=i/9,t=.018+.446*(1-(1-u)**1.56),g=.18-.11*u;
            const x=(i%2?-.74:.74)*(1-u),p=hz(i%2?10:17);
            ring(t,p,g,.071,.001,x);
            ring(t,p*2.763,g*.36,.049,.002,-x);
            ring(t,p*5.39,g*.104,.024,.001,x);
          }
          ring(.47,hz(-2),.23,.155,.004);
          ring(.472,hz(10),.193,.139,.018,.43);
          ring(.493,hz(22),.126,.199,.013,-.46);
          ring(.51,hz(29),.068,.124,.024,.37);
          break;
        }
        const pitches=v===0?[2,11]:[0,5,12];
        const t=v===0?.173:.252,base=hz(pitches.at(-1));
        for(const side of [-1,1]){
          glide(0,t+.03,base*(side===-1?.38:1.48),base,pick(.041,.11,.022),.67,.87*side,-.87*side,.23);
          air(.012,t,830,2420,v===0?.036:.08,.65,side*.58,-.51*side,.51,.23);
        }
        for(const [j,p]of pitches.entries()){
          const done=j===pitches.length-1,f=hz(p),when=.028+(t-.028)*j/(pitches.length-1);
          const g=done?.269:.235,d=done?.19:.066,x=done?.21:-.38;
          ring(when,f,g,d,.009,x);
          ring(when,f*2,g*.38,d*.35,.001,x);
          ring(when,f*3.008,g*.16,d*.16,.001,-x);
          ring(when,f*.5,g*.66,d*.85,.012,-x*.7);
          if(done){
            ring(when+.053,f*.997,g*.29,.174,.014,-.43);
            ring(when+.14,f*2.004,.052,.139,.012,.66);
            ring(when,base/4,.21,.125,.007,0);
            if(v===0){
              // A small ascending scintillation after the seal. No generic
              // arpeggio on the other transactions.
              ring(when+.071,base*1.501,.112,.193,.009,-.53);
              ring(when+.154,base*2.001,.116,.19,.011,.38);
              glints(when+.06,.38,[23,30,35,37],10,.035,-.56,.76,.089);
            }
          }
        }
        break;
      }
      case 'Task': {
        // The medallion rotates into view. A suspended harmony opens
        // out through a moving middle voice at the seal's actual impact.
        const root=pick(-5,-7,-4); // inverse motion under the final cadence
        if(v===2) {
          // The amber version is played on an amplified string instrument.
          for(const [j,p] of [-7,0,2,5,9,14,17,21,26,29].entries()){
            const t=.024+j*.153,x=Math.cos(1.97*j)*.62,g=.235-.011*j;
            for(const [i,k]of [1,2.004,3.017,4.038,5.07].entries())
              ring(t,hz(root+p)*k,g/(1+.97*i),.279/(1+.41*i),.002,x);
            ring(t+.191,hz(root+p),g*.28,.18,.008,-x);
          }
          for(const [j,p] of [-12,0,9,16,21,24].entries()){
            const t=1.548+.041*j;
            bloom(t,2.96-t,hz(root+p),.208-.013*j,-.71,.61,.216,1.014,.24,[.56,.27,.13,.084]);
          }
          ring(1.657,hz(root-24),.48,.312,.01,0);
          glints(1.439,1.16,[24,33,40,45,48].map(p=>root+p),32,.063,-.8,.81,.133);
          break;
        }
        const voices=v===0?[[-5,2,7,12],[-2,5,9,14],[-12,0,7,16,21]]:
          [[-9,3,7,10],[-5,2,7,10],[-12,0,7,15,19]];
        const entries=[0,.581,1.31],ends=[.98,1.73,2.97];
        const brass=v===0?[.36,.25,.15,.08]:[.53,.56,.28,.19];
        for(let k=0;k<3;k++)for(const [j,p] of voices[k].entries()){
          const f=hz(root+p),x=j%2?.59:-.59,g=(k===2?.126:.112)*(j===0?1.36:j>2?.72:1);
          const t=entries[k]+j*.026;
          bloom(t,ends[k]-t,f,g,x,-.22*x,k===2?.232:.39,.981,.22,brass,.002);
          bloom(t+.024,ends[k]-t-.016,f*1.004,g*.57,-x,-x*.68,k===2?.29:.43,1.013,.24,[.33,.12,.21,.14],.003);
        }
        const lead=v===0?[7,12,9,14,16,19]:[3,7,10,14,15,22];
        for(const [j,p]of lead.entries()){
          const f=hz(root+p),t=[.012,.29,.57,.844,1.133,1.689][j];
          ring(t,f,v===0?.263:.153,j<5?.143:.341,.01,.34);
          ring(t,f*2.002,.084,j<5?.079:.201,.004,-.31);
          ring(t,f*3,.037,.113,.006,.13);
          if(v!==1)ring(t+.044,f*2.008,.069,.141,.007,-.59);
          if(v===0)ring(t+.14,f*2.001,.047,.145,.011,.52);
        }
        air(.839,1.17,321,3610,v===0?.083:.139,.709,-.69,1.07,.79,.26);
        glide(1.656,.57,131,hz(root-24),.27,.087,0,0,.25);
        ring(1.689,hz(root-12),.267,.272,.028,0);
        glints(1.56,.96,voices[2].slice(1).map(p=>root+p+24),20,.046,.77,-.74,.086);
        break;
      }
      case 'Blackhole': {
        // Reverse the chord into a gravity well. Pitch and stereo width
        // collapse together until the singularity cuts the light off.
        const horizon=pick(1.072,1.21,.912),base=pick(146.83,103.83,174.61);
        for(const [j,ratio]of [1,1.5,2,2.378,3.004,4].entries()){
          const start=.039*j,d=horizon-start,x=j%2?.88:-.88;
          const f=base*ratio,step=8192*f/rate,first=at(start),N=at(d);
          let phase=rand()*2400,pulse=rand()*1200;
          const orbit=pick(2,4,1),floor=pick(.78,.89,.55);
          for(let i=0;i<N;i++){
            const u=i/N,w=u*u*u;
            const turn=.5+.5*sin(8192*(u+orbit*w)+pulse+2048);
            phase+=step*(1-floor*w+.013*turn);
            const a=smooth(u/.28)*(.35+.65*u)*smooth((1-u)/.073);
            const p=x*(1-u)*sin(14342*u+9127*w+2048);
            const s=(.174-.021*j)*a*(.45+.55*turn)*(sin(phase)+.28*sin(phase*2.013));
            l[first+i]+=s*(1-p);r[first+i]+=s*(1+p);
          }
        }
        for(const x of [-1,1]){
          air(.018,horizon-.021,2480,206,pick(.188,.26,.092),.84,.8*x,-.79*x,.35,.4);
          air(.09,horizon-.095,246,2680,pick(.118,.086,.074),.89,-.82*x,.82*x,.54,.52);
        }
        if(v===1){
          // Opaque metallic fragments spiral past the listener.
          for(let j=0;j<22;j++){
            const t=1.136*(1-(1-j/22)**1.7),x=.86*Math.sin(t*t*23);
            ring(t,158+189*(1+rand()),.114,.059,.002,x);
            ring(t,910+432*rand(),.06,.037,.003,-x);
            air(t,.061,1830,720,.133,.072,x,.1,.63,.63);
          }
        }
        if(v===2)for(let j=0;j<5;j++){
          const p=hz([-8,0,7,12,15][j]);
          bloom(.011,.89,p,.118,.67,-.29,.83,1.03,.74,[.09,.21,.07,.09]);
          ring(horizon+.28+.049*j,p*2,.105,.133,.017,j%2?-.7:.7);
        }
        const t=horizon+.028;
        glide(t,.43,111,32,.374,.078,0,0,.45);
        ring(t,base*.5,.231,.169,.016,0);
        air(t,.212,1660,89,.183,.081,0,0,.76,.51);
        for(const x of [-1,1]){
          ring(t+.056,base*3*(1+x*.005),.065,.169,.058,x*.68);
          ring(t+.122,base*6*(1-x*.004),.022,.112,.036,-x*.65);
          if(v===2)glide(t+.083,.6,base*1.5,base*4,.078,.56,0,x*.89,.13);
        }
        break;
      }
      case 'Epoch': {
        // Twelve marks light up on the rotating astrolabe. A passing
        // undertone becomes an immense suspended gong on the reveal.
        const f=pick(164.814,146.832,130.813),x=pick(.89,-.89,.71);
        if(v===2){
          // The same slow pulse heard at four radii, like a passing time wave.
          for(const [i,k]of [1,1.5,2.52,3,4.49,6,5.04,3].entries()){
            const t=.017+.182*i,p=f*k,x=(1-.103*i)*(i%2?.85:-.85);
            ring(t,p,.246,.221,.026,x);
            ring(t+.088,p*2.004,.093,.107,.008,-x);
            ring(t+.227,p*.998,.083,.275,.047,-x);
          }
          for(const [i,m]of [.5,1,1.5,2.52,3,4.49].entries())
            bloom(.337+i*.063,2.093-i*.061,f*m,.157-i*.012,-.52,.55,.512,1.092,.511,[.191,.12,.076,.027]);
          break;
        }
        const spoke=v===0?[1,1.5,2.25,2]:[1.5,2,2.378,3];
        for(let j=0;j<12;j++){
          const u=j/12,t=.036+1.14*(v===0?u:u*u),p=.84*Math.sin(u*tau+.56);
          const pitch=f*spoke[j%4]*(j%2?4:2);
          ring(t,pitch,v===0?.088:.039,v===0?.117:.071,.006,p);
          ring(t+.021,pitch*1.995,.019,.045,.002,-p);
          air(t,.078,2630,980,.051,.11,p,0,.88,.39);
        }
        for(const side of [-1,1]){
          bloom(.008,1.62,f*(side>0?1:1.5),.156,x*side,-x*side,.54,side>0?pick(.75,.5,1.5):pick(1.333,2,.667),.82,[.37,.21,.078,.045],.001);
          if(v!==1)bloom(.003,1.97,f*.5,.111,side*.07,side*.31,.42,1.002,.82,[.39,.29,.041,.025],.0021);
          air(.18,1.59,182,3010,v===0?.088:.155,.65,-side*.79,side*1.47,.54,.44);
        }
        const chord=v===0?[1,1.5,2.25,3.77]:[1,1.5,2,3.56];
        if(v===0){
          for(const [i,k]of [4.49,6,7.55,8,9,12].entries()){
            const t=1.011+.104*i;
            ring(t,f*k,.072,.269,.045,i%2?.61:-.61);
          }
          glints(1.17,.91,[16,19,26,30,33],23,.049,.93,-.71,.113);
        }else{
          glide(1.176,.631,357,42,.257,.212,0,0,.37);
          for(const side of [-1,1])glide(1.22,1.01,169,1046+side*77,.059,.264,0,side*.71,.13);
        }
        for(const [j,m]of chord.entries()){
          const t=1.135+j*.026,g=.187-.026*j;
          ring(t,f*m,g,.364,.118,.51);
          ring(t+.009,f*m*.994,g*.78,.407,.09,-.57);
          ring(t,f*m*2.003,g*.56,.174,.06,-.06);
        }
        ring(1.36,f*.5,.239,.239,.016,0);
        ring(1.372,f*3,.081,.21,.014,-.2);
        ring(1.399,f*6.04,.039,.172,.01,.46);
        break;
      }
      default:return false;
    }
    return true;
  }
  root.AuroraEvents=Object.freeze({labels:Object.freeze(labels),lengths:Object.freeze(lengths),render});
})(typeof window==='undefined'?globalThis:window);
