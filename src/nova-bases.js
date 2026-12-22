/* Five kinetic miniatures. All paths and textures are local, deterministic and time-seekable.
   Draw in a 960 x 500 frame centered on the object, leaving the caller's star field intact. */
(function(root){
  'use strict';
  const {sin,cos,sqrt,abs,PI,min,max,pow}=Math,T=PI*2;
  const clamp=x=>max(0,min(1,x)),rnd=i=>{const s=sin(i*89.37+753)*24419;return s-Math.floor(s)};
  const ramp=(t,a,b)=>clamp((t-a)/(b-a)),smooth=(t,a,b)=>{let x=ramp(t,a,b);return x*x*(3-2*x)};
  const ivory=['#365075','#abbfd8','#fff9df','#fff5de','#b1bbce','#607294','#26375b','#e1b368'];
  const amber=['#a66a2c','#feb44b','#fff9c2','#ffda88','#ed8a2a','#744330','#fbb455'];
  const steel=['#0d1834','#6c89b9','#43587a','#213558','#17203c','#677d9b','#e6b365'];
  let c,t;
  function local(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
  function stops(g,colors){colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
  const metal=(x,w,colors=ivory)=>stops(c.createLinearGradient(x,0,x+w,0),colors);
  const vert=(y,h,colors)=>stops(c.createLinearGradient(0,y,0,y+h),colors);
  const radial=(x,y,r,cols)=>stops(c.createRadialGradient(x,y,0,x,y,r),cols);
  function pen(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
  function egg(x,y,r,h,f,s,w=1,a=0){
    c.beginPath();c.ellipse(x,y,abs(r),abs(h),a,0,T);pen(f,s,w)
  }
  function box(x,y,w,h,r,f,s,l=1){c.beginPath();c.roundRect(x,y,w,h,r);pen(f,s,l)}
  function path(points,f,s,w=1){c.beginPath();for(const p of points)c.lineTo(...p);if(f)c.closePath();pen(f,s,w)}
  function arc(x,y,r,start,end,s,w){c.beginPath();c.arc(x,y,r,start,end);pen(null,s,w)}
  function glow(x,y,r,h,k,alpha=1,angle=0){
    if(r<=0||h<=0||alpha<=.001)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,h);
    c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter';
    egg(0,0,1,1,radial(0,0,1,[k,k+'90',k+'35',k+'0a',k+'00']));c.restore()
  }
  function lamp(x,y,r,color='#fa8d28',power=1){
    egg(x,y,r,r,'#fe8b1b','#48272a',.6);
    egg(x,y,r*.7,r*.7,'#fffdc6');
    glow(x,y,r*4,r*4,color,power)
  }
  function glint(x,y,r,k='#ffa52d'){
    glow(x,y,2*r,2*r,k,.54);glow(x,y,r*2,r*.15,k);
    path([[x-r,y],[x-r*.13,y-r*.13],[x,y-r*1.3],[x+r*.13,y-r*.13],[x+r,y],[x+r*.13,y+r*.13],[x,y+r*1.3],[x-r*.13,y+r*.13]],'#fffce3')
  }
  // A curved shell with a rolled rim and a lit lip.
  function shell(y,r,h,d,p=ivory){
    c.beginPath();c.ellipse(0,y,r,d,0,PI,T);
    c.lineTo(r,y+h);c.ellipse(0,y+h,r,d,0,0,PI);c.closePath();pen(metal(-r,r*2,p),'#162846',1.25);
    egg(0,y,r,d,metal(-r,r*2,p),p[2],1.2);
    c.beginPath();c.ellipse(0,y+h,r,d,0,.2,PI-.2);pen(null,'#f7cc846e',1.1)
  }
  function windows(y,r,d,n,spin,w,h){
    for(let i=0;i<n;i++){
      const a=(i*T/n+spin+T*3)%T;
      if(a>PI)continue;
      const x=r*cos(a),Y=y+d*sin(a);
      c.save();c.translate(x,Y);c.transform(sin(a),-.14*cos(a),0,1,0,0);
      box(-w*.62,-h*.76,w*1.24,h*1.52,h*.4,'#52313c');
      box(-w*.5,-h*.5,w,h,h*.3,'#ffca60','#ff9130',1);
      box(-w*.42,-h*.35,w*.84,h*.6,h*.2,'#ffffb7');
      c.restore();glow(x,Y,w*1.8,h*2.8,'#ff9624',sin(a)*.6)
    }
  }
  function pod(x,y,scale){
    local(x,y,0,scale,()=>{
      glow(0,0,145,113,'#72caff',.38);
      egg(0,16,49,18,metal(-50,100,steel),'#ffd282',2);
      shell(3,61,16,8);shell(-14,54,17,8,steel);
      egg(0,-22,42,24,radial(-15,-38,52,['#fff8cf','#ddeeff','#546993','#23365b']),'#ffdc85',1.6);
      shell(-25,43,6,8,steel);shell(-20,62,7,8);
      windows(-5,54,8,14,.8*t,13,8);
      for(const s of [-1,1]){
        local(62*s,-6,1.57,.65,()=>{shell(-22,12,45,5,ivory);shell(-18,13,12,5,amber)})
      }
      shell(-46,15,5,3,amber);
      path([[0,-46],[0,-62]],null,'#ffdf9f',3);lamp(0,-64,4);glint(0,-64,9);
      lamp(0,26,8);glow(0,27,46,12,'#fe8837')
    })
  }
  function defense(){
    const q=smooth(t,.04,.88),on=smooth(t,.45,1.95),R=55+148*on+3*sin(3*t);
    glow(0,0,440,260,'#1249e0',.49);
    egg(0,0,R,R,radial(0,0,R,['#3c70ed30','#0b36842a','#0d55c41d','#318dff4a','#46d9ff6e']),'#8ce3ffbb',1.9);
    // Fold a hexagonal mesh over a hemisphere. The contact wave moves from pole to rim.
    c.save();c.beginPath();c.arc(0,0,R,0,T);c.clip();c.rotate(-.22+.07*t);
    const a=27;
    for(let i=-8;i<=8;i++)for(let j=-7;j<=7;j++){
      const x=i*a*1.5,y=(j+(i%2)*.5)*a*sqrt(3),z=sqrt(x*x+y*y)/319;
      const f=clamp((on*1.35-z)*3);
      if(z>1.06||!f)continue;
      const pts=[];
      for(let h=0;h<6;h++){
        const u=x+a*.955*cos(h*T/6),v=y+a*.955*sin(h*T/6),l=sqrt(u*u+v*v);
        const k=R*sin(min(PI*.5,l/203))/max(1,l);
        pts.push([u*k,v*k])
      }
      const pulse=max(0,1-abs(z-(.1+((t*.63)%1.26)))*6);
      const lit=(.23+.5*z+.17*sin(i*1.3+j+.85*t))*f;
      path(pts,'rgba(53,163,255,'+((.07+pulse*.37)*lit)+')','rgba(115,224,255,'+(.5*lit+pulse*.24)+')',1)
    }
    c.restore();
    for(let i=1;i<9;i++)egg(0,0,R+i-5,R+i-5,null,'#36bbff22',i*2);
    const b=t*.36-1.04;
    local(0,0,-.23,.6+.4*q,()=>{
      egg(0,0,168,121,null,'#ffeac9d0',2.1);
      egg(0,0,156,89,null,'#ffeac983',1.3,.67);
    });
    const sats=[0,1,2,3].map(i=>{const v=b+i*PI/2,tilt=-.23;return [168*cos(v)*cos(tilt)-121*sin(v)*sin(tilt),168*cos(v)*sin(tilt)+121*sin(v)*cos(tilt),sin(v)]});
    const satellites=front=>sats.forEach(([x,y,z])=>{
      if((z>0)!==front)return;
      const r=1+(1-on)*.74;
      path([[x*r,y*r],[0,0]],null,'#ffce7273',1.8);
      pod(x*r,y*r,.36+.068*z);glint(x*r,y*r+5,6)
    });
    satellites(false);pod(0,4*sin(t*3),q*1.19+.01);satellites(true);
    for(let i=0;i<3;i++){
      const v=t*.55+i*T/3;
      arc(0,0,R,v,v+.49,'#cdf9ff',2);glint(R*cos(v),R*sin(v),12,'#52dbff');
    }
  }
  function moon(x,y,r){
    local(x,y,0,r/106,()=>{
      glow(0,0,182,182,'#4993fd',.56);
      egg(0,0,106,106,radial(-67,-63,190,['#fff8dc','#dbe6fa','#8196c4','#334269','#0d1530']),'#90c6ff',1.3);
      for(let i=1;i<63;i++){
        const a=i*2.396,l=99*sqrt(rnd(i*7)),r=(2+12*pow(rnd(i*11),3))*(1-.45*l/110);
        const X=l*cos(a),Y=l*sin(a),h=r*sqrt(1-(l/110)**2);
        egg(X+.8,Y+1.1,h,r,'#ffffff4a',null,1,a);
        egg(X,Y,h,r,'#212f562b',null,1,a);egg(X+1,Y+1,h*.76,r*.76,'#6373983c',null,1,a)
      }
      c.save();c.beginPath();c.arc(0,0,106,0,T);c.clip();egg(41,29,103,116,radial(74,42,121,['#071022fe','#101833f7','#121f40ed','#132447df','#32466eaa']));
      c.restore();arc(0,0,105,3.21,4.99,'#e6faff',2)
    })
  }
  function rocket(x,y,s,angle,clock){
    local(x,y,angle,s,()=>{
      const burn=clamp((t-.14)*2);
      const tail=(132+28*sin(33*t+clock)+15*cos(41*t))*burn;
      glow(0,91,70,132,'#ff7621',.85*burn);
      for(let i=0;i<46;i++){
        const u=(rnd(i*3+clock)+t*1.7)%1;
        const X=(rnd(i+90)-.5)*(20+u*94),Y=68+u*260;
        path([[X,Y],[X*1.06,Y+5+19*rnd(i)]],null,'rgba(255,192,86,'+(burn*(1-u))+')',.6+2*rnd(i))
      }
      for(let i=0;i<8;i++){
        const b=19-1.9*i,L=tail*(1.3-.11*i)+1;
        c.beginPath();c.moveTo(-b,65);c.quadraticCurveTo(-b*1.4,86,6*sin(t*21+i*.43),65+L);
        c.quadraticCurveTo(b*1.4,86,b,65);pen(vert(67,L,[i>3?'#ffffff':'#fff498',i>4?'#fff391':'#ff9c3a8e','#ff732100']))
      }
      glow(0,75,93,27,'#ffaf38',burn);
      shell(44,17,20,5,steel);shell(58,18,6,4,amber);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);c.beginPath();c.moveTo(15,-14);c.bezierCurveTo(45,6,57,24,47,72);c.quadraticCurveTo(35,48,13,37);c.closePath();
        pen(metal(15,37,['#25314b','#415980','#8ab7cd','#354e76','#173257']),'#ffbd51',2);
        lamp(37,25,3.8);c.restore()
      }
      c.beginPath();c.moveTo(-15,49);c.bezierCurveTo(-28,-16,-39,-59,0,-101);c.bezierCurveTo(39,-59,28,-16,15,49);c.closePath();
      pen(metal(-26,52),'#ffcf74',1.5);
      shell(39,18,8,3,amber);
      c.beginPath();c.moveTo(-17,-73);c.quadraticCurveTo(-12,-91,0,-101);c.quadraticCurveTo(12,-91,17,-73);c.closePath();
      pen(metal(-17,34,amber),'#fff5b4',1);
      path([[0,-96],[0,-119]],null,'#ffdfaa',1.3);glint(0,-120,6);
      egg(0,-39,19,23,metal(-19,38,amber),'#6d482e',1.5);
      egg(0,-39,15,19,radial(-9,-51,32,['#8ff7ff','#2260a9','#0b1d4e','#092550']),'#ffe2a0',1);
      egg(-5,-49,3.4,6,'#fff6cebb',null,1,.64);
      box(-4,-6,8,28,4,'#b56b26');box(-2,-5,4,25,2,'#ffefac');
      glow(0,6,10,29,'#ff9029');glow(0,62,24,27,'#ffcc69')
    })
  }
  function launch(double){
    const q=smooth(t,.05,1.99),m=smooth(t,.48,2.14),late=max(0,t-2);
    const X=-131+123*q+45*late,Y=68-99*q-24*late;
    moon(220-26*late,-90+8*t,118+2*late);
    const angle=.04+.80*q+.22*smooth(t,1.89,4);
    glow(X,Y,173,164,'#257bf7',.44);
    for(let i=0;i<76;i++){
      const n=(rnd(i*21)+.57*t)%1,fx=510-n*1040,fy=(rnd(i*8)-.5)*664+n*404-155;
      path([[fx,fy],[fx+30*m,fy-17*m]],null,'rgba(150,210,255,'+(.19*m*sin(PI*n))+')',1.2)
    }
    if(t<1.55)local(-135,169+155*smooth(t,.49,1.64),0,1,()=>{
      shell(0,145,42,18,steel);windows(21,145,18,21,0,22,8);shell(-8,148,13,23);
      glow(0,-20,270,110,'#ffac2e',.6);
      for(let i=0;i<57;i++){const x=(rnd(i)-.5)*(250+250*t);glow(x,18-75*rnd(i*8)*t,44+34*t,33,'#f4ad6a',.16)}
    });
    c.save();
    c.beginPath();c.rect(-720,-500,1440,676+298*smooth(t,.49,1.64));c.clip();
    if(double)rocket(X+72-27*q,Y+43+69*q,.75-.08*late,angle+.1,132);
    rocket(X-(double?59:0),Y-(double?30*q:0),1.36-.15*late,angle,12);
    c.restore()
  }
  function wishing(){
    const q=smooth(t,.03,.89),m=smooth(t,.25,1.59),lit=smooth(t,1,1.99);
    const U=90*(1-q);
    glow(0,-12,308,263,'#812ef1',.45);
    local(0,U+15,0,1,()=>{
      // Mantle, arch, moon receiver and side lever.
      for(const r of [111,94]){
        arc(0,-12,r,PI,T,metal(-r,2*r,r===111?ivory:amber),r===111?25:7);
        for(const d of [-1,1])box(d*r-12,-16,24,145,6,metal(d*r-12,24,r===111?ivory:steel),'#ffefc6',1.1)
      }
      for(let i=0;i<5;i++){
        const a=3.34+i*.69;
        lamp(111*cos(a),-12+111*sin(a),6)
      }
      path([[108,66],[160,58],[184,0]],null,'#764430',9);path([[108,65],[159,57],[181,-2]],null,'#ffc562',4);
      egg(184,0,14,14,radial(178,-8,22,['#ffffd8','#ffc155','#7c4822']),'#ffecab',1.3);
      egg(0,157,141,28,metal(-144,288,steel),'#f5b461',3);
      shell(105,138,47,25);windows(129,138,25,15,.12*t,28,11);
      shell(96,119,9,24,steel);egg(0,96,99,21,'#ffb438','#fff5bd',3);
      glow(0,96,176,42,'#f99132',.92);
      lamp(0,-126,14);
      local(0,-183-(1-m)*68,-.2+.09*sin(t*2),1,()=>{
        c.beginPath();c.arc(0,0,51,.01,PI-.01);
        c.bezierCurveTo(-22,38,21,38,51,0);c.closePath();pen(metal(-50,100,amber),'#fff2ba',2);
        glint(-51,1,9);glow(0,21,112,66,'#f48a28',.46)
      });
      egg(0,-2,97,117,radial(-37,-34,142,['#fffffb1e','#5ebdfd27','#794cc037','#815de46f']),'#a5cefebd',2);
      c.beginPath();c.ellipse(0,-2,89,108,0,3.4,4.26);pen(null,'#ddf9ffbb',5);
      for(let i=0;i<2;i++){
        const points=[];
        for(let j=0;j<=55;j++){
          const s=j/55;
          points.push([(6+69*sin(s*PI))*sin(s*T*1.28+3.1*i+t*2),95-218*s]);
        }
        path(points,null,i?'#ffc064cb':'#fff7baea',1.5);
        for(let j=0;j<48;j+=4){const u=(j+Math.floor(23*t))%55;glow(...points[u],10,10,'#ffb335',.45)}
      }
      local(0,-2+9*sin(2.4*t),-.17+.35*sin(t*1.9),.13+.87*lit,()=>{
        glow(0,0,103,103,'#ffa01a',.89);
        const p=Array.from({length:10},(_,i)=>{const a=i*PI/5,r=i%2?25:61;return [sin(a)*r,-cos(a)*r]});
        for(let i=0;i<10;i++)path([[0,0],p[i],p[(i+1)%10]],i%2?'#fff8be':'#ffb62c','#ffed9e',1.5);
        glint(0,0,18)
      })
    });
    for(let i=0;i<19;i++){
      const a=i%2?1:-1,v=(t*.42+.113*i)%1;
      const trajectory=u=>[a*460*(1-u),-153-87*4*u*(1-u)+rnd(i*11)*145*(1-u)+U*u];
      const trail=Array.from({length:13},(_,j)=>trajectory(v-.01*j));
      path(trail,null,i%3?'#ffdb897d':'#d0a8ff7d',1.65);
      glint(...trail[0],3+5*rnd(i*4),i%3?'#ffbf4a':'#bb76f8')
    }
  }
  function dyson(){
    const q=smooth(t,0,.98),m=smooth(t,.15,2.05),lit=smooth(t,1,2);
    const sun=24+70*q;
    glow(0,0,364,327,'#ff6712',.59);
    // Three independently orbiting segmented lattices with view-dependent lighting.
    const rails=[];
    for(let j=0;j<3;j++){
      const e=smooth(t,.2+j*.13,1.86+j*.1);
      const R=177+j*15+82*(1-e),tilt=.30+.58*(1-e)+.09*sin(t+j);
      const a=[.52,-.49,1.45][j]+.15*sin(j*2+t*.65)+(1-m)*1.3;
      const X=cos(a),Y=sin(a);
      const coord=(f,d,w=0)=>[(R+d)*cos(f)*X-((R+d)*sin(f)*tilt+w)*Y,(R+d)*cos(f)*Y+((R+d)*sin(f)*tilt+w)*X];
      for(let i=0;i<36;i++){
        const v=i*T/36+j*.2+(j%2?-1:1)*(.28*t+1.7*(1-e));
        const s=sin(v),k=(i%3===0?16:9)*(1-.37*j/3);
        if(rnd(i+400*j)>.06+e)continue;
        const dd=pow(1-e,2)*85*rnd(i*10);
        const pt=(u,w,d=0)=>coord(v+u*.083,d+dd,w*k);
        const light=.5+.4*cos(v+a)+.1*sin(v-a);
        const h=light>.75?'#fff1c9':light>.38?'#acbad1':'#687fac';
        rails.push({z:R*s,draw(){
          path([pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1)],i%3===0?h:'#142744','#ffc560',1.1);
          path([pt(-1,-1),pt(1,-1),pt(1,-1,-6),pt(-1,-1,-6)],'#82553a','#ffbc62',.75);
          path([pt(-1,1),pt(1,1),pt(1,1,5),pt(-1,1,5)],h,'#ffe7aa',.8);
          if(i%3===0){path([pt(-.74,0),pt(.74,0)],null,'#72452a',4);path([pt(-.72,0),pt(.72,0)],null,'#ffce68',2.5)}
          else path([pt(-.95,0),pt(.95,0)],null,'#6989b1',.8);
          if(i%9===0){
            const [x,y]=pt(0,0);egg(x,y,13,13,metal(x-13,26,steel),'#ffda9b',1.5);
            lamp(x,y,7);glow(x,y,26,26,'#ff781c',.8)
          }
        }})
      }
    }
    rails.sort((a,b)=>a.z-b.z);
    rails.forEach(e=>{if(e.z<=0)e.draw()});
    glow(0,0,192,192,'#ff9a13');
    for(let i=1;i<136;i++){
      const a=i*2.3999+t*.23,sz=pow(rnd(i*13),3),d=sun+(11+20*sz)*(1+sin(t*4+i))*.5;
      const x=cos(a)*d,y=sin(a)*d;
      arc(x,y,2+11*sz,a,a+PI,'rgba(255,171,43,'+(.17+.36*rnd(i))+')',1.8)
    }
    egg(0,0,sun,sun,radial(-3,-5,sun+4,['#ffec72','#ffce33','#fa8d18','#ffba41','#fffed3']),'#fffeb3',3.1);
    for(let i=0;i<525;i++){
      const a=i*2.39996+t*.21+sin(i+t)*.025,r=(sun-5)*sqrt(rnd(i*7)),x=r*cos(a),y=r*sin(a);
      egg(x,y,1.2+3*rnd(i*19),1.4+5*rnd(i*11),sin(i*37+t*3)>.14?'#fffbed77':'#d743054f',null,1,a)
    }
    glow(0,0,162,162,'#ff9e2e',.68*lit);
    rails.forEach(e=>{if(e.z>0)e.draw()});
  }
  function cube(x,y,s,a){
    local(x,y,a,s,()=>{
      glow(0,1,52,51,'#c47eff',.67);
      const pts=[[0,-20],[18,-10],[18,10],[0,20],[-18,10],[-18,-10]],p=[0,0];
      for(let i=0;i<3;i++)path([p,pts[(2*i+5)%6],pts[2*i],pts[(2*i+1)%6]],['#d2d6ff','#554291','#897ed1'][i],'#ffdc7b',1.5);
      glint(0,0,6,'#fbbfff')
    })
  }
  function matter(){
    const q=smooth(t,.05,1.19),m=smooth(t,.53,1.96);
    // Converging gaseous streams in the two trumpet intakes.
    glow(0,0,427,271,'#983969',.4);
    for(const d of [-1,1]){
      const color=d<0?'#ff71c1':'#7265f7';
      const flow=(u,a)=>[d*(453-352*u)+30*sin(6*u+1.28*t)*sin(PI*u),-186+sin(4*u+t*.6)*39*sin(PI*u)+58*u+(1-u)*cos(10*u+t*3+a)*45];
      for(let i=0;i<75;i++){
        const u=(i/75+t*.5)%1,base=flow(u,i*.4);
        glow(...base,87-49*u,50-28*u,i%3===0?'#7142bf':color,.17+.09*cos(i))
      }
      for(let i=0;i<5;i++){
        const p=Array.from({length:46},(_,j)=>flow(j/45,i*1.18));
        path(p,null,i%2?'#fcc4ff84':'#c1c9ff5a',i===0?2.1:1.2);
        glint(...flow((rnd(i*49+23)+t*.76)%1,i*1.18),6,color)
      }
      local(d*(68+157*(1-q)),-64,.5*d,1,()=>{
        shell(-68,29,80,9);shell(-10,37,12,11,steel);shell(-70,32,13,8,steel);
        path([[-30,-66],[-58,-98],[58,-98],[30,-66]],metal(-58,116),'#48628a',1.4);
        egg(0,-98,56,14,'#423d78','#ffbf53',5);
        glow(0,-96,80,41,color,.96);windows(-40,29,6,8,t,9,21);
      })
    }
    local(0,29+85*(1-q),0,1,()=>{
      for(const d of [-1,1]){
        local(d*132,7,0,1,()=>{shell(-63,29,124,10,steel);shell(-70,32,17,9);shell(42,34,24,10);
          box(-19,-49,38,100,12,metal(-19,38,['#4e3d8e','#d4ecff','#8f59ea','#422967']),'#ffcc7b',3);
          glow(0,0,28,56,'#e855ff',.78)});
      }
      shell(72,154,32,15,steel);shell(62,142,26,15);windows(74,140,13,17,0,26,11);
      egg(0,0,124,123,metal(-124,248),'#fff0c1',2);egg(0,0,111,111,metal(-111,222,steel),'#574663',1);
      egg(0,0,97,97,metal(-97,194,amber),'#fff1b2',1.6);
      egg(0,0,85,85,radial(0,0,88,['#fffda7','#ed84fb','#8040c7','#242965','#1f1840']),'#fbc781',2);
      glow(0,0,114,105,'#9327f8',.66);
      for(let h=0;h<3;h++){
        const points=[];
        for(let j=1;j<41;j++){
          const v=j/40,a=v*5.54+h*T/3-1.76*t,r=78*v,x=r*cos(a),y=r*sin(a);
          points.push([x,y]);if(j%2)glow(x,y,25-13*v,18-10*v,h%2?'#fd648a':'#538cfe',.35);
        }
        path(points,null,h%2?'#ffd1f498':'#99e8ffc9',1.65)
      }
      for(let i=0;i<6;i++){
        const a=i*T/6+.24*t;
        local(103*cos(a),103*sin(a),a,1,()=>{
          box(-11,-21,22,42,8,metal(-11,22),'#334477',1.6);windows(0,12,3,3,PI/2,12,16);
          lamp(0,0,6)
        })
      }
      glint(0,0,24,'#ffc26a');glow(0,0,74,74,'#ffa259',.48);
    });
    for(let i=0;i<4;i++){
      const u=(t*.34+i/4)%1;cube(387*u**1.46*m,31+153*m*sin(u*2.09),(.43+.87*sin(PI*u))*m+.01,.29*sin(t*2+i))
    }
  }
  const scenes={Defense:defense,Wishing:wishing,Matter:matter,Dyson:dyson,Launch:launch};
  function draw(ctx,id,elapsedSeconds,options){
    if(!Object.hasOwn(scenes,id))return;
    c=ctx;t=max(0,elapsedSeconds);c.save();
    c.lineCap='round';c.lineJoin='round';c.globalAlpha*=smooth(t,0,.43);
    const color={Defense:'#48b9ff',Launch:'#f79022',Dyson:'#ffa124',Wishing:'#ffa834',Matter:'#e884ff'}[id];
    const light=smooth(t,1.61,2.03)*(1-smooth(t,2.04,2.79));
    glow(0,0,660,194,color,light*.47);
    for(let i=0;i<107;i++){
      const a=i*2.399,R=70+(rnd(i*31+7)*451+(i%4?50:-43)*t+693)%362;
      const X=cos(a)*R*1.23,Y=sin(a)*R*.7;
      c.save();c.globalAlpha*=.25+.7*abs(sin(2*t+i));
      if(i%8===0)glint(X,Y,3+3*rnd(i),color);else egg(X,Y,1.3,.9,'#ffebb7');c.restore()
    }
    scenes[id](!!options?.double);
    if(light>.01){glow(0,-3,467,8,color,.52*light);glow(0,-3,264,66,color,.29*light)}
    c.restore();c=null
  }
  root.NovaBases=Object.freeze({draw});
})(window);
