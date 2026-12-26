/* Pixel illustrations for the adventure, drawn in the same units as the terrain. */
const Expedition=(()=>{
  const ink='#14234e',snow='#fffef4',gold='#ffd526',orange='#f48614',aqua='#49f7ef';
  const box=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
  function block(c,x,y,w,h,col,p=4){
    box(c,x-p,y,w+2*p,h,ink);box(c,x,y-p,w,h+2*p,ink);box(c,x,y,w,h,col)
  }
  function star(c,x,y,r,col=snow){
    box(c,x-r,y-r*.2,r*2,r*.4,col);box(c,x-r*.2,y-r,r*.4,r*2,col);box(c,x-r*.47,y-r*.47,r*.94,r*.94,col)
  }
  function label(c,s,x,y,n,color=snow,limit=460){
    c.font=Math.round(n)+'px Jersey,monospace';c.lineJoin='round';c.lineWidth=Math.max(3,n*.16);
    c.textAlign='center';c.strokeStyle=ink;c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit)
  }
  const symbols={
    magnet:['1100011','1100011','2200022','2200022','2200022','0222220','0022200'],
    shield:['0111110','1111111','1122211','1122211','0112110','0011100','0001000'],
    wings:['0000011','0011111','0111110','1111100','0111110','0011000','0100000'],
    fire:['0001000','0011100','0111010','1111111','1112111','0122210','0011100'],
    slow:['1111111','0111110','0011100','0001000','0010100','0122210','1111111'],
    double:['1110010','0010101','1110010','1000101','1110010','0000000','2222222']
  };
  const fills={magnet:'#233ab8',shield:'#1682f7',wings:'#a14ef2',fire:'#ea361d',double:'#ad5714',slow:'#087f86'};
  function item(c,x,y,kind,t,high=false){
    if(kind==='coin'){
      // A bright rim and a single glint stay readable against the sky.
      const u=15+Math.round(4*Math.sin(t*5+x*.001));
      const rim=high?'#ff8b23':'#ffb400';
      box(c,x-u-5,y-12,2*u+10,24,ink);
      box(c,x-u-1,y-18,u*2+2,36,ink);
      box(c,x-u+5,y-23,u*2-10,46,ink);
      box(c,x-u,y-11,2*u,22,rim);box(c,x-u+4,y-16,u*2-8,32,rim);
      box(c,x-u+8,y-19,2*u-16,38,rim);
      box(c,x-u+4,y-11,u*2-8,22,high?'#ffda45':'#fff143');
      box(c,x-u+7,y-15,u*2-14,6,'#fff797');
      box(c,x-3,y-7,6,15,high?'#e75810':'#eb8610');
      if(high)box(c,x-8,y-2,16,6,'#e75810');
      box(c,x-u+4,y-12,6,8,snow);
      if(Math.sin(x*.006+t*3)>.91)star(c,x+u-2,y-14,9);
      return
    }
    if(kind==='gem'){
      for(let j=0;j<10;j++){
        const w=Math.min(5,3+j,10-j)*5;
        box(c,x-w-4,y-24+5*j-3,w*2+8,11,ink)
      }
      for(let j=0;j<10;j++){
        const w=Math.min(5,3+j,10-j)*5;
        box(c,x-w,y-24+5*j,w*2,5,j<3?'#acfaff':'#1785fa');
        box(c,x-w*.62,y-24+5*j,w*.81,5,j<3?snow:aqua)
      }
      star(c,x+18,y-19,9+4*Math.sin(t*7));return
    }
    block(c,x-26,y-25,52,50,fills[kind],5);
    box(c,x-24,y-25,48,4,snow);
    symbols[kind].forEach((line,j)=>{
      for(let i=0;i<7;i++)if(line[i]!=='0')box(c,x-17+i*5,y-17+j*5,5,5,line[i]==='1'?snow:gold)
    })
  }
  function horde(c,g,w,h,floor,px,pos,t){
    if(g.clearRoad)return;
    for(const p of g.loot){
      if(p.used)continue;
      const x=px+(p.pull?.x??p.x)-pos;
      if(x< -42||x>w+42)continue;
      const y=floor-(p.pull?.y??g.lootHeight(p,g.stageTime+t-g.time));
      item(c,x,y,p.kind,t,p.value===2)
    }
  }
  function pickups(c,g,px,floor,pos,t,reduced){
    if(g.clearRoad)return;
    for(const p of g.sparks){
      const f=Math.min(1,(t-p.t)/.275);
      const x=px+(p.x-pos)*.26,y=floor-p.y-f*63;
      c.save();c.globalAlpha=1-f;
      const n=reduced?1:p.gem?9:5;
      for(let j=0;j<n;j++){
        const a=j*6.283/n+.45,r=14+f*(p.gem?98:62);
        star(c,x+Math.cos(a)*r,y+Math.sin(a)*r,5+7*(1-f),j%2?snow:p.gem?aqua:gold)
      }
      c.restore()
    }
  }
  function cave(c,g,w,h,floor,pos,t,pad){
    const vault=g.treasure;
    box(c,0,-pad,w,floor+pad+75,vault?'#332573':'#213662');
    for(let i=0;i<6;i++)box(c,0,floor*(.19+i*.145),w,floor*.15,
      (vault?['#402883','#502694','#652caa','#7f44c4','#9b51ce','#b466dd']:['#283b71','#30467e','#3d5591','#4f679c','#6277ab','#8090b4'])[i]);
    for(let i=0;i<18;i++){
      const x=w+140-((pos*.18+i*283)%(w+330));
      const size=65+(i*137)%173;
      for(let k=0;k<8;k++){
        box(c,x+k*9,-pad+k*size/8,150-18*k,size/8+2,'#192559');
        box(c,x+k*9,floor-(k+1)*size/9,150-18*k,size/9+2,'#432a89')
      }
      star(c,x+31,floor*.36+(i*83)%(floor*.5),5+3*Math.sin(t*4+i),vault?gold:aqua)
    }
    if(vault)for(let i=0;i<8;i++){
      const x=w+90-((pos*.42+i*277)%(w+160));
      block(c,x-37,floor-58,74,55,orange);box(c,x-37,floor-38,74,7,gold);
      box(c,x-8,floor-39,16,19,ink);star(c,x+23,floor-62,11,gold)
    }
  }
  function deck(c,g,z,a,b,top,offset,t,w,px,floor){
    const kind=z.kind,liquid=kind==='turtle'||kind==='wave',ice=kind==='ice';
    const palm=kind==='palm',rail=kind==='cart'||kind==='train';
    const color=palm?'#37cc48':liquid?'#18ba83':ice?'#61e7fa':rail?'#5485c0':kind==='vault'?gold:g.form.crest;
    const left=Math.max(a,-100),right=Math.min(b,w+100);
    if(right<=left)return;
    block(c,left,top+3,right-left,23,color,4);
    box(c,left,top+3,right-left,6,palm?'#bcff41':snow);
    box(c,left+4,top+20,right-left-8,6,rail?'#263861':'#17365885');
    const pitch=palm?120:rail?90:78;
    for(let x=a+Math.max(0,Math.floor((-150-a)/pitch))*pitch;x<b&&x<w+100;x+=pitch){
      const size=Math.min(b-x,pitch);
      if(size<12)continue;
      if(palm){
        box(c,x+2,top+27,size-4,9,ink);box(c,x+10,top+27,size*.51,13,'#0b8050');
        box(c,x+22,top+27,size*.29,20,'#069d41');box(c,x+6,top+12,size*.37,5,'#caff41')
      }else if(liquid){
        block(c,x+6,top+25,size-12,16,'#097c70',3);box(c,x+13,top+11,16,9,'#73f335')
      }else if(rail){
        box(c,x+8,top+9,9,13,ink);
        if(kind==='train'){
          block(c,x+1,top+26,size-3,35,'#d34036',3);
          box(c,x+11,top+30,size-23,19,aqua);box(c,x+19,top+30,9,19,snow)
        }else box(c,x+8,top+26,26,12,'#854336')
      }else{
        box(c,x,top+9,4,12,ink);box(c,x+8,top+13,size*.32,4,snow);
        if(ice||kind==='ruin'){
          const fall=Math.min(1,Math.max(0,(px-x)/265));
          for(let j=1;j<=3;j++)box(c,x+6*j,top+6*j,7,7,ink);
          if(fall)box(c,x+12,top+25+fall*111,28,12,color)
        }
      }
    }
    if(liquid&&b<w+15&&b>0){
      block(c,b-30,top+7,51,29,'#7ce554');
      box(c,b-3,top+10,8,12,ink);box(c,b+5,top+28,18,4,ink)
    }
    if(kind==='balloon'){
      for(let x=a+66;x<b;x+=183){
        if(x< -100||x>w+100)continue;
        for(let i=0;i<6;i++){
          box(c,x-41+i*5,top+27+i*8,82-i*10,8,ink);
          box(c,x-36+i*5,top+27+i*8,72-i*10,8,'#ff4962');box(c,x-6,top+27+i*8,12,8,gold)
        }
        block(c,x-13,top+80,26,11,orange,3)
      }
    }
    if(a> -20&&a<w){
      for(let j=-3;j<=3;j++)box(c,a+24+j*6,top-46+Math.abs(j)*6,6,13,ink);
      for(let j=-3;j<=3;j++)box(c,a+25+j*6,top-44+Math.abs(j)*6,5,8,gold)
    }
  }
  function path(c,g,w,h,floor,px,pos,t){
    const z=g.trail;
    if(!z||g.clearRoad)return;
    const top=floor-Adventure.lift(z,g.stageTime+t-g.time),offset=px+g.courseStart-pos;
    if(z.kind==='lava'||z.kind==='wave'||z.kind==='turtle'){
      const hot=z.kind==='lava';
      const depth=hot?(g.stageTime-z.at)*1.1:0;
      box(c,0,floor-depth+6,w,55+depth,hot?'#ed3d13':'#197be0');
      for(let i=offset%57;i<w;i+=57){
        box(c,i,floor+Math.sin(i*.03+5*t)*5-depth,57,9,hot?gold:aqua);
        box(c,i+14,floor+28,27,5,hot?orange:snow)
      }
    }
    if(z.kind==='wave'||z.kind==='turtle'){
      for(let i=0;i<16;i++){
        const x=px*.47+19*Math.sin(t*3+i*.3);
        box(c,0,floor-i*14,x,15,'#027be9');box(c,x-20,floor-i*14,25,15,aqua)
      }
      for(let i=0;i<8;i++)box(c,i*13-10,floor-218+Math.abs(i-4)*7,18,20,snow)
    }
    c.save();
    if(!g.upper)c.globalAlpha=.96;
    for(const span of z.ledges){
      let left=span.left+offset;
      if(z.kind==='ice'||z.kind==='ruin')left=Math.max(left,px-84);
      deck(c,g,z,left,span.right+offset,top,offset,t,w,px,floor)
    }
    c.restore();
    if(z.kind==='hunt'||z.kind==='turtle')monster(c,16,floor-72,.69,0,t,false,true);
  }
  const skins=['#35ba59','#e74631','#a744db','#ed465e','#f99716','#b944d0','#31bf9c','#57bddb','#bd6833','#4775d6',
    '#ba54d7','#df6c35','#4256b6','#fb77ab','#e4351c','#8965ff','#147fa2','#8029ae','#3362d9','#7042db'];
  function monster(c,x,y,scale,i,t,flash,mirror=false){
    c.save();c.translate(x,y+5*Math.sin(t*5));c.scale(scale*(mirror?-1:1),scale);
    const color=flash?snow:skins[i],accent=flash?snow:Nyd.islands[i].trim;
    const B=(x,y,w,h,col=color,p=5)=>block(c,x,y,w,h,col,p);
    const R=(x,y,w,h,col)=>box(c,x,y,w,h,col);
    const j=Math.round(6*Math.sin(t*8));
    // Each guardian has a different silhouette, crest, jaw or set of limbs.
    if(i===0||i===8){
      for(let k=0;k<6;k++){
        B(40+k*9,-3+k*4-j,18,44-k*6,k%2?accent:color,3);
        R(44+k*9,k*4-j,8,7,'#90ff7b')
      }
      B(6,23,48,53);B(5,60,53,24,accent,4);
      B(-28,53,21,24,accent,4);R(12,65,8,12,snow);R(25,65,8,12,snow)
    }
    if([4,5,10,17].includes(i)){
      for(let a=-2;a<=2;a++)for(let k=0;k<6;k++){
        const dx=a*28+14*Math.sin(k*1.1+t*5+a);
        B(dx-12,23+k*11+Math.abs(a)*j*.5,19,14,color,4);R(dx-7,30+k*11+Math.abs(a)*j*.5,9,6,accent)
      }
      if(i===4){
        for(let k=0;k<=9;k++)B(71+33*Math.sin(k*.47),45-k*15,14,15,color,3);
        B(5,-112,41,20,accent)
      }
    }
    if([14,18,19].includes(i)){
      for(let k=0;k<7;k++){
        B(27+k*14,-28-k*8+j,20,86-k*6,k%2?accent:color,4);
        B(25+k*13,12+k*5,17,13,ink,2)
      }
    }
    if([1,3,6,9,11,15,16].includes(i)){
      B(-81,-9+j,34,65,accent);B(42,1-j,46,54,accent);
      B(-92,28+j,49,32);B(54,41-j,43,32)
    }
    B(-48,-53,93,105);B(-56,-39,109,77);
    R(-48,11,96,28,Nyd.islands[i].shade);R(-38,-51,62,7,accent);
    if([2,5,13,17].includes(i)){
      B(-29,-77,59,25);R(-28,-53,57,12,color);
      if(i===2)for(let k=0;k<7;k++)B(38+Math.sin(k*1.2+t*3)*16,25+k*10,26,15,accent,3)
    }
    if([3,6,9,12,16].includes(i)){
      B(-65,-57,130,22,i===12?ink:color);
      B(-43,-79,84,21,i===12?ink:accent);
      if(i===12){R(-19,-76,28,21,snow);R(-14,-71,6,6,ink);R(-2,-71,6,6,ink)}
      else B(-14,-91,25,48,gold)
    }else if([7,8,14,18,19].includes(i)){
      for(let side of [-1,1])for(let n=0;n<6;n++)B(side*(37+6*n)-10,-52-8*n,23-3*n,14,accent,3)
    }else{
      for(let n=-2;n<=2;n++){
        const v=10+((i+n*7+24)%3)*9;
        B(n*19-7,-50-v,14,v,i===0?'#64ee43':accent,3)
      }
    }
    if([0,8,14,19].includes(i)){
      B(-97,-3,109,38);R(-90,21,74,7,accent);R(-85,6,10,9,ink);R(-68,6,9,9,ink);
      B(-87,45+j,96,20,accent);R(-82,37,93,10+j,ink);
      for(let k=0;k<4;k++)R(-81+k*21,34,11,11,snow)
    }else if(i===18){
      B(-99,2,70,23,gold);B(-88,25,42,12,orange)
    }else{
      B(-34,10,65,28,ink,3);R(-25,29,44,7,'#f64a69');
      for(const q of [-26,10])R(q,11,12,13,snow);
      if(i===7)for(const q of [-45,24])B(q,14,16,56,snow,4)
    }
    if(i===17||i===11){
      B(-29,-37,54,39,snow);B(-25,-29,26,26,i===17?'#d82c54':ink,3);R(-21,-25,8,8,snow)
    }else for(const a of [-1,1]){
      const ex=a*24-16;
      B(ex,-26,31,22,i===16?aqua:snow,3);R(ex+5,-22,13,17,ink);R(ex+6,-20,5,5,'#ffb12b');
      for(let k=0;k<4;k++)R(ex+k*8,-37+(a<0?k:3-k)*4,10,9,ink)
    }
    if(i===12)B(9,-31,30,26,ink);
    if([10,13,15].includes(i))for(let k=-1;k<=1;k++)star(c,32*k,-51-7*(1-Math.abs(k)),9,accent);
    c.restore()
  }
  function boss(c,g,w,h,floor,px,t){
    const b=g.boss;
    if(!g.activeBoss||!b)return;
    const n=Math.min(w,h),age=b.defeated?t-b.defeated:0;
    if(age>1.3)return;
    const since=b.impact<0?10:t-b.impact;
    let x=w-n*.19+Math.max(0,100.8-g.stageTime)*n*.5;
    const y=floor-n*.419+age*age*230;
    const charge=g.obstacles.find(o=>o.bossShot&&!o.passed&&o.at-t<1.12);
    if(charge){
      for(let i=0;i<5;i++){
        const p=(i/5+t*3)%1;
        star(c,x-85*p,y+55*p,9*(1-p)+2,gold)
      }
    }
    if(since<.34){
      const f=since/.34;
      for(let i=0;i<6;i++){
        const u=Math.max(0,f-i*.043);
        star(c,px+(x-px)*u,(floor-90)*(1-u)+y*u,17-i*2,i%2?gold:snow)
      }
    }
    c.save();c.globalAlpha=Math.max(0,1-age*.83);
    monster(c,x+(since<.45?Math.sin(since*54)*10:0),y,n*.00117,g.island,t,since>.26&&since<.46);
    c.restore();
    if(age)for(let j=0;j<20;j++){
      const a=j*2.35,v=Math.min(age,1)*145;
      star(c,x+Math.cos(a)*v,y+Math.sin(a)*v,12*(1-age*.72),j%2?snow:gold)
    }
  }
  function equipment(c,x,y,k,i,t,air){
    if(!(i>=0))return;
    c.save();c.translate(x,y);c.scale(k,k);
    if(i===0){
      c.translate(0,9);
      block(c,-32,-132,78,27,'#d69138');block(c,-47,-111,114,10,'#ffc252');
      box(c,-27,-119,72,8,'#773d2b');box(c,-22,-130,34,5,'#fff093')
    }else if(i===1){
      block(c,-14,-87,86,9,ink,2);
      for(let j=0;j<2;j++){block(c,2+j*38,-83,27,19,'#162150');box(c,5+j*38,-80,15,6,aqua)}
    }else if(i===2){
      block(c,-34,-105,92,12,'#ff2821',3);
      for(let j=0;j<7;j++)box(c,-34-9*j,-105+Math.sin(j*.63+t*9)*7,11,12,'#ff3124')
    }else if(i===3){
      if(air)for(let j=0;j<7;j++)star(c,-60-j*14,-26+24*Math.sin(j+t*8),4+(j%3)*3,j%2?gold:snow)
    }else if(i===4){
      const v=-124+10*Math.sin(t*5);
      block(c,-118,v,42,31,'#03e699',3);block(c,-101,v-9,28,20,'#4fedaf',3);
      box(c,-84,v-2,6,8,ink);block(c,-137,v-8*Math.sin(t*15),21,13,'#ffba3a',3)
    }else if(i===5){
      for(let j=0;j<3;j++){block(c,-43+j*14,-61+j*9,37,24,gold,3);box(c,-37+j*14,-58+j*9,20,5,snow)}
    }else if(i===6){
      for(let j=-1;j<=1;j++)block(c,10+j*19,-138+7*Math.abs(j),13,30,gold,3);
      block(c,-16,-116,64,11,'#cc7aff',3);
      for(let j=0;j<7;j++)star(c,85*Math.cos(t*2+j),-64+76*Math.sin(t*2+j),6,j%2?'#c86aff':aqua)
    }
    c.restore()
  }
  function ride(c,g,px,y,k,t,air){
    if(g.active('fire')||g.active('shield')||g.active('grace')){
      c.save();c.globalAlpha=.72;c.strokeStyle=g.active('fire')?'#ff6023':aqua;
      c.lineWidth=7;c.beginPath();c.arc(px,y-61,92,0,Math.PI*2);c.stroke();c.restore()
    }
    if(g.active('wings')){
      for(let i=0;i<4;i++)block(c,px-68-i*10,y-94-i*9+10*Math.sin(t*9),26,14,snow,2)
    }
    if(g.upper?.kind==='cart'){
      block(c,px-58,y-43,112,29,'#668ac1');box(c,px-54,y-38,102,7,aqua);
      for(const dx of [-38,33])block(c,px+dx,y-14,16,13,'#96b1dc',3)
    }
    if(g.upper?.kind==='eagle'){
      block(c,px-63,y-23,125,24,'#854231');
      for(let j=0;j<5;j++)block(c,px-j*15,y-17-j*(6+4*Math.sin(t*8)),20,16,'#e68a40',2);
      block(c,px+44,y-35,31,25,snow,3);box(c,px+68,y-27,5,5,ink);box(c,px+76,y-20,14,8,gold)
    }
    equipment(c,px,y,k,g.gear,t,air)
  }
  function hud(c,g,w,h,portrait){
    if(g.sequence||g.over||g.waiting||g.go)return;
    const n=Math.min(w,h),sz=n*(portrait?.053:.045),t=g.time;
    const z=g.trail,life=g.boss;
    const center=w*.5,top=h*(portrait?.226:.207);
    if(g.activeBoss&&life.hp){
      label(c,life.name,center,top,sz*1.14,snow,w*.72);
      if(g.stageTime<102.4)label(c,'Schiva per contrattaccare!',center,top+sz*1.63,sz*.9,gold);
      const q=n*.44/life.max;
      for(let j=0;j<life.max;j++)block(c,center-n*.22+j*q,top+10,q-6,11,j<life.hp?'#fe344d':'#394566',3)
    }else if(g.treasure){
      label(c,'Grotta del tesoro  ·  '+Math.ceil(55-g.stageTime),w*.5,top,sz*1.1,gold)
    }else if(z&&g.stageTime<z.at+1.25&&!g.route){
      label(c,Adventure.titles[z.kind],center,top,sz*1.12,snow,w*.86)
    }
    const active=Object.entries(Adventure.powers).filter(([id])=>g.active(id));
    const message=g.toast?.end>t?g.toast.label:active.map(([id,[name]])=>name+(id==='shield'?'':' '+Math.ceil(g.effects[id]-t)+'s')).join(' · ');
    const y=h*(portrait?.804:.882);
    // Gold and gems stay in a fixed position, well outside the jump arc.
    c.save();c.translate(portrait?center:w*.152,y);c.scale(n/740,n/740);
    const pulse=1+.22*Math.max(0,1-(t-g.lastCoin)/.19);
    c.save();c.translate(-165,-12);c.scale(pulse,pulse);item(c,0,0,'coin',0);c.restore();
    label(c,String(g.coins),-93,2,49,gold,92);
    box(c,-10,-28,3,33,'#5274a4');
    for(let i=0;i<3;i++){
      const x=42+i*56;
      c.save();c.translate(x,-11);c.scale(.74,.74);
      if(i<g.diamonds)item(c,0,0,'gem',t);
      else{
        for(let j=0;j<9;j++){
          const r=Math.min(5,3+j,9-j)*5;
          box(c,-r,j*5-22,r*2,5,'#79a0cd');
          if(r>7&&j>0&&j<7)box(c,-r+6,j*5-22,2*r-12,5,'#294470')
        }
      }
      c.restore()
    }
    c.restore();
    let status=message;
    if(!status&&g.combo>=3)status='Perfetti ×'+g.combo;
    if(status)label(c,status,portrait?center:w*.837,portrait?h*.321:y,sz*.92,snow,w*(portrait?.88:.268));
    const rival=g.friends.find(f=>f.m>g.meters&&f.m-g.meters<35);
    if(rival&&!g.activeBoss&&!g.route&&!status){
      const x=Math.min(w-112,w*.26+(rival.m-g.meters)*.018*w);
      label(c,rival.name+' · '+rival.m+' m',x,h*.34,sz,gold,235)
    }
    if(!g.completed&&portrait){
      const len=w*.73,left=(w-len)*.5,line=h*.825;
      box(c,left,line,len,7,'#405b89');box(c,left,line,len*g.stageTime/120,7,'#42eecf');
      for(const f of [0,.5,1])block(c,left+len*f-6,line-3,12,12,f*120<=g.stageTime?gold:'#a9c8f3',2)
    }
  }
  return {item,pickups,cave,path,horde,boss,ride,hud,equipment,monster}
})();
