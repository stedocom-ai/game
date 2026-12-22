/* A short, diffuse stereo space for the new material only. Fixed sample rate
   at synthesis, so delay lengths can use mutually prime sample counts. */
(function(root){
  'use strict';
  const profiles={
    // wet return, decay, tone, predelay (ms)
    Launch:[.395,1.08,.53,23], Defense:[.52,1.42,.59,29],
    Wishing:[.49,1.5,.59,29], Dyson:[.41,1.33,.41,34], Matter:[.37,.95,.52,22],
    Meteor:[.43,.88,.52,26], Lunar:[.32,.77,.43,17], Nebula:[.47,1.27,.42,26],
    Market:[.35,.71,.58,11], Task:[.42,1.31,.48,26],
    Blackhole:[.28,.87,.33,17], Epoch:[.45,1.34,.53,28]
  };
  function send(id,tools){
    const {l,r,n,rate,at}=tools;
    const [mix,decay,cut,predelay]=profiles[id];
    const lag=at(.001*predelay);
    // All-pass diffusion of the sends leaves the articulation of the dry paths intact.
    const left=new Float32Array(n),right=new Float32Array(n);
    let a=0,b=0;
    for(let i=0;i<n-lag;i++){
      a+=.038*(l[i]-a);b+=.038*(r[i]-b);
      left[i+lag]=l[i]-.8*a;right[i+lag]=r[i]-.8*b;
    }
    function scatter(data,delays){
      for(const delay of delays){
        const mem=new Float32Array(delay);
        for(let i=0,j=0;i<n;i++){
          const y=mem[j]-.625*data[i];
          mem[j]=data[i]+.625*y; data[i]=y;
          if(++j===delay)j=0;
        }
      }
    }
    scatter(left,[113,179,353]);scatter(right,[97,211,307]);
    // Orthogonal reflection network. Eight unequal paths, independent damping,
    // no repeated copy of a note or recognisable slap echo.
    const times=[601,733,887,1009,1249,1367,1571,1759];
    const lines=times.map(k=>new Float32Array(k)),index=new Uint32Array(8);
    const loss=times.map(k=>Math.pow(.001,k/(rate*decay)));
    const z=new Float32Array(8);
    for(let i=0;i<n;i++){
      let sum=0;
      for(let j=0;j<8;j++){
        z[j]+=cut*(lines[j][index[j]]-z[j]);sum+=z[j];
      }
      const h=.25*sum,x=left[i],y=right[i];
      for(let j=0;j<8;j++){
        const path=lines[j];
        const input=(j&1?y:x)*(j&2?-.5:.5);
        path[index[j]]=input+(h-z[j])*loss[j];
        if(++index[j]===path.length)index[j]=0;
      }
      const wetL=.46*x+.45*(z[0]+z[3]+z[5]-z[6])+.19*(z[1]-z[2]-z[4]-z[7]);
      const wetR=.46*y+.45*(z[1]+z[2]-z[4]+z[7])+.19*(z[0]-z[3]-z[5]-z[6]);
      const q=Math.min(1,(n-1-i)/(rate*Math.min(.48,n/rate*.245)));
      const fade=q*q*(3-2*q);
      l[i]=(l[i]+mix*wetL)*fade;r[i]=(r[i]+mix*wetR)*fade;
    }
  }
  root.AuroraHall=Object.freeze({send});
})(typeof window==='undefined'?globalThis:window);
