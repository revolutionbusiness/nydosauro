/* Side-scrolling renderer. Sprites and collision logic share a world coordinate system. */
const View=(()=>{
  const {set,gradient,p,line,oval,at,shine,glow,shadow,gem,fruit,egg,dino,ink,gold,white}=Art;
  const {terrain,obstacle,bush,flower,corner,palm,leaf,plant}=WorldArt;
  const canvas=document.getElementById('world');
  const c=canvas.getContext('2d',{alpha:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes=new Map();
  let width,height,floor,px,scale,dpr,portrait=false;
  let previous=0,current=0,fade=1,ground=null,groundStage=-1,stageStart=0,previousStart=0;
  let particles=[],popups=[],shake=0;
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  function backdrop(i){
    if(i<0||i>=Nyd.islands.length)return;
    if(!scenes.has(i)){
      const img=new Image();
      img.decoding='async';
      img.src='assets/'+Nyd.islands[i].bg+'.webp';
      scenes.set(i,img)
    }
    return scenes.get(i)
  }
  backdrop(0);
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    dpr=Math.min(window.devicePixelRatio||1,1.65,Math.sqrt(1750000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    portrait=w<=h;
    scale=Math.min(h/650,w/686);
    width=w/scale;height=h/scale;
    floor=height*(portrait?.69:.727);
    px=Math.min(width*.225,315);
    set(c);
  }
  function wordmark(){
    const box=document.getElementById('logo');
    box.width=2160;box.height=570;
    const g=box.getContext('2d');
    g.scale(2,2);set(g);
    const word='NYDOSAURO';
    const letters=[...word].map((letter,i)=>{
      const r=(i-4)/4;
      return {letter,x:540+110.5*(i-4)+[0,2,4,9,6,-6,-8,-6,-2][i],y:193+33*r*r+[3,3,3,-2,0,-1,5,4,0][i],
        angle:r*.115+[.005,-.05,-.018,.034,-.04,.02,-.018,.025,0][i],s:1+Math.abs(r)*.11};
    });
    function batch(y,fill,outline,sw){
      for(const l of letters)at(l.x,l.y+y,.936,l.angle,()=>{
        g.font='400 172px Lilita, sans-serif';g.textAlign='center';g.textBaseline='alphabetic';
        if(outline){g.strokeStyle=outline;g.lineWidth=sw;g.strokeText(l.letter,0,0)}
        if(fill){g.fillStyle=Array.isArray(fill)?gradient(-132,0,...fill):fill;g.fillText(l.letter,0,0)}
      },l.s*1.12)
    }
    // Continuous outline for the whole arch, then a short bevel on each glyph.
    for(let i=27;i>=0;i-=3)batch(i,'#09233a','#09233a',32);
    batch(21,'#8e3e1a','#8e3e1a',11);
    batch(13,'#ea6c12','#ea6c12',10);
    batch(5,'#fff6b8','#572822',10);
    batch(-1,'#fff7aa','#fffaaf',2);
    batch(3,['#fffbb0','#ffe951','#ffcf1c','#ff9d02'],null);
    for(const l of letters){
      if(['N','D','A','R'].includes(l.letter))shine(l.x-33,l.y-118*l.s,6.7,white);
    }
    shine(135,53,18);shine(912,67,13);shine(796,217,14);
    set(c);
  }
  function portraitDino(id,level){
    const target=document.getElementById(id);
    const g=target.getContext('2d'), w=target.width,h=target.height;
    g.clearRect(0,0,w,h);
    set(g);
    const f=Nyd.forms[level];
    const factor=Math.min(w/(157+level*4),h/(level===39?266:level<1?118:155+level*2));
    dino(w*(.53+.068*level/39),h-6*factor,factor,f.stage,.2,0,0,'idle',f.elite);
    set(c);
  }
  function reset(){
    particles=[];popups=[];shake=0;
    previous=0;current=0;stageStart=0;fade=1;
    backdrop(0);backdrop(1);
  }
  function spawn(kind,x,y,amount,color){
    if(reduced)return;
    for(let j=0;j<amount;j++){
      const angle=Math.random()*Math.PI*2;
      const duration=.24+Math.random()*.46;
      particles.push({x,y,vx:Math.cos(angle)*(40+Math.random()*180)-70,vy:kind==='dust'?-Math.random()*84:Math.sin(angle)*160-58,
        life:duration,duration,r:3+Math.random()*7,kind,color:j%3===0?white:color});
    }
  }
  function pop(label,x,y,color=white){popups.push({label,x,y,life:.84,color})}
  function effect(type,game,arg,val){
    const y=floor-game.y;
    if(type==='transform'){popups=[];particles=[];shake=0}
    if(type==='evolve'&&!game.form.elite)backdrop(game.island+1);
    if(type==='resume')spawn('spark',px,y-50,12,gold);
    if(type==='block'||type==='end'){
      shake=reduced?0:.28;
      spawn('spark',px+31,y-32,26,type==='block'?'#69efff':'#fc8651');
    }
    if(type==='guard')spawn('spark',px,y-60,18,'#60fffe');
    if(type==='take'){
      const u=px+arg.x-game.pos,v=floor-arg.y;
      spawn('spark',u,v,arg.type==='gem'?5:15,'#ffde45');
      if(arg.type!=='gem')pop('+'+val+' XP',px+124,y-149,'#ffee57');
    }
    if(type==='land'||type==='jump')spawn('dust',px-10,y-2,7,'#ffecbe');
  }
  function skyImage(i,pos,alpha){
    const img=backdrop(i);
    if(!img?.naturalWidth)return;
    const dh=floor/.88, dw=Math.max(width,dh*1.93);
    let shift=portrait?dw*(i===0?.675:.29):Math.max(0,(dw-width)*.48);
    shift+=pos*(portrait?.114:.073);
    const start=Math.floor(shift/dw);
    c.save();c.globalAlpha=alpha;
    for(let j=start;j<start+2;j++){
      const x=j*dw-shift;
      if(x>=width)break;
      c.save();c.translate(x+(j%2?dw:0),0);c.scale(j%2?-1:1,1);
      c.drawImage(img,-1,0,dw+2,dh);
      c.restore()
    }
    c.restore()
  }
  function background(stage,pos,t,dt,home){
    c.fillStyle='#82d5f7';c.fillRect(0,0,width,height);
    if(stage!==current && backdrop(stage).naturalWidth){
      previous=current;current=stage;fade=0;previousStart=stageStart;stageStart=pos;
      for(const key of scenes.keys())if(key!==0&&key!==previous&&Math.abs(key-current)>1)scenes.delete(key)
    }
    fade=clamp(fade+dt*1.25,0,1);
    if(fade<1)skyImage(previous,pos-previousStart,1);
    skyImage(current,pos-stageStart,fade);
    if(portrait){
      c.fillStyle=gradient(floor*.6,floor,'#fff0','#ecffff39');c.fillRect(0,floor*.6,width,floor*.4)
    }
    const f=Nyd.islands[stage];
    // Motes move faster than the horizon but slower than the ground.
    const stars=stage>=14||[2,5,7,10].includes(stage);
    for(let j=1;j<=32;j++){
      const u=(j*337-pos*(.18+(j%5)*.045)-t*(4+j%3))%(width+22);
      const x=(u<0?u+width+22:u)-11;
      const y=floor*(.085+.86*((j*753%113)/113))+Math.sin(t*1.6+j)*13;
      const r=(1+Math.sin(j+t*2))*1.65;
      c.globalAlpha=.68;
      if(stars||j%3===0)shine(x,y,r+2,j%2?'#ffffff':f.trim);
      else oval(x,y,r*1.6,r*.57,stage===3?'#ffcadd':j%4===0?'#d3fa66':'#ffffc6',null,0,j+t)
    }
    c.globalAlpha=1;
    if(home||stage===0||[1,6,12].includes(stage)){
      if(home){
        palm(6,floor,portrait?.69:.91,-1,t);
        palm(width-4,floor,portrait?.65:.83,1,t+.6);
      }else{
        const repeat=1240;
        for(let x=-(pos*.31)%repeat;x<width+180;x+=repeat){
          if(x<px+130&&x>px-110)c.globalAlpha=.48;
          palm(x,floor,.6,1,t);c.globalAlpha=1
        }
      }
    }
    if(fade===1&&previous!==current)previous=current;
    c.fillStyle=gradient(floor,height,'#19699a','#11284e','#0b162a');c.fillRect(0,floor,width,height-floor)
  }
  // Rasterize repeated scenery once so scrolling only needs image blits.
  const tiles=new Map();
  function sprite(id,x,y,w,h,paint){
    let img=tiles.get(id);
    if(!img){
      img=document.createElement('canvas');
      img.width=w*1.5;img.height=h*1.5;
      const g=img.getContext('2d');g.scale(1.5,1.5);set(g);
      paint();set(c);tiles.set(id,img)
    }
    c.drawImage(img,x,y,w,h)
  }
  function groundPaint(f,pos,holes,home,t){
    if(!ground||groundStage!==f.stage){ground=terrain(f);groundStage=f.stage;set(c)}
    c.save();c.beginPath();
    let left=0;
    for(const h of holes){
      c.rect(left,0,h.x-h.w-left,height);
      left=h.x+h.w;
    }
    c.rect(left,0,width-left,height);c.clip();
    c.fillStyle='#0a223e';c.fillRect(0,floor+31,width,height);
    const lush=[0,1,3,5,6,9,10,12,13,19].includes(f.stage);
    for(let j=0;j<2;j++){
      const period=j?520:385;
      const start=-((pos*(j?.76:.53)+j*180)%period);
      for(let x=start;x<width+120;x+=period){
        if(x< -124)continue;
        sprite('green'+f.stage+'-'+j,x-80,floor-90,208,120,()=>{
          if(!lush){
            for(let q=0;q<5;q++)leaf(80+12*q,106,.24+.35*(q%3),-.8+q*.5,f.grass,f.shade)
          }else{
            bush(80,104,j?.38:.63,j?.1:-.2);
            if(f.stage===3||j)flower(91,78,.52,j?'#ff536b':'#ffc53f');
          }
        });
      }
    }
    for(let x=-(pos%960);x<width;x+=960)c.drawImage(ground,x-.4,floor-18,960.9,410);
    c.restore();
    // Lush near-camera leaves frame the menu, then scroll along with the player.
    if(home){
      for(const dir of [1,-1]){
        const x=dir>0?0:width;
        const sz=portrait?1.06:1.13;
        at(x,height,dir*sz,.015*Math.sin(t*2),()=>{
          bush(0,0,2.06,.61,true);bush(134,20,1.3,0,true);
          flower(88,-62,1.6);flower(128,-46,.78,'#ffc038');
          leaf(4,40,2.05,.95,'#0e8a72','#045167',true);
        },sz);
        corner(x,0,portrait?.97:.91,t,dir);
      }
    }else if(lush){
      for(let x=-(pos*1.24)%440;x<width+130;x+=440)
        if(x>-115)sprite('front',x-115,height-106,230,110,()=>bush(115,120,1.08,-.42))
    }
  }
  function effects(dt,t){
    for(let i=particles.length-1;i>=0;i--){
      const b=particles[i];b.life-=dt;
      if(b.life<=0){particles.splice(i,1);continue}
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=dt*240;
      c.globalAlpha=b.life/b.duration;
      if(b.kind==='dust')oval(b.x,b.y,b.r*1.3,b.r,b.color);
      else shine(b.x,b.y,b.r,b.color)
    }
    for(let i=popups.length-1;i>=0;i--){
      const q=popups[i];q.life-=dt;q.y-=dt*65;
      if(q.life<=0){popups.splice(i,1);continue}
      c.globalAlpha=clamp(q.life*4,0,1);
      c.font='30px Lilita';c.textAlign='center';c.lineWidth=7;c.strokeStyle=ink;c.fillStyle=q.color;
      c.strokeText(q.label,q.x,q.y);c.fillText(q.label,q.x,q.y)
    }
    c.globalAlpha=1;
  }
  function opening(save,t){
    const l=save.best.level,form=Nyd.forms[l];
    const x=width*(portrait?.243+.068*l/39:.223),y=floor+2;
    const size=(portrait?1.57:1.55)/(1+l*.009);
    shadow(x-8,y,86*size);
    dino(x,y,size,form.stage,t,0,0,'idle',form.elite);
    const ox=width*(portrait?.78:.785);
    at(ox,y,portrait?1.34:1.39,0,()=>plant(t));
    const gap=Math.min(width*.064,80);
    for(let j=-2;j<=2;j++){
      const gx=width*.505+j*gap;
      const arcHeight=portrait?Math.min(350,height*.30):196;
      const gy=floor-arcHeight+(.98-Math.cos(j*.7))*(portrait?85:64);
      gem(gx,gy+4*Math.sin(t*3+j*.8),portrait?23:19,t+j);
    }
  }
  // Only the moving body is lit. Preserve its alpha so the scenery stays visible.
  let aura;
  function luminousDino(x,y,size,age,t,energy){
    if(!aura){
      aura=document.createElement('canvas');aura.width=aura.height=768;
    }
    const g=aura.getContext('2d');
    g.clearRect(0,0,768,768);
    g.save();set(g);
    dino(450,650,2.4,0,t,0,0,'idle',false,age);
    if(energy>0){
      g.globalCompositeOperation='source-atop';
      g.globalAlpha=energy;
      const light=g.createLinearGradient(0,80,0,660);
      light.addColorStop(0,'#ccffff');light.addColorStop(.58,'#ffffff');light.addColorStop(1,'#b3edff');
      g.fillStyle=light;g.fillRect(0,0,768,768)
    }
    g.restore();set(c);
    const k=size/2.4;
    c.drawImage(aura,x-450*k,y-650*k,768*k,768*k);
  }
  function transform(game,t){
    const u=1-game.morph/Nyd.TRANSFORM;
    const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
    const ease=smooth(u/.19)*smooth((1-u)/.16);
    const charge=smooth((u-.14)/.46),reveal=smooth((u-.6)/.22);
    const grow=smooth((u-.18)/.5),l=game.origin+grow;
    const f=Nyd.forms[game.origin+1],gate=!f.elite;
    const light=smooth((u-.12)/.25)*smooth((.755-u)/.125);
    const energy=light*(reduced?.42:.87-.12*Math.cos((u-.22)*Math.PI*10));
    const n=Math.min(width,height),cx=width/2,cy=height*.5;
    const radius=Math.min(n*.35,height*.215);
    const size=(portrait?.99:.86)/(1+l*.0043);
    const tall=Math.min(203,112+l*3.1+16*Math.min(1,l))+20*clamp(l-37,0,1)+27*clamp(l-38,0,1);
    const zoom=Math.min(radius*1.78/(148+l*3.2),radius*1.6/tall);
    const bounce=reduced?0:.1*Math.sin(reveal*Math.PI)-.055*light*Math.cos(u*22);
    const factor=size+(zoom*(1+bounce)-size)*ease;
    const x=px+(cx+(7+l*.68)*factor-px)*ease;
    const base=floor-game.y+2;
    const y=base+(cy+tall*.5*factor-base)*ease;
    const spin=reduced?0:2*u+charge*1.4+reveal*.45;
    c.save();
    c.fillStyle='rgba(4,21,52,'+.8*ease+')';c.fillRect(0,0,width,height);
    c.globalAlpha=ease;
    glow(cx,cy,radius*1.75,'#5eefffee');
    c.globalAlpha=ease*reveal;glow(cx,cy,radius*1.75,'#ffcd52ff');c.globalAlpha=ease;
    // A fan of soft light behind the face and the tips of the wings.
    c.save();c.translate(cx,cy);c.rotate(spin*.18);
    const rays=c.createRadialGradient(0,0,radius*.32,0,0,radius*1.54);
    rays.addColorStop(0,'#fffbe88a');rays.addColorStop(1,'#fff5b900');
    c.fillStyle=rays;
    for(let i=0;i<16;i++){
      c.rotate(Math.PI/8);
      c.beginPath();c.moveTo(0,0);c.lineTo(-radius*.13,-radius*1.54);
      c.lineTo(radius*.13,-radius*1.54);c.fill();
    }
    c.restore();
    // Two arcs circle the edges. Their tails stay behind the character.
    for(let i=0;i<2;i++){
      const a=i*Math.PI+spin*2.9,r=radius*(1.02-.42*charge+.5*reveal);
      for(let j=0;j<10;j++){
        c.globalAlpha=ease*(1-j/10)*.91;c.lineWidth=n*(.008-j*.0007);
        c.strokeStyle=reveal>.35?'#ffe89a':'#a2fbff';c.beginPath();
        c.arc(cx,cy,r,a-.205*(j+1),a-.205*j);c.stroke()
      }
      c.globalAlpha=ease;
      shine(cx+r*Math.cos(a),cy+r*Math.sin(a),n*.034,white)
    }
    for(let i=0;i<26;i++){
      const a=i*2.4+spin*.57,d=radius*(1.02+.14*(i%3)+reveal*(i%4)*.1);
      const h=5+4*Math.sin(spin*4+i);
      shine(cx+d*Math.cos(a),cy+d*Math.sin(a),h,i%2?gold:white)
    }
    c.globalAlpha=1;
    shadow(x,y+3,56+radius*.42*ease);
    luminousDino(x,y,factor,l,t+u*Nyd.TRANSFORM,energy);
    if(u>.6&&!reduced&&reveal<1){
      c.globalAlpha=Math.sin(reveal*Math.PI)*.82;
      const r=radius*(.75+reveal*.93);
      oval(cx,cy,r,r,null,'#fffaca',n*.012*(1-reveal));
    }
    c.globalAlpha=ease;c.textAlign='center';c.lineJoin='round';
    function title(msg,y,s,color){
      c.font=s+'px Lilita';c.lineWidth=s*.17;c.strokeStyle=ink;c.fillStyle=color;
      c.strokeText(msg,cx,y,width*.92);c.fillText(msg,cx,y,width*.92)
    }
    const above=cy-radius*1.27,below=cy+radius*1.39;
    const heading=gate?'SCENARIO '+f.stage+' COMPLETATO':'EVOLUZIONE';
    title(heading,above,n*(height>width*1.35?.084:.07)*(1+bounce),gold);
    c.globalAlpha=ease*smooth((u-.64)/.08);
    title('LV '+(f.level+1)+' · '+f.trait,below,n*.055,white);
    title(gate?f.place:Nyd.power(f.level),below+n*.063,n*.039,'#a5f8ff');
    c.restore()
  }
  function playScene(game,mode,t,death,dt,pos){
    const visible=game.obstacles.filter(o=>o.x-pos>-px-160&&o.x-pos<width-px+180);
    groundPaint(game.form,pos,visible.filter(o=>o.type==='bridge').map(o=>({x:px+o.x-pos,w:o.w})),false,t);
    for(const ob of visible)obstacle(ob,px+ob.x-pos,floor+1,1,t+ob.seed,game.speed,game.form,ob.x-pos);
    for(const item of game.loot){
      const x=px+item.x-pos;
      if(x<-38||x>width+38)continue;
      const y=floor-item.y+Math.sin(t*4+item.offset)*3.2;
      if(item.type==='gem')sprite(portrait?'gemP':'gemL',x-38,y-38,76,76,()=>gem(38,38,portrait?19:16,0));
      else at(x,y,1.08,.1*Math.sin(t*3),()=>item.type==='fruit'?fruit(t):egg())
    }
    if(game.morph){transform(game,t);return}
    const hit=mode==='hit'||mode==='over',pit=game.hit==='bridge';
    const y=floor-game.y+(hit?(pit?470*death*death:-Math.sin(Math.PI*Math.min(1,death*1.65))*60):0);
    if(!pit)shadow(px,floor+2,(1-game.y/340)*52);
    if(game.guards){
      const r=73+Math.sin(5*t)*2;
      glow(px,y-50,r*1.4,'#47ecff9c');
      oval(px,y-50,r,r,'#50eaff21','#8ffaff',3.3);
      if(game.guards>1)oval(px,y-50,r+6,r+6,null,'#fff479',2.4);
      shine(px+r*.62,y-50-r*.72,9);
    }
    const size=(portrait?.99:.86)/(1+game.level*.0043);
    dino(px,y+2,size,game.island,t,pos*.044,game.air,hit?'hit':'run',game.form.elite);
    effects(dt,t)
  }
  function draw(game,save,mode,t,death,dt,residual=0){
    const home=mode==='home';
    const fraction=mode==='run'&&!game.morph?residual:0;
    const pos=game.pos+game.speed*fraction;
    if(!home)t=game.time+fraction;
    c.setTransform(scale*dpr,0,0,scale*dpr,0,0);
    set(c);
    if(shake>0){shake=Math.max(0,shake-dt);c.translate(Math.sin(t*94)*shake*16,Math.cos(t*115)*shake*12)}
    background(home?0:game.island,home?0:pos,t,dt,home);
    if(home){groundPaint(Nyd.islands[0],0,[],true,t);opening(save,t)}
    else playScene(game,mode,t,death,dt,pos)
  }
  resize();
  return {draw,resize,portraitDino,wordmark,reset,effect};
})();
