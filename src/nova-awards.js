/* Nova • procedural celebratory vignettes. Coordinates in the centred 960×500 stage.
   Pure deterministic geometry: seeking, skipping and replay do not touch the match. */
(function(root){
  'use strict';
  const {sin,cos,PI,abs,pow,min,max,sqrt,exp}=Math,T=2*PI;
  const gold='#ffda84',cream='#fff8d5',jade='#65ffcf',aqua='#90eaff',purple='#ac88ff',pink='#ff94cf';
  const clamp=x=>min(1,max(0,x)), frac=x=>x-Math.floor(x),rand=i=>frac(sin(i*92.037+21.794)*48157.528);
  const ease=x=>x*x*(3-2*x);
  const epochColors={Gemini:'#b2a1ff',TimeFold:'#6afad4',Brilliance:'#ffca69',Discovery:'#72dcff',Entropy:'#ff7094'};
  // Reuse the printed illustration, but render the current requirement in the
  // game UI instead of showing a superseded score on the original print.
  function drawContract(c,image,r) {
    if(image.dataset?.contractKey!=='Gravity'){
      c.drawImage(image,-r,-r,2*r,2*r);
      return;
    }
    const rule=root.SG.CONTRACTS.Gravity, side=2*r;
    c.save();
    c.translate(-r,-r);c.scale(side/400,side/400);
    c.drawImage(image,0,0,image.naturalWidth,image.naturalHeight*.82,0,0,400,328);
    const shade=c.createLinearGradient(0,296,0,400);
    shade.addColorStop(0,'#11142b00');shade.addColorStop(.38,'#12142b');shade.addColorStop(1,'#060a18');
    c.fillStyle=shade;c.fillRect(0,296,400,104);
    const line=c.createLinearGradient(18,0,382,0);
    line.addColorStop(0,'#ffe8a400');line.addColorStop(.5,'#e8bf78');line.addColorStop(1,'#ffe8a400');
    c.fillStyle=line;c.fillRect(18,328,364,1.5);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe7a9';
    c.font='bold 29px Georgia, serif';c.fillText('Steal '+rule.steals+' Times',200,350);
    c.font='24px Georgia, serif';c.fillText('+ Total Score ≥ '+rule.score+' Points',200,381);
    c.restore();
  }
  function draw(c,id,elapsedSeconds,options={}){
    const t=max(0,elapsedSeconds),s=(a,b,x=t)=>ease(clamp((x-a)/(b-a))),pulse=(at,width)=>exp(-((t-at)**2)/(width*width));
    const build=s(.02,1.05),reveal=s(1.36,2.06),hit=pulse(1.99,.115);
    c.save();
    try{
    c.lineCap='round';c.lineJoin='round';c.globalAlpha*=s(0,.29);
    const fade=(value,fn)=>{if(value<=.001)return;c.save();c.globalAlpha*=min(1,value);fn();c.restore()};
    const fill=color=>{c.fillStyle=color;c.fill()};
    const stroke=(color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()};
    function line(x,y,X,Y,color,width){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(color,width)}
    function poly(pts,color,edge,w){
      c.beginPath();for(let i=0;i<pts.length;i+=2) i?c.lineTo(pts[i],pts[i+1]):c.moveTo(pts[i],pts[i+1]);
      c.closePath();if(color)fill(color);if(edge)stroke(edge,w);
    }
    function disc(x,y,r,color){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,T);fill(color)}
    function circle(x,y,r,col,w=1,start=0,end=T){
      if(r<=0)return;c.beginPath();c.arc(x,y,r,start,end);stroke(col,w);
    }
    function oval(rx,ry,angle,color,width=1,start=0,end=T){
      c.beginPath();c.ellipse(0,0,rx,ry,angle,start,end);stroke(color,width);
    }
    function stops(g,colors){colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
    const linear=(x,y,X,Y,...colors)=>stops(c.createLinearGradient(x,y,X,Y),colors);
    function glow(x,y,r,col,alpha=1,stretch=1){
      if(r<.05||alpha<.001)return;
      c.save();c.translate(x,y);c.scale(1,stretch);c.globalAlpha*=min(1,alpha);
      const g=c.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,col);g.addColorStop(.18,col+'ad');g.addColorStop(.52,col+'3e');g.addColorStop(1,col+'00');
      c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
    }
    function glint(x,y,r,col,aspect=1.35){
      if(r<.25)return;
      glow(x,y,r*2.8,col,.67);
      c.beginPath();c.moveTo(x,y-r*aspect);
      c.quadraticCurveTo(x+r*.105,y-r*.105,x+r,y);c.quadraticCurveTo(x+r*.105,y+r*.105,x,y+r*aspect);
      c.quadraticCurveTo(x-r*.105,y+r*.105,x-r,y);c.quadraticCurveTo(x-r*.105,y-r*.105,x,y-r*aspect);
      fill('#fffdef');disc(x,y,r*.22,'white');
    }
    function metal(r){
      return linear(-r*.6,-r,r*.55,r,'#b67a39','#fff4b5','#f4ae52','#9a5730','#ffdd80','#fffae0','#c28236');
    }
    function facetStar(r,points,inside,palette,angle=0){
      const m=points*2,rot=PI/points,pts=[];
      for(let i=0;i<m;i++){
        const a=i*rot-PI/2+angle,u=r*(i%2?inside:1);pts.push(u*cos(a),u*sin(a));
      }
      for(let i=0;i<m;i++){
        const j=(i+1)%m;
        poly([0,0,pts[2*i],pts[2*i+1],pts[2*j],pts[2*j+1]],palette[i%palette.length]);
      }
      poly(pts,null,'#fff7c7cb',1);
    }
    // Chased dial with long and short divisions.
    function dial(r,n,angle,col,major=5,scale=1){
      c.beginPath();
      for(let i=0;i<n;i++){
        const a=i*T/n+angle,d=r-scale*(i%major?4:12);
        c.moveTo(d*cos(a),d*sin(a));c.lineTo(r*cos(a),r*sin(a));
      }
      stroke(col,1);
    }
    function orbit(rx,ry,angle,a,col,size=6,trail=1.1){
      const x=rx*cos(a),y=ry*sin(a);c.save();c.rotate(angle);
      oval(rx,ry,0,col+'52',.9);const tail=linear(rx*cos(a-trail),ry*sin(a-trail),x,y,col+'00',col+'88',cream);
      oval(rx,ry,0,tail,1.85,a-trail,a);glint(x,y,size,col);c.restore();
    }
    function rays(col,r,range,n=62){
      c.save();c.rotate(t*.048);c.globalCompositeOperation='lighter';
      for(let i=0;i<n;i++){
        const a=i*T/n,spread=.003+.036*rand(5+i),end=r+range*(.35+.65*rand(i));
        const g=linear(0,-r,0,-end,col+'31',col+'00');
        c.rotate(a);poly([-1,-r,-end*spread,-end,end*spread,-end,1,-r],g);c.rotate(-a);
      }
      c.restore();
    }
    function burst(col,when=1.95){
      const f=t-when;if(f<0)return;
      const q=1-pow(1-clamp(f/.94),3);
      fade((1-q)**.6,()=>{
        circle(0,0,115+235*q,col,2.5);circle(0,0,118+251*q,cream+'74',1);
        glow(0,0,380,col,.9,.054);glow(0,0,207,cream,.55);
      });
      for(let i=0;i<90;i++){
        const u=f/(.52+1.42*rand(i+34));if(u>=1)continue;
        const v=1-(1-u)**3,a=i*2.417,end=145+275*rand(i+207),r=30+v*end,h=18*(1-u)**2;
        const x=cos(a),y=sin(a)*.68,drop=57*u*u;
        fade((1-u)**1.2,()=>line(x*(r-h),y*(r-h)+drop,x*r,y*r+drop,i%3?col:cream,1.4+2*rand(i+199)));
      }
    }
    function dust(col){
      for(let i=0;i<82;i++){
        const x=(i%2?-1:1)*(98+319*rand(i+51)),u=frac(rand(41+i)+t*(.1+.12*rand(i+100))),y=240-u*460;
        const f=sin(PI*u)*(.66+.34*cos(i+t*4.3));
        if(i%9===0)glint(x,y,6*f,col);else disc(x,y,f*1.9,i%3?col+'bf':cream);
      }
    }

    function ascension(){
      const colors=[aqua,'#58ffd7',purple,pink,'#ffc1a3',cream];
      const charge=s(.1,1.88);c.translate(0,-57*charge);
      c.globalCompositeOperation='lighter';
      glow(0,66,345,'#5c35b0',.34*charge,.68);
      // A fountain of intertwined ribbons, tightening as each meteor joins the core.
      fade(charge,()=>{
        for(let j=0;j<25;j++){
          const col=colors[j%6],z=rand(j)*T+t*(j%2?1:-1),sway=1+rand(j+7)*.44;
          const ribbon=linear(0,-18,0,304,cream,col+'ad',col+'52',col+'00');
          c.beginPath();
          for(let p=0;p<=30;p++){
            const u=p/30,a=z+u*(3.5+rand(295+j)),x=sin(a)*sway*(7+pow(u,2)*100)*(.37+rand(j+43));
            p?c.lineTo(x,u*310):c.moveTo(x,0);
          }
          stroke(ribbon,1+(j%4?0:2));
        }
        glow(0,100,47,aqua,.62,4.6);glow(0,79,18,cream,.88,9);
        for(let j=0;j<4;j++){
          const a=t*(j%2?-1:1)+1.5*j,r=124+43*j;
          c.save();c.translate(0,151+j*31);
          orbit(r,r*.146,.03*sin(a),a,colors[j],4,1.8);c.restore();
        }
      });
      // Twelve independently timed wishes arc up, then fan out into a dial.
      const open=s(1.52,2.1);
      for(let i=0;i<12;i++){
        const a=i*PI/6-PI/2,col=colors[i%6],dir=i%2?-1:1;
        const u=clamp((t-.07*(i%6))/(.99+.26*rand(18+i))),r=130+sin(t*3)*3;
        if(!u)continue;
        const x0=dir*(422-53*Math.floor(i/2));
        function path(v){
          const w=1-v;return [x0*pow(w,1.68)+dir*48*sin(PI*v),w*298-110*sin(PI*v)+sin(i*34)*w*54];
        }
        const [x,y]=path(u),[ex,ey]=path(max(0,u-.56));
        fade(1-open,()=>{
          c.beginPath();c.moveTo(ex,ey);
          for(let j=1;j<=19;j++)c.lineTo(...path(max(0,u-.56+.56*j/19)));
          const g=linear(ex,ey,x,y,col+'00',col+'63',cream);
          stroke(g,2.7);fade(.28,()=>stroke(g,10));
        });
        const R=r*open,X=x+R*cos(a),Y=y+R*sin(a);
        if(open>.1)line(0,0,X,Y,col+'59',1);
        glint(X,Y,(i%3?7:11)*(1+.22*sin(t*4+i)),col);
      }
      fade(open,()=>{
        circle(0,0,129*open,'#fff1c77e',1);dial(145*open,120,.08*t,'#d3edff80',10,.74);
        rays('#91adff',21,185,56);
        // Two symmetrical fans of light.
        for(const side of [-1,1]){
          c.save();c.scale(side,1);
          for(let i=0;i<10;i++){
            const y=-11*i+27,x=350+8*i,w=sin(i*.5+t*2)*11,col=colors[i%6];
            c.beginPath();c.moveTo(10,13);c.bezierCurveTo(125,108-i*7,212,y+24+w,x,y-24+w);
            stroke(linear(0,0,x,0,cream,col+'a9',col+'00'),i%4===0?3:1);
          }
          c.restore();
        }
      });
      burst('#91dbff');glow(0,0,66+36*charge,purple,.53);
      c.globalCompositeOperation='source-over';
      fade(charge,()=>{
        c.save();const r=charge*(1+.16*hit);c.scale(r,r);
        facetStar(96,8,.25,['#f9f2cf','#91baff','#fefefa','#7a68ba','#ffc4ec','#dccaff'],0);
        facetStar(64,4,.29,[cream,'#ffd079','#fff8c7','#f7be91'],0);
        glint(0,0,33+3*cos(t*5),cream);c.restore();
      });
      dust(aqua);
    }

    function taskSeal(){
      dust(jade);glow(0,0,255,'#13bda5',.58*build);
      const grow=s(.01,1.4),slam=s(1.5,1.97),r=.45+.55*grow-.06*hit;
      c.save();c.scale(r,r);c.rotate(-.42*(1-s(.1,1.76)));
      fade(grow,()=>rays('#58ffd1',117,180,41));
      orbit(353,66,-.16,t*2.28,jade,8,1.7);
      orbit(353,66,.16,t*2.28+PI,gold,8,1.7);
      for(let j=0;j<12;j++){
        const a=T*j/12+.17*(1-grow),w=PI/12*.95;
        circle(0,0,169,metal(162),5,a-w*grow,a+w*grow);
        const X=176*cos(a),Y=176*sin(a);disc(X,Y,2.8,jade);glow(X,Y,7,jade,.56);
      }
      dial(183,144,-.06*t,gold+'a0',6,.62);
      circle(0,0,193,jade+'78',1,0,T*grow);
      // Dark enamel and stepped, illuminated edge.
      disc(0,0,158,'#0d222b');circle(0,0,157,metal(161),6);circle(0,0,150,gold+'a4');
      const enamel=stops(c.createRadialGradient(-18,-50,10,0,0,145),['#1f8579','#0e5052','#072536','#031724']);
      disc(0,0,142,enamel);
      for(let j=0;j<28;j++){
        const a=j*PI/14+.03*t;
        poly([0,0,139*cos(a),139*sin(a),139*cos(a+PI/14),139*sin(a+PI/14)],j%2?'#93eeda18':'#034f5116');
      }
      dial(144,84,-t*.1,jade+'96',7,.6);
      for(let j=0;j<8;j++){
        c.rotate(PI/4);
        poly([0,-149,9,-133,0,-119,-9,-133],metal(145),cream+'aa');
        poly([0,-143,4,-133,0,-125,-4,-133],'#0b4d45');
      }
      circle(0,0,125,metal(100),2.3);
      fade(grow,()=>{
        c.save();c.rotate(.45*(1-slam));facetStar(113,8,.62,['#0e655f','#163f44','#0c524b','#195356']);c.restore();
        disc(0,0,83,'#082e35');circle(0,0,85,gold+'e9',1.5);
        circle(0,0,76,jade+'98',1,-PI/2,-PI/2+T*slam);
        glow(0,0,89,jade,.25);
      });
      fade(s(.92,1.4),()=>{
        c.save();const zoom=1.51-.51*slam+.045*pulse(2.13,.11);
        c.scale(zoom,zoom);c.rotate(-.35*(1-slam));
        const check=[-63,1,-51,-13,-15,18,59,-49,69,-36,-14,55];
        c.save();c.translate(0,6);poly(check,'#0d2927');c.restore();
        poly(check,metal(56),cream,2);poly([-63,1,-51,-13,-15,18,-15,34],'#fff5c6');
        poly([-15,18,59,-49,-15,34],'#fff1ac');glint(59,-43,8+hit*26,cream);c.restore();
      });
      c.restore();burst(jade);
      fade(reveal,()=>{
        for(let i=0;i<4;i++){
          const a=i*PI/2+.47*t;
          glint(173*cos(a),173*sin(a),7+3*cos(i+t*6),cream);
        }
      });
    }

    function laurel(side,width){
      c.save();c.scale(side,1);
      const pos=u=>[17+width*sin(u*1.97),187-325*(1-cos(u*PI*.74))/1.685];
      const u=s(.17,1.81);
      c.beginPath();c.moveTo(...pos(0));for(let i=1;i<=32;i++)c.lineTo(...pos(i*u/32));
      stroke(metal(180),3.4);
      for(let j=0;j<15;j++){
        const f=(j+.35)/15,r=s(.06+f*1.18,.71+f*1.18);
        if(!r)continue;
        const [x,y]=pos(f),[X,Y]=pos(f+.01),a=Math.atan2(Y-y,X-x);
        for(const dir of [-1,1]){
          c.save();c.translate(x,y);c.rotate(a+dir*(.74+sin(j+t*1.56)*.08));
          const w=r*(.59+.41*sin(PI*f));c.scale(w,w*dir);
          const g=linear(0,-12,46,6,'#8c4b21','#faaf50',cream,'#bf7335');
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(16,-19,48,-4);
          c.quadraticCurveTo(21,15,0,0);fill(g);
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(16,-19,48,-4);c.quadraticCurveTo(18,-3,0,0);fill('#ffed9a84');
          line(1,0,42,-4,cream+'aa',1);c.restore();
        }
        if(j%4===0)glint(x,y,4+3*cos(t*3+j),gold);
      }
      glint(...pos(u),8+9*(1-u),gold);c.restore();
    }

    function trophy(){
      const images=(options.images||[]).filter(im=>im?.naturalWidth).slice(0,4);
      const n=images.length,spread=clamp((n-1)*.6),r=build;
      dust(gold);glow(0,0,360,'#d57d32',r*.55,.77);
      fade(build,()=>{
        rays('#ffe27b',77,310,89);
        for(let j=0;j<2;j++){
          c.save();c.scale(1+.19*spread,1);
          circle(0,0,186+j*21,gold+'72',1,-PI/2,-PI/2+T*r);
          dial(203,120,t*.057+j*.17,gold+'51',10,.6);
          c.restore();
        }
      });
      // Constellation rises out of the crown of the wreath.
      fade(s(.45,1.73),()=>{
        for(const side of [-1,1]){
          c.save();c.scale(side,1);
          let x=0,y=-201;
          for(let i=0;i<6;i++){
            const X=64+i*65,Y=-163+24*i+sin(i*2.8+t*.92)*28;
            line(x,y,X,Y,gold+'97');glint(X,Y,(8-i*.75)*(1+.2*cos(i+t*2.6)),gold);x=X;y=Y;
          }
          c.restore();
        }
      });
      for(const sign of [-1,1])laurel(sign,222+51*spread);
      burst(gold);
      const appear=s(.2,1.37);
      fade(appear,()=>{
        c.save();c.translate(0,(1-appear)*102+5*sin(2.2*t));
        const scale=.6+.4*appear+.043*hit;c.scale(scale,scale);
        if(n){
          const R=n===1?120:n===2?102:94;
          const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>abs(b-(n-1)/2)-abs(a-(n-1)/2));
          const fan=s(.88,1.98);
          for(const i of order){
            const k=i-(n-1)/2;
            c.save();c.translate(k*fan*([0,0,192,140,101][n]),6+17*abs(k)*fan);
            c.rotate(k*fan*.16+.025*sin(t*2+i));
            c.beginPath();c.roundRect(-R-9,-R-9,R*2+18,R*2+18,16);fill('#392841');stroke('#060611ac',9);stroke(metal(R),4);
            c.beginPath();c.roundRect(-R,-R,R*2,R*2,9);c.clip();
            drawContract(c,images[i],R);
            const shine=1.6*R*(s(1.5+.11*i,2.75+.11*i)*2-1);
            c.fillStyle=linear(shine-120,-112,shine+54,-177,'#fff0c200','#fffad26e','#fff7ac00');
            c.fillRect(-R,-R,2*R,2*R);c.restore();
          }
        }else{
          const shine=stops(c.createRadialGradient(0,0,0,0,0,137),['#f0c674','#ae6418','#4c2941','#12182d']);
          disc(0,0,136,shine);circle(0,0,136,metal(115),3);dial(129,60,t*.17,cream+'96');
          facetStar(124,8,.34,[gold,'#db7b27',cream,'#ae571b'],PI/8);
          facetStar(100,5,.46,[cream,'#da8331','#ffe09c','#af6023']);
          glint(0,0,25+5*cos(t*4),cream);
        }
        c.restore();
      });
      fade(s(1,1.9),()=>{
        c.save();c.translate(0,-152-51*(1-reveal)+5*sin(2.2*t));
        const z=.58+.42*reveal+.13*hit;c.scale(z,z);
        poly([-58,5,-72,-43,-35,-18,0,-65,35,-18,72,-43,58,5],metal(48),cream,1.8);
        poly([-55,-2,-62,-29,-31,-8,0,-53,31,-8,62,-29,55,-2],'#84482c',gold);
        poly([0,-42,12,-23,0,-6,-12,-23],jade,cream,1.3);
        line(-56,12,56,12,gold,4);
        for(const x of [-72,0,72])glint(x,x?-43:-65,9+(x?0:hit*16),gold);
        c.restore();
        facetAt(0,186,25,4);
      });
    }
    function facetAt(x,y,r,n){
      c.save();c.translate(x,y);facetStar(r,n,.42,[cream,'#ca812a',gold,'#ad5826']);c.restore();
    }

    function planet(x,y,r,col){
      glow(x,y,r*2.25,col,.56);
      const orb=stops(c.createRadialGradient(x-r*.37,y-r*.5,1,x-r*.27,y-r*.28,r*1.34),['#fffadf',col,col+'c5','#2f2851','#090f20']);
      disc(x,y,r,orb);circle(x,y,r,col,1.45);glint(x-r*.4,y-r*.55,r*.28,cream);
    }
    function sun(r,col){
      glow(0,0,r*2.6,col,.75);rays(col,r*.6,r*1.75);
      c.save();c.rotate(t*.143);
      facetStar(r*1.6,12,.53,[cream,'#f7a847',gold,'#ae5335']);c.restore();
      const core=stops(c.createRadialGradient(-r*.2,-r*.26,1,0,0,r),['#fffde6','#fff7b3',gold,'#fa7827']);
      disc(0,0,r,core);circle(0,0,r+2,cream,2);glint(0,0,r*.42,cream);
    }
    function singularity(col){
      glow(0,0,143,'#bc335a',.68);
      c.save();c.rotate(-.28);
      for(let i=0;i<41;i++){
        const q=frac(i*.29-t*.22),r=55+q*67,a=i*1.64+t*(2.7-q*1.72);
        oval(r,r*.29,0,i%4?col+'a6':'#fff3b8bc',1.8,a,a+1.55);
      }
      disc(0,0,54,'#030315');circle(0,0,54,'#ffddd6',3);circle(0,0,58,col,2);
      for(let j=0;j<24;j++){
        const r=35+j*3,a=t*2+j;
        c.beginPath();c.moveTo(-r,-1);c.bezierCurveTo(-r*.23,-18+j*.63,r*.2,20-j*.42,r,0);
        stroke(j%5?col+'6c':'#ffefc1a8',1.2+sin(a)*.4);
      }
      glint(52,-2,11,cream);c.restore();
    }
    function infinity(col){
      const wave=a=>[105*cos(a),49*sin(a*2)];
      for(const side of [-1,1]){
        circle(52*side,0,48,col+'86');circle(52*side,0,53,gold+'85');
      }
      c.beginPath();for(let i=0;i<=180;i++)c.lineTo(...wave(i*T/180));stroke(col,2.4);
      for(let i=0;i<2;i++){
        const a=2.2*t+PI*i;
        for(let j=0;j<36;j++)disc(...wave(a-j*.037),4*(1-j/36),i?gold:col);
        glint(...wave(a),12,i?gold:col);
      }
      for(let j=0;j<24;j++){
        const a=T*j/24;line(66*cos(a),66*sin(a),71*cos(a),71*sin(a),gold+'a1');
      }
    }
    function epoch(){
      const key=options.epoch||'Discovery',col=epochColors[key]||aqua;
      dust(col);glow(0,0,290,col,.37*build,.8);
      const radius=.48+.52*build+.054*hit;
      c.save();c.scale(radius,radius);c.rotate((1-build)*-.41);
      // Fine brass astrolabe markings and an expanding ring of twelve stars.
      const turn=.08*t+.78*s(.35,1.93);
      circle(0,0,188,metal(186),2,-PI/2,T*build-PI/2);
      circle(0,0,204,col+'93',1,.25*PI,.25*PI+T*build);
      circle(0,0,149,col+'a8');
      dial(181,144,turn,col+'a6',12,1.15);dial(201,120,-turn,gold+'92',10,.81);
      for(let j=0;j<12;j++){
        const a=j*PI/6+turn;
        c.save();c.rotate(a);
        const q=s(.06+.078*j,.44+.11*j);
        poly([0,-196,-5,-187,0,-178,5,-187],j%3===0?cream:gold);
        glint(0,-157,(j%3?5:10)*q,col);
        c.restore();
      }
      // Render each tilted orbit in depth order around the central sphere.
      function ringPass(front){
        for(const dir of [-1,1]){
          const angle=dir*(.19+.13*sin(t*.9)),theta=t*1.4+dir*1.33;
          const tint=dir<0?col:gold,first=front?0:PI;
          c.save();c.rotate(angle);
          oval(338,70,0,tint+(front?'80':'46'),1,first,first+PI);
          const x=338*cos(theta),y=70*sin(theta),tail=theta-1.28;
          const g=linear(338*cos(tail),70*sin(tail),x,y,tint+'00',tint+'78',cream);
          // Segment crossing the line of nodes may belong to both passes.
          for(let j=-1;j<=1;j++){
            const l=max(tail,first+j*T),h=min(theta,first+PI+j*T);
            if(l<h)oval(338,70,0,g,1.65,l,h);
          }
          if((y>=0)===front)planet(x,y,(dir<0?9:13)*(1+y*.003),dir<0?gold:col);
          c.restore();
        }
      }
      ringPass(false);c.save();
      const z=.3+.7*s(.11,1.51);
      c.scale(z,z);disc(0,0,124,'#091125db');circle(0,0,125,gold+'81');
      glow(0,0,129,col,.24);
      if(key==='Brilliance')sun(62,col);
      else if(key==='Entropy')singularity(col);
      else if(key==='TimeFold')infinity(col);
      else if(key==='Gemini'){
        const a=t*1.13;
        oval(86,58,.19,gold+'b4',1.5);
        for(const side of [-1,1]){
          const x=side*86*cos(a),y=side*58*sin(a),r=32+y*.11;
          c.save();c.rotate(.19);c.translate(x,y);planet(0,0,r,side<0?col:gold);
          circle(0,0,r+6,side<0?col:gold);c.restore();
        }
        glint(0,0,9+3*sin(t*5),cream);
      }else{
        // Celestial navigation compass over a revolving globe.
        planet(0,0,74,col);
        c.save();c.rotate(-.34);for(let j=0;j<6;j++){
          oval(abs(cos(t*.37+j*PI/6))*74,74,0,'#ccffff93',.9);
        }
        for(let j=-2;j<=2;j++){
          const y=24*j,w=sqrt(74**2-y**2);line(-w,y,w,y,'#ccffffae',1);
        }
        c.restore();c.save();c.rotate(-.67+1.2*(1-reveal)+.07*sin(t*3));
        facetStar(106,4,.18,[cream,'#c48e3f',gold,'#a76535']);glint(0,0,18,col);c.restore();
      }
      c.restore();ringPass(true);
      c.restore();burst(col);
    }

    if(id==='Wish12')ascension();
    else if(id==='Task')taskSeal();
    else if(id==='Winner')trophy();
    else if(id==='Epoch')epoch();
    }finally{c.restore()}
  }
  root.NovaAwards=Object.freeze({draw,drawContract});
})(window);

