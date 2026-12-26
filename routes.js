/* One-tap encounters. Coordinates are sampled from the same world and clock as the runner. */
const Routes=(()=>{
  const navy='#14255a',yellow='#ffec34',white='#fffff6',cyan='#51ffff';
  const hints={
    cloud:['SALTA SULLA NUVOLA','NUVOLA MOBILE'],
    chain:['ATTERRA SUL PRIMO FUNGO','DOPPIO RIMBALZO!'],
    jet:['SALTA SUL GEYSER','SPINTA DEL GEYSER'],
    water:['SALTA SULL’ACQUA','RIMBALZO SULL’ACQUA'],
    spring:['ATTERRA SUL FUNGO','SUPER SALTO!'],
    wind:['SALTA NEL VENTO','CORRENTE ASCENSIONALE'],
    high:['SALTA SULLA VIA ALTA','VIA ALTA'],
    moon:['GRAVITÀ LUNARE','GRAVITÀ LUNARE'],
    flight:['SALTA DALLA RAMPA','IN VOLO!'],
    portal:['SALTA NEL PORTALE','VIA SEGRETA']
  };
  const clamp=u=>Math.min(1,Math.max(0,u));
  function rect(c,x,y,w,h,color){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
  }
  function star(c,x,y,s,col=white){
    rect(c,x-s,y-s*.2,s*2,s*.4,col);
    rect(c,x-s*.2,y-s,s*.4,s*2,col);
    rect(c,x-s*.5,y-s*.5,s,s,col)
  }
  function arrow(c,x,y,k=5){
    for(let i=-4;i<=4;i++){
      const b=y+k*Math.abs(i);
      rect(c,x+i*k-k/2-2,b-3,k+4,k*2+6,navy)
    }
    for(let i=-4;i<=4;i++)rect(c,x+i*k-k/2,y+k*Math.abs(i),k,k*2,yellow)
  }
  function ellipse(c,x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()
  }
  function portal(c,x,y,t){
    if(x< -140)return;
    const ring=['#241a62','#bf36ff',cyan,'#3452ff','#242277','#2f1261'];
    for(let j=0;j<ring.length;j++)ellipse(c,x,y,83-j*7,122-j*7,ring[j]);
    for(let j=0;j<19;j++){
      const u=(j*.618+t*.44)%1,theta=j*2.39+t*2;
      star(c,x+Math.cos(theta)*65*u,y+Math.sin(theta)*104*u,3+6*u,j%3?cyan:yellow)
    }
    star(c,x,y,14+3*Math.sin(t*7))
  }
  function cosmos(c,w,floor,pos,t,pad){
    rect(c,0,-pad,w,floor+pad+60,'#2b1d73');
    for(let i=0;i<5;i++){
      rect(c,0,floor*(.33+i*.12),w,floor*.125,['#3d2993','#5232b3','#7550d9','#8658de','#b384f6'][i])
    }
    for(let j=0;j<94;j++){
      const x=w-((j*971+pos*.081)%(w+15));
      const y=(j*337)%(floor+pad)-pad;
      if(j%8===0)star(c,x,y,5+2*Math.sin(j+4*t),cyan);
      else rect(c,x,y,3,3,white)
    }
    const cx=w*.72+22*Math.sin(t*.6),cy=floor*.42;
    c.save();c.translate(cx,cy);c.rotate(-.27);
    ellipse(c,0,0,151,31,'#ffb524');ellipse(c,0,0,134,21,'#44278e');
    ellipse(c,0,0,85,85,'#ff7097');ellipse(c,-7,-13,74,68,'#ffac58');
    ellipse(c,-11,-30,65,41,'#ffe062');
    c.beginPath();c.ellipse(0,0,143,26,0,0,Math.PI);c.strokeStyle='#ffed87';c.lineWidth=10;c.stroke();
    c.restore();
    for(let j=0;j<14;j++){
      const x=w+100-((j*137+pos*.28)%(w+260));
      const h=55+Math.sin(j*1.7)*24;
      for(let k=0;k<8;k++){
        rect(c,x+k*6,floor-h+k*10,102-k*12,11,k===0?'#84f7fd':'#6752ae')
      }
    }
  }
  function gem(c,ob,x,y,t){
    const w=ob.w,h=ob.h;
    const hue=['#f33e7b','#f66922','#9532ef'][ob.variant%3];
    for(let k=0;k<13;k++){
      const span=Math.min(1,(k+1)*.14,(15-k)*.15)*w;
      rect(c,x-span-3,y-h+k*h/13,span*2+6,h/13+2,navy);
      rect(c,x-span,y-h+k*h/13+1,span*2,h/13+1,hue);
      rect(c,x-span,y-h+k*h/13+1,span*.68,h/13+1,'#ffac54')
    }
    star(c,x,y-h*.51,8+Math.sin(t*8)*3)
  }
  function mushroom(c,x,y,w,t,squish){
    c.save();c.translate(x,y+3);c.scale(w/104,squish);
    rect(c,-28,-54,56,52,navy);rect(c,-21,-48,42,45,'#ffb03a');
    rect(c,-15,-40,15,37,white);
    for(let i=0;i<2;i++){
      const pad=i?0:5;
      for(let j=0;j<12;j++){
        const r=31+Math.floor(61*Math.sqrt(1-(1-j/12)**2));
        rect(c,-r-pad,-114+j*6-pad,2*(r+pad),7+2*pad,i?(j<3?'#fb80ed':j<8?'#d036e0':'#8627d4'):navy)
      }
    }
    rect(c,-87,-48,174,6,cyan);
    for(let j=-1;j<=1;j++)star(c,j*52,-83+Math.abs(j)*13,15,j?white:yellow);
    c.restore();
    arrow(c,x,y-167+6*Math.sin(t*7),6)
  }
  function road(c,g,w,h,floor,px,pos,fraction,reduced){
    const z=g.route;
    if(!z||g.clearRoad)return;
    const time=g.stageTime+fraction,t=reduced?0:time,delta=time-z.at;
    const offset=px+g.courseStart-pos;
    const start=offset+z.from,end=offset+z.to,x=offset+z.x;
    const a=Math.max(0,start),b=Math.min(w,end);
    if(z.kind==='water'&&a<b){
      rect(c,a,floor,b-a,67,'#007ce5');rect(c,a,floor,b-a,18,'#02dbff');
      rect(c,a,floor+66,b-a,5,'#184fb1');
      for(let i=Math.floor((a-offset)/35),u=offset+i*35;u<b;u+=35,i++){
        const dy=Math.sin(t*6+i*.68)*4;
        rect(c,u,floor+dy-2,36,6,white);
        rect(c,u+9,floor+28+dy*2,22,5,'#58e7ff');
        rect(c,u,floor+49-dy,14,4,'#25beff')
      }
      if(g.jumpKind==='skip'||g.jumpKind==='water'&&g.air<.2){
        for(let i=0;i<13;i++){
          const p=(i*.39+g.air*3)%1;
          rect(c,px-85*p+Math.sin(i*8)*61,floor-97*p*(1-p)*3,8,10,i%2?white:cyan)
        }
      }
    }
    if(z.kind==='chain'||z.kind==='spring'){
      for(let index=0;index<(z.kind==='chain'?2:1);index++){
        const pad=offset+(index?z.secondX:z.padX);
        if(pad<=-210||pad>=w+220)continue;
        const squash=z.bounces===index+1?1-.66*clamp(1-Math.abs(time-z.bounceAt-.04)*6):1;
        mushroom(c,pad,floor,Math.min(157,g.speed*.15),t,squash);
        if(z.kind==='chain')star(c,pad+44,floor-141+6*Math.sin(t*7),11,index?yellow:cyan)
      }
    }
    if(z.kind==='jet'&&a<b){
      const hot=[1,8,14].includes(g.island);
      const base=hot?'#ff5426':'#007dda',spray=hot?'#ffbb12':'#20e7ff';
      rect(c,a,floor+1,b-a,25,base);rect(c,a,floor+1,b-a,8,spray);
      const startJet=x-(x-start)*.49;
      if(startJet<w+65&&startJet> -65){
        for(let i=-5;i<=5;i++){
          const h=(10-Math.abs(i))*18+15*Math.sin(t*12+i);
          rect(c,startJet+i*10,floor-h,10,h,base);
          rect(c,startJet+i*10,floor-h,8,h-22,i%3?spray:white)
        }
        arrow(c,startJet,floor-237+8*Math.sin(t*7),6)
      }
      if(z.taken&&g.jumpKind==='jet'){
        for(let i=-5;i<=5;i++){
          const p=(t*2+i*.45+3)%1;
          const ht=(g.y-8)*(1-.017*i*i);
          rect(c,px+i*9,floor-ht,10,ht,i%2?spray:base);
          rect(c,px+i*9,floor-ht*p,7,18,white);
          rect(c,px+i*(15+p*11),floor-g.y+98*p*p,8,9,i%2?spray:white)
        }
      }
    }
    if(z.kind==='cloud'){
      const left=offset+z.lip,right=offset+z.edge;
      const lift=z.taken?g.deckHeight(time):z.deck;
      const top=floor-lift;
      if(left<w&&right>0){
        const l=Math.max(-80,left),r=Math.min(w+80,right);
        for(let i=Math.max(0,Math.floor(-left/90)),u=left+i*90;u<r;u+=90){
          ellipse(c,u+43,top+22,51,27,navy);
          ellipse(c,u+43,top+21,48,23,'#8be2ff');
          ellipse(c,u+49,top+14,42,18,white)
        }
        rect(c,l,top-5,r-l,8,navy);rect(c,l,top,r-l,16,white);
        if(left> -100)arrow(c,left+29,top-55+Math.sin(t*6)*6,6)
      }
    }
    if(z.kind==='wind'||z.kind==='flight'){
      const wind=z.kind==='wind',length=Math.max(120,x-start);
      if(start<w&&x>0){
        for(let i=0;i<18;i++){
          const p=(i*.375+t*1.3)%1;
          const u=start+(i*.618%1)*length+14*Math.sin(i+6*p);
          const height=wind?247:150;
          const y=floor-g.elevation(pos+u-px)-height*p;
          c.globalAlpha=.73*(1-p);
          rect(c,u,y,6,21+i%4*6,wind?white:yellow)
        }
        c.globalAlpha=1;
        for(let j=0;j<3;j++){
          const u=start+length*(.22+.26*j);
          arrow(c,u,floor-g.elevation(pos+u-px)-53-j*8,5)
        }
      }
      if(z.taken&&time<z.last+.27){
        for(let j=0;j<7;j++){
          const p=(t*1.4+j*.44)%1;
          star(c,px-36-218*p,floor-g.y+Math.sin(j*23)*41-35,3+5*(1-p),j%2?white:yellow)
        }
      }
    }
    if(z.kind==='moon'&&a<b){
      rect(c,a,floor,b-a,14,'#5e46e0');rect(c,a,floor+3,b-a,5,cyan);
      for(let j=0;j<20;j++){
        const u=start+(j*.618%1)*(end-start);
        if(u>=0&&u<w)star(c,u,floor-36-(j*73)%274-18*Math.sin(t*2+j),4+j%6,j%3?white:yellow)
      }
    }
    if(z.kind==='high'){
      const left=offset+z.lip,right=offset+z.edge,top=floor-z.deck;
      if(left<w&&right>0){
        const l=Math.max(-20,left),r=Math.min(w+20,right);
        rect(c,l,top,r-l,31,navy);rect(c,l+2,top+4,r-l-4,9,'#feec48');
        rect(c,l+2,top+13,r-l-4,12,'#fc861b');
        for(let i=Math.max(0,Math.floor(-left/66)),u=left+i*66;u<r;u+=66){
          rect(c,u,top+5,4,22,navy);rect(c,u+9,top+6,25,5,white)
        }
        if(left> -100)arrow(c,left+29,top-55+Math.sin(t*6)*6,6)
      }
    }
    if(z.kind==='portal'){
      if(g.secret){
        rect(c,0,floor,w,h-floor+4,'#35218a');
        rect(c,0,floor,w,14,cyan);rect(c,0,floor+14,w,10,'#7c3fff');
        for(let u=offset%108;u<w;u+=108)star(c,u,floor+44,8,'#bc91fc');
        if(end<w+90)portal(c,end,floor-120,t)
      }
      if(x<w+110&&delta<.4)portal(c,x,floor-173,t)
    }
  }
  function guide(c,g,w,h,portrait){
    const z=g.route;
    if(!z||g.clearRoad||g.over)return;
    const time=g.stageTime;
    const show=z.taken
      ?time<z.end&&time<z.at+(z.kind==='portal'?5:1.55)
      :time<z.at+((z.kind==='spring'||z.kind==='chain')?.5:.03);
    if(!show)return;
    const label=hints[z.kind][z.taken?1:0];
    const n=Math.min(w,h),size=n*(portrait?.058:.048);
    const y=portrait?h*.213:h*.204;
    c.save();
    c.font=size+'px Jersey,monospace';c.textAlign='center';c.lineJoin='round';
    c.strokeStyle=navy;c.lineWidth=size*.175;c.fillStyle=z.taken?yellow:white;
    c.strokeText(label,w/2,y,w*.9);c.fillText(label,w/2,y,w*.9);
    if(!z.taken&&time<z.at-.12){
      const size=n*.245,y0=y+n*.022;
      rect(c,(w-size)/2-2,y0-2,size+4,10,navy);
      rect(c,(w-size)/2,y0,size,6,white);
      rect(c,w/2-size*.093,y0-2,size*.186,10,'#4cdd4f');
      const p=clamp(.5+(time-z.at+.42)/1.45);
      rect(c,w/2+(p-.5)*size-4,y0-5,8,16,navy);
      rect(c,w/2+(p-.5)*size-2,y0-3,4,12,yellow)
    }
    c.restore()
  }
  return {road,guide,gem,cosmos}
})();
