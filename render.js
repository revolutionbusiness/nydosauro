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
    scale=Math.min(h/650,w/686);
    width=w/scale;height=h/scale;
    sx=canvas.width/width;sy=canvas.height/height;
    floor=height*(portrait?.69:.727);
    px=Math.min(width*.225,315);

    c.imageSmoothingEnabled=false
  }
  function wordmark(){Pixels.title(document.getElementById('logo'))}
  function portraitDino(id,level){
    const box=document.getElementById(id);
    Pixels.portrait(box.getContext('2d'),box.width,box.height,level)
  }
  function reset(){dust=0}
  function effect(type){
    if(reduced)return;
    dust=type==='jump'||type==='land'?.145:0
  }
  function effects(dt){
    if(dust<=0)return;
    dust=Math.max(0,dust-dt);
    c.fillStyle='#858c8f';
    for(let i=0;i<5;i++){
      const x=px-28-((.145-dust)*450+i*8),y=floor-7-(i*7%11);
      const n=Math.ceil((20+i*6)*dust);
      c.fillRect(x,y,n,n)
    }
  }
  function shadow(x,y,r){
    c.fillStyle='#b9bfc0';c.fillRect(x-r,y-2,2*r,5)
  }
  function opening(save,t){
    const l=save.best.level;
    const x=width*(portrait?.243+.068*l/39:.223),y=floor+2;
    const size=(portrait?1.57:1.55)/(1+l*.009);
    shadow(x-8,y,64*size);
    Pixels.dragon(c,x,y,size,l,t);
    Pixels.enemy(c,{type:'plant'},width*.78,y,1.37,t,375,Nyd.forms[0],400)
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
  function finishLine(game,pos){
    if(game.completed&&!game.waiting)return;
    const dx=Math.max(0,game.courseStart+distances[game.island]-pos);
    const x=px+Math.min(width*.31,345)+dx;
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
  function cue(ob,dx,left){
    const outside=px+dx-ob.w-width;
    if(ob.special||outside<=0||left>.74||left<=0)return;
    const x=width-68,y=floor-92;
    c.save();c.globalAlpha=Math.min(1,outside/58);
    c.fillStyle=paper;c.fillRect(x-6,y-6,64,46);
    c.fillStyle=ink;
    for(let i=0;i<2;i++){
      for(let j=-3;j<=3;j++)c.fillRect(x+i*22+5*Math.abs(j),y+15+j*5,12,5)
    }
    c.restore()
  }
  // The same running sprite changes its joints and equipment. Its contact point
  // follows the usual jump arc throughout the six-second musical cue.
  function transform(game,t,y,phase,air){
    const u=1-game.morph/Nyd.TRANSFORM;
    const f=game.form;
    const fade=smooth(u/.1)*smooth((1-u)/.21);
    const grow=smooth((u-.14)/.54),level=game.origin+grow;
    const flare=smooth((u-.17)/.33)*smooth((.78-u)/.21);
    const energy=reduced?.13*flare:flare*(.52+.09*Math.sin(u*29));
    const size=(portrait?.99:.86)/(1+level*.0043);
    const n=Math.min(width,height);
    c.save();
    if(!reduced){
      const rise=(62+level*.91)*size;
      const cy=y-rise,cx=px-14*size;
      for(let j=0;j<20;j++){
        const a=j*2.4+u*5,travel=(j*.618+u*2.8)%1;
        const x=cx+Math.cos(a)*(rise+20)*(.86+.24*travel);
        const v=cy+rise*(.75-2.25*travel);
        const k=3+3*(j%3);
        c.globalAlpha=fade*Math.sin(Math.PI*travel);
        c.fillStyle=ink;c.fillRect(x-2,v-k-2,4,2*k+4);c.fillRect(x-k-2,v-2,2*k+4,4);
        sparkle(x,v,k)
      }
    }
    c.globalAlpha=1;
    Pixels.dragon(c,px,y,size,level,t,phase,air,'evolving',energy);
    c.globalAlpha=fade;c.textAlign='center';c.lineJoin='round';
    const cy=height*(portrait?.245:.207);
    function title(msg,base,s){
      c.font=s+'px Jersey,monospace';c.strokeStyle=paper;c.lineWidth=s*.13;c.fillStyle=ink;
      c.strokeText(msg,width*.5,base,width*.88);c.fillText(msg,width*.5,base,width*.88)
    }
    title(f.elite?'EVOLUZIONE':f.place.toUpperCase(),cy,n*(portrait?.091:.073));
    title('LV '+(f.level+1)+'  ·  '+f.trait,cy+n*.058,n*.052);
    c.restore()
  }
  function playScene(game,mode,t,death,dt,pos,fraction){
    const until=ob=>(ob.at??ob.arrival)-t;
    const visible=[],holes=[];
    for(const ob of game.obstacles){
      const dx=ob.x-pos,left=until(ob);
      if(mode==='run')cue(ob,dx,left);
      if((dx< -px-160||dx>width-px+180)&&!(ob.special&&left<=1.12&&left>=-1.1))continue;
      visible.push(ob);
      if(!ob.h)holes.push({x:px+dx,w:ob.w})
    }
    Landscape.ground(c,game.island,width,height,floor,pos,holes);
    finishLine(game,pos);
    for(const ob of visible){
      const dx=ob.x-pos;
      if(ob.special)Pixels.encounter(c,ob,px,floor,dx,until(ob),t,width);
      else Pixels.enemy(c,ob,px+dx,floor+1,1,t+ob.seed,game.speed,Nyd.islands[ob.stage]||game.form,dx)
    }
    const hit=mode==='hit'||mode==='over',pit=game.hit==='bridge'||
      (game.hit===game.form.encounter.type&&!game.form.encounter.h);
    const air=game.air?Math.min(game.air+fraction,Nyd.JUMP):0;
    const altitude=air?Nyd.height(air):0;
    const y=floor-altitude+(hit?(pit?470*death*death:-Math.sin(Math.PI*Math.min(1,death*1.65))*60):0);
    if(!pit)shadow(px,floor+2,(1-altitude/340)*52);
    const size=(portrait?.99:.86)/(1+game.level*.0043);
    const stride=pos*.044/Math.sqrt(Nyd.RATE);
    if(game.morph&&!hit)transform(game,t,y+2,stride,air);
    else Pixels.dragon(c,px,y+2,size,game.level,t,stride,air,hit?'hit':game.waiting?'idle':'run');
    effects(dt)
  }
  function draw(game,save,mode,t,death,dt,residual=0){
    const home=mode==='home';
    const fraction=mode==='run'&&!game.waiting?residual:0;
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
      Landscape.sky(c,game.island,width,floor,pos-game.courseStart,t);
      playScene(game,mode,t,death,dt,pos,fraction)
    }
  }
  canvas.addEventListener?.('contextrestored',()=>{
    Landscape.clear();Pixels.clear();resize()
  });
  resize();
  return {draw,resize,reduceCost,portraitDino,wordmark,reset,effect};
})();
