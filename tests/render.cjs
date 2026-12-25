'use strict';
// Optional pixel tests. Uses the same scripts, landscapes and drawing code as index.html.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const Nyd=require('../core.js');
GlobalFonts.registerFromPath('assets/Jersey10.woff2','Jersey');

async function setup(w,h,dpr=1){
  const world=createCanvas(1,1);
  world.clientWidth=w;world.clientHeight=h;
  const document={getElementById:()=>world,createElement:()=>createCanvas(1,1)};
  const context=vm.createContext({Nyd,document,window:{devicePixelRatio:dpr},Path2D,matchMedia:()=>({matches:false})});
  for(const file of ['dino.js','bestiary.js','scenery.js','hazards.js','pixels.js','landscape.js','render.js']){
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
  }
  const view=vm.runInContext('View',context);
  const save=Nyd.profile(),game=new Nyd.Runner(save,()=>{},()=>.34);
  const ctx=world.getContext('2d');
  // Drawing the same instant over two completely different previous frames
  // must give exactly the same RGBA value at every pixel, including the edges.
  function leftovers(mode='run'){
    const {width,height}=world;
    function snapshot(color){
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle=color;ctx.fillRect(0,0,width,height);ctx.restore();
      view.draw(game,save,mode,1,.1,0,.003);
      return new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer)
    }
    const a=snapshot('#ff00ff'),b=snapshot('#00ff00');
    let count=0;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])count++;
    return count
  }
  return {game,save,view,world,leftovers,...vm.runInContext('({Landscape,Pixels})',context)}
}

test('ogni fotogramma sostituisce completamente quello precedente in tutti i 20 scenari',async()=>{
  const {game,save,view,world,leftovers}=await setup(393,852,2);
  const differences=[];
  function check(label,mode){
    const n=leftovers(mode);
    if(n)differences.push(label+' '+n)
  }
  check('titolo','home');
  for(const [w,h] of [[393,852],[844,390]]){
    world.clientWidth=w;world.clientHeight=h;view.resize();
    for(const f of Nyd.islands){
      game.rank=f.stage*2+1;
      game.beginCourse();
      game.pos=game.obstacles[0].x-219.51;
      game.air=.35;game.time=75.13;
      view.draw(game,save,'run',0,0,1);
      check(w+' lv'+(game.level+1))
      const {type,w:radius,h:height}=f.encounter;
      const ob={type,w:radius,h:height,special:true,variant:17,arrival:80,seed:1.75,x:game.pos+1111};
      game.obstacles=[ob];
      for(const until of [.85,.39,.09]){
        game.stageTime=game.time=ob.arrival-until;
        game.pos=ob.x-until*Nyd.velocity(game.stageTime,f.stage);
        check(w+' '+type+' '+until)
      }
    }
  }
  view.reduceCost();
  check('risoluzione ridotta');
  game.morph=2.57;game.origin=38;
  check('trasformazione');
  game.morph=0;view.effect('end',game);
  check('impatto','hit');
  assert.equal(differences.length,0,differences.join(', '))
});

test('20 scenari visibili, distinti e in movimento senza Image o rete',async()=>{
  for(const [w,h] of [[360,800],[844,390],[1365,768]]){
    const {world,Landscape}=await setup(w,h);
    const ctx=world.getContext('2d'),pictures=new Set();
    const base=Math.floor(h*(w<=h?.69:.727));
    function paint(f,distance){
      ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle='#ff00ff';ctx.fillRect(0,0,w,h);
      const scale=Math.min(h/650,w/686);
      ctx.scale(scale,scale);
      Landscape.sky(ctx,f.stage,w/scale,base/scale,distance,0);
      const data=ctx.getImageData(0,0,w,base-3).data;
      let visible=0,hash=1;
      for(let j=0;j<data.length;j+=4){
        const r=data[j],g=data[j+1],b=data[j+2];
        if(Math.max(r,g,b)-Math.min(r,g,b)>13)assert.fail('Colore fuori scala nello scenario '+f.stage);
        if(r<214)visible++;
        hash=(Math.imul(hash,31)+r)|0;
      }
      assert.ok(visible>w*base*.018,f.place+' sfondo assente');
      return hash
    }
    for(const f of Nyd.islands){
      const a=paint(f,0);
      pictures.add(a);
      assert.notEqual(a,paint(f,900),f.place)
    }
    assert.equal(pictures.size,20);
  }
});

test('40 forme e 100 ostacoli restano visibili e in scala di grigi',async()=>{
  const {Pixels}=await setup(360,780);
  const c=createCanvas(384,304).getContext('2d');
  function silhouette(name){
    const rgba=c.getImageData(0,0,384,304).data;
    let count=0,hash=1;
    for(let i=0;i<rgba.length;i+=4){
      if(!rgba[i+3])continue;
      count++;
      const r=rgba[i],g=rgba[i+1],b=rgba[i+2];
      if(Math.max(r,g,b)-Math.min(r,g,b)>6)assert.fail(name+' fuori palette');
      hash=(Math.imul(hash,31)+i+r)|0
    }
    assert.ok(count>260,name+' non visibile');
    return hash
  }
  const shapes=new Set();
  for(const f of Nyd.forms){
    Pixels.portrait(c,384,304,f.level);
    shapes.add(silhouette(f.trait))
  }
  assert.equal(shapes.size,40);
  let count=0;
  for(const f of Nyd.islands){
    for(const type of f.dangers){
      c.clearRect(0,0,384,304);
      Pixels.enemy(c,{type,variant:0},192,165,1,.48,460,f,380);
      silhouette(type);
      count++
    }
  }
  assert.equal(count,100)
});

test('l’ultimo fotogramma e il primo del mondo successivo coincidono ai 19 confini',async()=>{
  const {world,view,game,save}=await setup(412,732);
  const c=world.getContext('2d');
  // Compare the same physical instant at local time 120 and 0, including
  // both scrolling panoramas and the road, with the same dragon pose.
  function frame(){
    view.draw(game,save,'run',0,0,0);
    return Buffer.from(c.getImageData(0,0,world.width,world.height).data)
  }
  game.obstacles=[];
  for(let stage=0;stage<19;stage++){
    game.origin=game.rank=stage*2+1;
    game.stageTime=Nyd.DURATION;
    game.time=Nyd.DURATION*(stage+1);
    game.pos=game.courseStart+Nyd.distanceAt(Nyd.DURATION,stage);
    game.morph=0;
    const before=frame();
    game.changeForm();
    const after=frame();
    assert.ok(before.equals(after),'stacco tra gli scenari '+(stage+1)+' e '+(stage+2))
  }
});
