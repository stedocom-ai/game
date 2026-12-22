/* Original stereo scores for three station reveals. Voices run on the same
   sample clock as the picture, including the first 1.8 s of the assembly. */
(function(root){
  'use strict';
  const labels={
    Wishing:['月光心愿','梦中絮语','织星之弦'],
    Dyson:['日冕交响','红巨星','万丈晨曦'],
    Matter:['棱晶凝聚','镜像重构','量子花园']
  };
  const lengths={Wishing:3.62,Dyson:3.62,Matter:3.62};
  Object.values(labels).forEach(Object.freeze);
  const size=2048,mask=size-1;
  // Slightly asymmetric harmonic spectra. The breath and air partials
  // become more pronounced during the middle of each gesture.
  function table(partials){
    const w=new Float32Array(size+1);
    for(let i=0;i<size;i++){
      const theta=i*2*Math.PI/size;
      for(let j=0;j<partials.length;j++)w[i]+=partials[j]*Math.sin(theta*(j+1)+j*j*.083);
    }
    w[size]=w[0];
    return w;
  }
  const silk=table([1,.18,.09,.024,.052,.019]);
  const alto=table([.75,.56,.85,.31,.09,.06,.11,.085,.04,.018]);
  const brass=table([.72,.67,.42,.36,.29,.19,.24,.16,.067,.05,.04,.03,.026,.018]);
  const halo=table([.78,.39,.08,.41,.032,.12,.03,.074]);
  const film=table([.91,.12,.33,.07,.14,.094,.056,.04,.06,.025]);
  function render(id,v,pair,{l,r,n,rate,at,hz,rand,ring,air,glide,tau}){
    const pitch=midi=>hz(midi-62);
    const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x);
    // Interpolate articulation and panning at 2 ms intervals. Detuning,
    // vibrato and the motion of each object affect phase continuously.
    function voice(t,d,p,g,x,spectrum,attack,release,bend,depth,travel=0,cents=0,pulse=0){
      const start=at(t),count=at(d),N=Math.min(count,n-start),step=size/rate*pitch(p+cents/100);
      const w=tau*(4.47+.9*rand()),alpha=tau*rand(),offset=.65*rand();
      let phase=(1+rand())*.5*size,a=0,b=0,open=0;
      for(let j=0;j<N;){
        const block=Math.min(48,N-j),u=(j+block)/rate;
        const env=smooth(u/attack)*smooth((d-u)/release);
        const vibrato=Math.sin(u*w+alpha),turn=tau*u*pulse+offset;
        const arc=pulse?Math.sin(turn):0;
        const pan=x+travel*(pulse?arc:smooth(u/d));
        const level=g*env*(1+.027*vibrato)*(pulse?.76+.24*Math.cos(turn):1);
        const da=(level*(1-.64*pan)-a)/block,db=(level*(1+.64*pan)-b)/block;
        const wet=(.23+.77*env)*(.94+.06*vibrato);
        const dv=(wet-open)/block;
        const speed=step*(1+depth*vibrato+bend*(1-smooth(u/(attack+.15)))+.0038*arc);
        const end=j+block;
        for(;j<end;j++){
          const k=phase|0,q=k&mask,f=phase-k;
          const s=silk[q]+f*(silk[q+1]-silk[q]);
          const h=spectrum[q]+f*(spectrum[q+1]-spectrum[q]);
          const value=s+(h-s)*open;
          l[j+start]+=value*a;r[j+start]+=value*b;
          a+=da;b+=db;open+=dv;phase+=speed;
        }
      }
    }
    switch(id){
      case 'Wishing': {
        // A music-box pendulum, a choir answering across the sky, or a
        // plucked string constellation. The key turns as the receiver lights.
        const notes=[
          [79,86,82,79,75,74,70,75,79,84,86,87],
          [69,76,78,83,85,81,78,76,85,83,78,76],
          [74,81,84,85,81,76,74,69,74,76,81,88]
        ][v];
        const times=[
          [.012,.236,.405,.554,.764,1.01,1.292,1.508,1.627,1.795,2.18,2.39],
          [.031,.37,.61,.747,.914,1.18,1.4,1.49,1.797,2.075,2.3,2.431],
          [.012,.112,.298,.575,.82,.897,1.19,1.415,1.52,1.616,1.792,2.23]
        ][v];
        const before=[[48,55,62,63],[42,54,57,64],[47,54,61,66]][v];
        const after=[[44,51,60,67,70],[38,50,57,64,66],[43,50,54,59,69]][v];
        const rootGain=v===1?.148:.079;
        for(const [i,p]of before.entries()){
          voice(i*.031,1.91,p,rootGain,i%2?.55:-.5,i<2?silk:alto,.49,.84,-.012,.003);
        }
        for(const [i,p]of after.entries()){
          const x=i%2?.56:-.5;
          voice(1.23+.052*i,2.1-.065*i,p,i<2?.131:rootGain,x,i===0?silk:alto,.54,.99,-.023,.0039);
          if(i>1)voice(1.44+.041*i,1.86-.045*i,p,.056,-x,silk,.48,1.13,-.011,.005,0,5);
        }
        for(const [i,t] of times.entries()){
          const f=pitch(notes[i]),x=.66*Math.sin(1.61*i-.81);
          const strong=i===0||Math.abs(t-1.8)<.05;
          const g=(strong?.388:i>9?.191:.259)*(v===1?.64:1)*(1+rand()*.09);
          const d=(strong?.43:i>9?.163:.241)*(v===2?.67:1);
          const a=v===1?.034:v===2?.002:.005;
          ring(t,f,g,d,a,x);
          ring(t+.0021,f*1.0029,g*.39,d*.88,a,-x);
          ring(t,f*(v===2?2.003:2.019),g*(v===2?.58:.17),d*.45,a*.55,x);
          ring(t,f*(v===2?3.012:3.968),g*.146,d*.39,a*.83,x);
          if(v===0){
            ring(t,f*5.274,g*.171,.061,.002,x);
            ring(t,f*2.984,g*.202,.086,.003,x);
            ring(t+.117,f*1.0021,g*.218,.277,.035,-x);
          }
          if(v===2)ring(t,f*4.027,g*.248,.047,.001,x);
          if(i<10)ring(t+.289,f*(v===1?1.002:1.998),g*.092,.195,.043,-x);
        }
        // A high, distant answer that blooms just as the lever falls.
        voice(1.087,1.99,notes[9]-12,.087,.25,alto,.72,1.21,-.047,.007,-.5);
        for(let j=0;j<19;j++){
          const p=after[j%5]+36+(j%2?12:0);
          ring(1.678+.059*j+.025*rand(),pitch(p),.028+.013*rand(),.17,.012,rand()*.93);
        }
        air(.127,2.58,1450,3870,.035,.65,.73,-1.33,.55);
        break;
      }
      case 'Dyson': {
        // Three solar bands with independent orbital speeds encircle a
        // sustained bass. A suspended fifth opens into a wide brass chorale.
        const low=[34,28,41][v];
        const transit=[[0,12,19,27,29],[0,12,19,22,27],[0,12,17,24,29]][v];
        const dawn=[[5,12,17,21,24,31],[0,7,12,15,22,26],[0,7,16,19,26,33]][v];
        const art=[brass,film,halo][v];
        for(let j=0;j<3;j++){
          const p=low+[24,31,36][j],x=(j%2?-.78:.78);
          voice(.17*j,2.76-.099*j,p,.129,0,film,.28,.99,-.039,.002,x,0,[1.42,2.18,3.11][j]*(v===1?.72:1));
          const s=1-j,t=.12+.522*j;
          air(t,.812,191,1587,.158,.69,x,-1.69*x,.67,.34);
          glide(t,.79,pitch(p-7),pitch(p),.066,.62,x,-1.72*x,.39);
          ring(t+.489,pitch(low+24),.081,.224,.034,s*.67);
        }
        // The core's surface heats up. A key change at 1.8 s reveals its scale.
        for(const [i,p] of transit.entries()){
          const x=(i%2?.66:-.66)*(i===0?.15:1);
          voice(.07*i,1.945-.057*i,p+low,i===0?.264:.122,x,i<2?silk:art,.358+.11*i,.732,-.014,.0021);
        }
        for(const [i,p]of dawn.entries()){
          const x=(i%2?.52:-.52)*(i===0?.2:1),end=3.42-.09*i;
          const t=1.365+i*.046;
          voice(t,end-t,p+low,i===0?.263:.135,x,i===0?halo:art,.39-.02*i,.94,-.019,.0017,0,-3);
          if(i>0)voice(t+.016,end-t-.046,p+low,.083,-x,art,.41-.02*i,1.11,-.028,.002,0,5);
        }
        for(let i=0;i<14;i++){
          const t=1.86*(1-Math.pow(1-i/14,1.53)),side=(i%2?1:-1);
          const p=low+[36,43,48,50][i%4];
          ring(t+.009,pitch(p),.098,.178,.015,.77*side);
          ring(t+.037,pitch(p)*1.996,.066,.087,.026,-side*.73);
        }
        const f=pitch(low+dawn[0]);
        glide(1.725,.57,1.88*f,.965*f,.201,.19,0,0,.31);
        ring(1.774,f*2,.152,.318,.062);
        air(1.618,1.434,4285,863,.096,.132,-.35,.96,.64,.35);
        ring(1.785,f,.269,.292,.014);
        for(let i=2;i<6;i++){
          const p=pitch(low+dawn[i]);
          ring(1.8+.055*i,p*3.003,.053,.325,.05,.71*rand());
          ring(1.84+.055*i,p*4.006,.044,.305,.08,.71*rand());
        }
        break;
      }
      case 'Matter': {
        // A separate pitch lattice for each intake. Grains accelerate from
        // the edges, converge at the press, then unfold in both directions.
        const p=[49,53,50][v];
        const cells=[[0,7,14,15,22,26],[0,5,10,14,17,24],[0,4,11,18,21,28]][v];
        const steps=[19,13,24][v];
        for(const side of [-1,1]){
          for(let j=0;j<steps;j++){
            const u=(j+(side>0?.48:0))/steps;
            const t=.019+1.755*(1-Math.pow(1-u,1.39));
            const i=(j*(v===2?5:1)+(side<0?0:3))%6;
            const x=side*(.87-.78*u);
            const f=pitch(p+cells[i]+(side<0||u>.68?12:0));
            const g=(j%3===0?.30:.151)*(.91-.44*u);
            // Scattered samples focus into articulated, linked harmonics.
            if(v===1||j%4===1)glide(t,.143,f*(side>0?1.091:.898),f,g*.91,.74,x,-x*.34,.13);
            const when=t+(v===1?.103:.01);
            ring(when,f,g,.102,v===1?.027:.004,x);
            ring(when,f*2.012,g*.36,.049,.003,x);
            ring(when,f*4.28,g*.122,.034,.002,-x);
            if(j%2===0)ring(when+.133,f*.5,g*.32,.155,.023,-x*.91);
          }
          voice(.012,1.927,p-12,.151,side*.67,film,.342,.49,.06*side,.001,-side*.59,side*4);
          voice(.18,1.7,p+19,.087,side*.79,halo,.914,.368,-.093*side,.003,-side*.71,side*2);
        }
        const core=[[0,7,15,22,26],[0,5,10,14,24],[0,7,11,16,21]][v];
        for(const [i,h] of core.entries()){
          const x=i%2?.57:-.57;
          if(i<2)voice(1.59+.032*i,1.63-.011*i,p+h-12,i===0?.178:.119,-x,film,.32,.97,.025*x,.003,x*1.62);
          const f=pitch(p+h+12);
          ring(1.79+i*.022,f,.148,.217,.008,x);
          ring(1.796+i*.022,f*1.998,.065,.19,.01,-x);
          ring(1.809+i*.022,f*3.991,.038,.101,.016,-x);
        }
        for(const x of [-1,1]){
          air(1.38,.591,544,4650,.102,.71,x,-x,.59,.23);
          air(1.786,1.152,2520,144,.137,.044,0,x*.85,.56,.28);
          for(let k=0;k<17;k++){
            const h=core[(k*(x>0?2:3)+1)%5];
            const t=1.81+.029*k+.0027*k*k+(x>0?.018:0);
            const f=pitch(p+h+(k%3===0?24:12));
            ring(t,f,.118-.0057*k,.146,.01,x*k*.059);
            ring(t+.008,f*2.001,.048-.0022*k,.091,.024,-x*k*.059);
            if(k%3===0)glide(t,.061,f*(1+.133*x),f,.057,.61,x*k*.056,.03,.016);
          }
        }
        break;
      }
      default:return false;
    }
    return true;
  }
  root.AuroraHarmonics=Object.freeze({labels:Object.freeze(labels),lengths:Object.freeze(lengths),render});
})(typeof window==='undefined'?globalThis:window);
