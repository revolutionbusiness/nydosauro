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

    c.globalAlpha=ease*.9;c.fillStyle=ink;c.fillRect(0,0,width,height);
    c.globalAlpha=ease;
    c.save();c.translate(cx,cy);c.rotate(spin*.18);
    c.fillStyle='#ffffff18';
    for(let i=0;i<16;i++){
      c.rotate(Math.PI/8);
      for(let j=3;j<12;j++){
        const s=radius*(.016+j*.005);
        c.fillRect(-s,-radius*j*.11,s*2,radius*.108)
      }
    }
    c.restore();
    for(let i=0;i<2;i++){
      const a=i*Math.PI+spin*2.9,r=radius*(1.02-.42*charge+.5*reveal);
      for(let j=0;j<20;j++){
        const v=a-.09*j;
        c.globalAlpha=ease*(1-j/20);
        sparkle(cx+r*Math.cos(v),cy+r*Math.sin(v),j===0?n*.03:n*.009)
      }
    }
    c.globalAlpha=ease;
    for(let i=0;i<26;i++){
      const a=i*2.4+spin*.57,d=radius*(1.02+.14*(i%3)+reveal*(i%4)*.1);
      const h=5+4*Math.sin(spin*4+i);
      sparkle(cx+d*Math.cos(a),cy+d*Math.sin(a),h)
    }
    c.globalAlpha=1;
    shadow(x,y+3,56+radius*.42*ease);
    Pixels.dragon(c,x,y,factor,l,t+u*Nyd.TRANSFORM,0,0,'morph',energy);
    if(u>.6&&!reduced&&reveal<1){
      c.globalAlpha=Math.sin(reveal*Math.PI)*.82;
      const r=radius*(.75+reveal*.93);
      for(let j=0;j<64;j++){
        const a=j*Math.PI/32;
        sparkle(cx+r*Math.cos(a),cy+r*Math.sin(a),n*.012*(1-reveal))
      }
    }
    c.globalAlpha=ease;c.textAlign='center';
    function title(msg,y,s,color){
      c.font=s+'px Jersey,monospace';c.fillStyle=color;
      c.fillText(msg,cx,y,width*.92)
    }
    const above=cy-radius*1.27,below=cy+radius*1.39;
    const heading=gate?'SCENARIO '+f.stage+' COMPLETATO':'EVOLUZIONE';
    title(heading,above,n*(height>width*1.35?.084:.07)*1.35*(1+bounce),paper);
    c.globalAlpha=ease*smooth((u-.64)/.08);
    title('LV '+(f.level+1)+' · '+f.trait,below,n*.069,paper);
    title(gate?f.place+'  ·  '+f.encounter.title:Nyd.MIDPOINT+' XP  ·  '+f.place,below+n*.063,n*.049,'#e5e9e9');
    c.restore()
  }
  function playScene(game,mode,t,death,dt,pos,fraction){
    const now=game.stageTime+fraction;
    const visible=[],holes=[];
    for(const ob of game.obstacles){
      const dx=ob.x-pos,left=ob.arrival-now;
      if((dx< -px-160||dx>width-px+180)&&!(ob.special&&left<=1.12&&left>=-1.1))continue;
      visible.push(ob);
      if(!ob.h)holes.push({x:px+dx,w:ob.w})
    }
    Landscape.ground(c,game.island,width,height,floor,pos,holes);
    for(const ob of visible){
      const dx=ob.x-pos;
      if(ob.special)Pixels.encounter(c,ob,px,floor,dx,ob.arrival-now,t,width);
      else Pixels.enemy(c,ob,px+dx,floor+1,1,t+ob.seed,game.speed,game.form,dx)
    }
    if(game.morph){transform(game,t);return}
    const hit=mode==='hit'||mode==='over',pit=game.hit==='bridge'||
      (game.hit===game.form.encounter.type&&!game.form.encounter.h);
    const air=game.air?Math.min(game.air+fraction,Nyd.JUMP):0;
    const altitude=air?Nyd.height(air):0;
    const y=floor-altitude+(hit?(pit?470*death*death:-Math.sin(Math.PI*Math.min(1,death*1.65))*60):0);
    if(!pit)shadow(px,floor+2,(1-altitude/340)*52);
    const size=(portrait?.99:.86)/(1+game.level*.0043);
    Pixels.dragon(c,px,y+2,size,game.level,t,pos*.044,air,hit?'hit':'run');
    effects(dt)
  }
  function draw(game,save,mode,t,death,dt,residual=0){
    const home=mode==='home';
    const fraction=mode==='run'&&!game.morph?residual:0;
    const pos=game.pos+game.speed*fraction;
    if(!home)t=game.time+fraction;
    // Replace every device pixel before any world transforms, clips or overlays.
    c.setTransform(1,0,0,1,0,0);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=paper;c.fillRect(0,0,canvas.width,canvas.height);
    c.setTransform(sx,0,0,sy,0,0);
    c.imageSmoothingEnabled=false;Art.set(c);
    Landscape.sky(c,home?0:game.island,width,floor,home?0:pos-game.courseStart,t,home);
    if(home){
      Landscape.ground(c,0,width,height,floor,0,[]);
      opening(save,t)
    }else playScene(game,mode,t,death,dt,pos,fraction)
  }
  canvas.addEventListener?.('contextrestored',()=>{
    Landscape.clear();Pixels.clear();resize()
  });
  resize();
  return {draw,resize,reduceCost,portraitDino,wordmark,reset,effect};
})();
