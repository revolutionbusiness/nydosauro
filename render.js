/* Side-scrolling renderer. Sprites and collision logic share a world coordinate system. */
const View=(()=>{
  const canvas=document.getElementById('world');
  const c=canvas.getContext('2d',{alpha:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {paper,ink}=Pixels;
  let width,height,floor,px,scale,dpr,sx,sy,portrait=false,quality=1;
  let dust=0;
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  function reduceCost(){
    if(quality<=.69)return;
    quality=Math.max(.68,quality*.83);
    resize()
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    dpr=quality*Math.min(window.devicePixelRatio||1,1.55,Math.sqrt(1470000/(w*h)));
    if(canvas.width===Math.round(w*dpr)&&canvas.height===Math.round(h*dpr)&&width)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    portrait=w<=h;
    scale=Math.min(h/742,w/686);
    width=w/scale;height=h/scale;
    sx=canvas.width/width;sy=canvas.height/height;
    floor=height*(portrait?.684:.704);
    px=Math.min(width*.225,315);

    c.imageSmoothingEnabled=false
  }
  function wordmark(){Pixels.title(document.getElementById('logo'))}
  function portraitDino(id,level){
    const box=document.getElementById(id);
    Pixels.portrait(box.getContext('2d'),box.width,box.height,level)
  }
  function preview(box,gear){
    const ctx=box.getContext('2d'),k=box.height/161;
    const x=box.width*(gear===3||gear===4?.65:.5),y=box.height-8;
    ctx.clearRect(0,0,box.width,box.height);ctx.imageSmoothingEnabled=false;
    Art.set(ctx);Pixels.dragon(ctx,x,y,k,0,0);
    Expedition.equipment(ctx,x,y,k,gear,0,true);
    Art.set(c)
  }
  function reset(){dust=0}
  function effect(type){
    if(reduced)return;
    dust=type==='jump'||type==='land'?.145:0
  }
  function effects(dt,base){
    if(dust<=0)return;
    dust=Math.max(0,dust-dt);
    c.fillStyle='#b99387';
    for(let i=0;i<5;i++){
      const x=px-28-((.145-dust)*450+i*8),y=base-7-(i*7%11);
      const n=Math.ceil((20+i*6)*dust);
      c.fillRect(x,y,n,n)
    }
  }
  function shadow(x,y,r){
    c.fillStyle='#3643584a';c.fillRect(x-r,y-2,2*r,5)
  }
  function opening(save,t){
    const l=save.best.level;
    const x=width*(portrait?.243+.068*l/39:.223),y=floor+2;
    // Keep the crest and wings below the player selector, including on short phones.
    const cap=l===0?108:l<9?150:l<19?171:l<29?183:l<38?204:l===38?222:249;
    const room=height*(portrait?.15:.242);
    const size=Math.min(room/cap,(portrait?1.57:1.55)/(1+l*.009));
    shadow(x-8,y,64*size);
    Pixels.dragon(c,x,y,size,l,t);
    if(save.gear>=0)Expedition.equipment(c,x,y,size*(1+l*.015),save.gear,t,false);
    if(save.gear!==4)for(let i=-1;i<=1;i++){
      const drift=reduced?0:4*Math.sin(3*t+i);
      Expedition.item(c,width*.509+i*Math.min(69,width*.082),y-Math.min(room*.76,119)+Math.abs(i)*30+drift,'coin',reduced?0:t)
    }
    Pixels.enemy(c,{type:'plant'},width*.78,y,Math.min(1.37,room/127),t,375,Nyd.forms[0],400)
  }
  function sparkle(x,y,r){
    r=Math.round(r);
    const k=Math.max(2,Math.round(r*.38));
    c.fillStyle=paper;
    c.fillRect(x-r,y-k/2,2*r,k);c.fillRect(x-k/2,y-r,k,2*r);
    c.fillRect(x-k,y-k,2*k,2*k)
  }
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const distances=Nyd.islands.map(f=>Nyd.distanceAt(Nyd.DURATION,f.stage));
  function finishLine(game,pos,focus=0){
    if(game.completed&&!game.waiting)return;
    const dx=Math.max(0,game.courseStart+distances[game.island]-pos);
    const braking=game.sequence?.finish&&game.sequence.phase==='braking';
    const coast=game.waiting||game.morph?0:Nyd.velocity(Nyd.DURATION,game.island)*Nyd.COAST*.5;
    const spent=braking?game.scrollOffset-game.sequence.offset:0;
    const x=(px+Math.min(width*.31,345)+dx+coast-spent)*(1-focus)+width*.72*focus;
    if(x>width+24)return;
    const top=floor-205,cell=15;
    c.fillStyle=ink;c.fillRect(x-4,top-12,8,217);
    c.fillRect(x-8,top-17,16,12);
    c.fillRect(x-18,floor-7,36,7);
    for(let i=0;i<8;i++){
      const y=top+Math.floor(6*Math.sin(i*.85));
      c.fillStyle=ink;c.fillRect(x+4+i*cell,y-3,cell,cell*5+6);
      c.fillStyle=paper;
      for(let j=1-i%2;j<5;j+=2)c.fillRect(x+4+i*cell,y+cell*j,cell,cell)
    }
  }
  // Give narrow screens an advance cue for hazards still beyond the right edge.
  // Special encounters already have their own warning or projectile launcher.
  function cue(ob,dx,left,lift=0){
    const outside=px+dx-ob.w-width;
    if(ob.special||outside<=0||left>.74||left<=0)return;
    const x=width-68,y=floor-92-lift;
    c.save();c.globalAlpha=Math.min(1,outside/58);
    c.fillStyle=paper;c.fillRect(x-6,y-6,64,46);
    c.fillStyle=ink;
    for(let i=0;i<2;i++){
      for(let j=-3;j<=3;j++)c.fillRect(x+i*22+5*Math.abs(j),y+15+j*5,12,5)
    }
    c.restore()
  }
  function caption(msg,y,s,light=false){
    c.font=s+'px Jersey,monospace';c.textAlign='center';c.lineJoin='round';
    c.strokeStyle=light?ink:paper;c.fillStyle=light?paper:ink;c.lineWidth=s*.12;
    c.strokeText(msg,width*.5,y,width*.88);c.fillText(msg,width*.5,y,width*.88)
  }
  // Zoom the same articulated sprite in and out. Only the animation clock
  // advances while the player and the race clock are protected.
  function transform(game,pos){
    const seq=game.sequence,elapsed=Nyd.TRANSFORM-game.morph,u=elapsed/Nyd.TRANSFORM;
    const target=Nyd.forms[seq.to],focus=smooth(u/.17)*smooth((1-u)/.16);
    const change=smooth((u-.17)/.49),level=seq.from+(seq.to-seq.from)*change;
    const flare=smooth((u-.18)/.34)*smooth((.76-u)/.20);
    const n=Math.min(width,height),cx=width*(seq.finish?.38:.5);
    const radius=Math.min(height*.194,width*(seq.finish?.244:.31));
    const cy=floor-radius*.97-focus*Math.max(0,height*.165-radius*.7);
    const base=(portrait?.99:.86)/(1+level*.0043);
    const large=Math.min(radius*1.6/(139+target.level*3.1),radius*1.54/(106+target.level*3.0));
    const s=base+(large-base)*focus;
    const lift=reduced?0:radius*(.075*flare+.025*Math.sin(u*Math.PI*4));
    const x=px+focus*(cx+(10+level*.6)*s-px);
    const y=floor+2+focus*(cy+(54+level*1.48)*s-lift-floor);
    c.save();
    c.globalAlpha=focus*.68;c.fillStyle=ink;c.fillRect(0,0,width,height);
    c.translate(cx,cy);
    c.save();
    if(!reduced)c.rotate(.44*u);
    c.fillStyle='#ffddac';
    for(let i=0;i<24;i++){
      c.rotate(Math.PI/12);
      c.globalAlpha=focus*((i%2?.085:.16)+flare*.09);
      c.beginPath();c.moveTo(0,0);c.lineTo(-radius*.12,-radius*1.18);
      c.lineTo(0,-radius*(1.5+.32*(i%2)));c.lineTo(radius*.12,-radius*1.18);c.fill()
    }
    c.restore();
    c.globalAlpha=focus;c.fillStyle=paper;
    c.beginPath();c.arc(0,0,radius*(.94+.08*flare),0,Math.PI*2);c.fill();
    c.strokeStyle='#ffdc9e';c.lineWidth=n*.006;
    c.beginPath();c.arc(0,0,radius*(1.01+.12*flare),0,Math.PI*2);c.stroke();
    if(!reduced){
      for(let j=0;j<20;j++){
        const a=j*2.4+u*.85,p=(j*.618+u*1.75)%1;
        const r=radius*(1.04+p*.67);
        c.globalAlpha=focus*Math.sin(Math.PI*p);
        sparkle(Math.cos(a)*r,Math.sin(a)*r,n*(.008+.004*(j%3)))
      }
    }
    c.restore();
    if(seq.finish)finishLine(game,pos,focus);
    Pixels.dragon(c,x,y,s,level,elapsed,0,0,'evolving',flare*(reduced?.18:.85));
    c.save();
    c.globalAlpha=focus;
    const top=Math.min(height*(portrait?.265:.246),cy-radius-n*.105);
    if(!portrait)c.translate(cx-width*.5,0);
    caption(seq.from===seq.to?'DRAGO SUPREMO':'EVOLUZIONE',top,n*(portrait?.102:.085),true);
    c.globalAlpha*=smooth((u-.49)/.14);
    caption('LV '+(seq.to+1)+'  ·  '+(seq.from===seq.to?'20 scenari completati':target.trait),top+n*.065,n*.059,true);
    c.restore()
  }
  function countIn(game){
    const n=Math.min(width,height),digit=Math.ceil(game.countdown-1e-8);
    const p=digit?digit-game.countdown:1-game.go/.65;
    const cy=height*(portrait?.355:.34);
    const zoom=reduced?1:1+.16*(1-smooth(p/.32));
    c.save();
    if(digit){
      caption('SI RIPARTE',cy-n*.124,n*.063);
      c.translate(width/2,cy);c.scale(zoom,zoom);
      c.fillStyle=ink;c.fillRect(-n*.1,-n*.1,n*.2,n*.2);
      c.fillStyle=paper;
      c.font=n*.22+'px Jersey,monospace';c.textAlign='center';
      c.fillText(String(digit),0,n*.066);
      c.fillRect(-n*.1,n*.113,n*.2,n*.012);c.fillStyle=ink;
      c.fillRect(-n*.1,n*.113,n*.2*(1-p),n*.012)
    }else{
      c.globalAlpha=smooth((1-p)/.37);
      caption('VIA!',cy+n*.065,n*.19*zoom)
    }
    c.restore()
  }
  function playScene(game,mode,t,death,dt,pos,fraction){
    const until=ob=>(ob.at??ob.arrival)-t;
    const visible=[],holes=[];
    for(const ob of game.clearRoad?[]:game.obstacles){
      const dx=ob.x-pos,left=until(ob);
      if(ob.broken)continue;
      if(mode==='run'&&!ob.choice&&!game.upper)cue(ob,dx,left,game.upper?game.deckHeight():0);
      if((dx< -px-160||dx>width-px+180)&&!(ob.special&&left<=1.12&&left>=-1.1))continue;
      visible.push(ob);
      if(!ob.h)holes.push({x:px+dx,w:ob.w})
    }
    const hill=x=>game.elevation(pos+x-px);
    const base=floor-hill(px);
    Landscape.ground(c,game.island,width,height,floor,pos+game.scrollOffset,holes,hill);
    if(game.morph){transform(game,pos);return}
    finishLine(game,pos);
    if(game.loot){
      Expedition.boss(c,game,width,height,floor,px,t);
      Expedition.path(c,game,width,height,floor,px,pos,t);
    }
    Routes.road(c,game,width,height,floor,px,pos,fraction,reduced);
    for(const ob of visible){
      if(ob.choice)continue;
      const dx=ob.x-pos;
      if(game.secret&&ob.zone===game.route)Routes.gem(c,ob,px+dx,floor,t);
      else if(ob.special)Pixels.encounter(c,ob,px,floor,dx,until(ob),t,width);
      else Pixels.enemy(c,ob,px+dx,floor+1,1,t+ob.seed,game.speed,Nyd.islands[ob.stage]||game.form,dx,hill)
    }
    if(game.loot)Expedition.horde(c,game,width,height,floor,px,pos,t);
    const hit=mode==='hit'||mode==='over',pit=game.hit==='bridge'||
      (game.hit===game.form.encounter.type&&!game.form.encounter.h);
    const air=game.air?Math.min(game.air+fraction,game.duration):0;
    const altitude=game.altitude(air,pos);
    const deck=game.deckHeight(game.stageTime+fraction);
    const y=base-deck-altitude+(hit?(pit?470*death*death:-Math.sin(Math.PI*Math.min(1,death*1.65))*60):0);
    if(!pit)shadow(px,base-deck+2,(1-altitude/340)*52);
    const size=(portrait?.99:.86)/(1+game.level*.0043);
    const stride=(pos+game.scrollOffset)*.044/Math.sqrt(Nyd.RATE);
    const idle=game.waiting||game.countdown;
    const state=hit?'hit':idle?'idle':(game.jumpKind==='flight'||game.jumpKind==='glide')?'flight':'run';
    Pixels.dragon(c,px,y+2,size,game.level,t,stride,air*Nyd.JUMP/game.duration,state);
    if(game.loot&&!pit){
      Expedition.ride(c,game,px,y,size*(1+game.level*.015),t,air);
      Expedition.pickups(c,game,px,floor,pos,t,reduced)
    }
    if(game.countdown||game.go)countIn(game);
    effects(dt,base-deck)
  }
  function draw(game,save,mode,t,death,dt,residual=0){
    const home=mode==='home';
    const fraction=mode==='run'&&!game.waiting&&!game.sequence?residual*(game.active?.('slow')?.74:1):0;
    const pos=game.pos+game.speed*fraction;
    if(!home)t=game.time+fraction;
    // Replace every device pixel before any world transforms, clips or overlays.
    c.setTransform(1,0,0,1,0,0);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=paper;c.fillRect(0,0,canvas.width,canvas.height);
    c.setTransform(sx,0,0,sy,0,0);
    c.imageSmoothingEnabled=false;Art.set(c);
    if(home){
      Landscape.sky(c,0,width,floor,0,t);
      Landscape.ground(c,0,width,height,floor,0,[]);
      opening(save,t)
    }else{
      // Track the airborne dragon only near the upper edge on short screens.
      const rise=game.y+game.deckHeight()+game.elevation(game.pos);
      const top=(portrait?.99:.86)*(120+game.level*2.7)/(1+game.level*.0043);
      const lift=Math.max(0,rise+top+height*.145-floor);
      c.save();
      if(game.inverted){c.translate(0,height);c.scale(1,-1)}
      c.translate(0,lift);
      if(game.treasure||game.trail&&game.onTrack(game.trail)&&!game.upper&&!game.fall&&game.trail.kind==='cart')
        Expedition.cave(c,game,width,height,floor,pos,t,lift);
      else if(game.secret)Routes.cosmos(c,width,floor,pos,t,lift);
      else Landscape.sky(c,game.island,width,floor,pos-game.courseStart+game.scrollOffset,t,lift);
      // Keep at least one jump's reading distance on a small portrait screen.
      // Score, physics, the UI and the far scenery keep their own scales.
      const speed=Nyd.velocity(game.stageTime,game.island);
      const zoom=game.loot?Math.min(1,width/Math.max(950,620+speed*.61)):1;
      const frameWidth=width,frameHeight=height,base=floor,anchor=px;
      if(zoom<1){
        c.scale(zoom,zoom);
        width/=zoom;height/=zoom;floor/=zoom;px=width*.195
      }
      playScene(game,mode,t,death,dt,pos,fraction);
      width=frameWidth;height=frameHeight;floor=base;px=anchor;
      c.restore();
      Routes.guide(c,game,width,height,portrait);
      if(game.loot)Expedition.hud(c,game,width,height,portrait)
    }
  }
  canvas.addEventListener?.('contextrestored',()=>{
    Landscape.clear();Pixels.clear();resize()
  });
  resize();
  return {preview,draw,resize,reduceCost,portraitDino,wordmark,reset,effect};
})();
