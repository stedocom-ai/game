/* Preserved ascension and victory scores. */
(function(root){
  'use strict';
  const labels={Wish12:['无词合唱','低声祈愿','穹顶颂唱'],Winner:['远航号角','弦乐凯旋','加冕礼鼓']};
  const lengths={Wish12:3.45,Winner:3.75};
  for(const row of Object.values(labels))Object.freeze(row);
  Object.freeze(labels);Object.freeze(lengths);

  function render(id,v,pair,tools){
    const {l,r,n,rate,at,hz,rand,ring,air,glide,tau}=tools;
    const pick=(a,b,c)=>[a,b,c][v];
    const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    // Breath-driven oscillator. The upper harmonics open as the player leans
    // into a note. Slightly different pitch drift for every voice of a section.
    function phrase(t,d,f,g,x,spectrum,rise,fall,bend=0,vib=.004){
      const [h2,h3,h4,h5,h6]=spectrum;
      const start=at(t),N=at(d),end=Math.min(n,start+N),base=tau*f/rate;
      const speed=tau*(5.06+.71*rand())/rate,offset=rand()*tau;
      let phase=rand()*tau;
      for(let i=start,j=0;i<end;i++,j++){
        const u=j/N,amount=smooth(u/rise)*smooth((1-u)/fall);
        const wave=Math.sin(speed*j+offset);
        phase+=base*(1+bend*(1-smooth(u/.32))+vib*wave*amount);
        // T2–T6 via Chebyshev recurrence. No discontinuities at note boundaries.
        const c=Math.cos(phase),c2=2*c*c-1,c3=2*c*c2-c,c4=2*c*c3-c2;
        const c5=2*c*c4-c3,c6=2*c*c5-c4;
        const tone=c+(.38+.62*amount)*(h2*c2+h3*c3+amount*(h4*c4+h5*c5+h6*c6));
        const s=g*amount*(.968+.032*wave)*tone;
        l[i]+=s*(1-.6*x);r[i]+=s*(1+.6*x);
      }
    }
    // Struck membranes, damped panels and wooden resonators. No tuned bells.
    function knock(t,f,g,x,d,kind){
      const ratios=[[1,1.59,2.14,2.30],[1,2.72,4.1,5.48],[1,1.41,2.46,3.87]][kind];
      ratios.forEach((k,i)=>ring(t,f*k,g*[.79,.41,.22,.12][i],
        d*[1,.63,.34,.26][i],.0017,x));
      air(t,.041+kind*.015,[1080,2270,1740][kind],330,g*.39,.094,x,0,.83,.44);
      if(kind===0)glide(t,.19,f*1.52,f*.68,g*.51,.065,x,0,.19);
    }

    switch(id){
      case 'Wish12': {
        const pitches=pick([-12,-5,4],[-19,-12,-3],[-7,0,9]);
        const vowel=pick([.57,.38,.15,.19,.04],[.74,.68,.37,.12,.04],[.61,.19,.07,.03,.015]);
        pitches.forEach((p,i)=>{
          for(const x of [-.61,.61]){
            const t=.119*i+.052*(1+x);
            phrase(t,3.28-t,hz(p)*(1+.007*x),.131,x,vowel,(1.88-t)/(3.28-t),.448,i===2?-.079:0,.006);
          }
        });
        air(.035,3.21,687,1860,.082,.57,-.66,1.32,.78,.19);
        break;
      }
      case 'Winner': {
        const score=pick([[-12,-5,0],[-10,-3,2],[-8,-1,7]],
          [[-15,-8,4],[-10,-3,5],[-12,-5,4]],[[-17,-10,-1],[-17,-8,2],[-12,-5,0]]);
        const timbre=pick([.75,.43,.28,.15,.08],[.41,.35,.16,.19,.13],[.6,.31,.16,.09,.05]);
        for(const [i,chord] of score.entries()){
          const t=[0,pick(.92,.784,1.14),1.894][i];
          const d=[pick(.94,.989,1.1),pick(.88,1.29,.69),1.732][i];
          chord.forEach((p,j)=>{
            const x=(j-1)*.54;
            phrase(t+j*.017,d,hz(p),i===2?.224:.166,x,timbre,.139,v===1?.41:.31,-.018,.003);
            if(v===1)phrase(t+.014,d,hz(p)*1.008,.119,-x,timbre,.29,.48,.023,.006);
          });
          if(v!==1)knock(t+.055,hz(chord[0]-10),v===2?.51:.32,0,.215,0);
        }
        if(v===2)for(let i=0;i<9;i++)knock(.77+.123*i,143,.14+i*.019,i%2?.36:-.36,.088,0);
        air(1.37,2.04,3260,671,.194,.34,-.53,1.04,.89,.41);
        break;
      }
    }
  }
  root.ResonanceScenes=Object.freeze({labels,lengths,render});
})(typeof window==='undefined'?globalThis:window);
