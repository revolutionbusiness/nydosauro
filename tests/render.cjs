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
  const Adventure=require('../adventure.js');
  const context=vm.createContext({Nyd,Adventure,document,window:{devicePixelRatio:dpr},Path2D,matchMedia:()=>({matches:false})});
  for(const file of ['dino.js','bestiary.js','scenery.js','hazards.js','pixels.js','landscape.js','routes.js','expedition.js','render.js']){
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
  }
  const view=vm.runInContext('View',context);
  const save=Nyd.profile(),game=new Nyd.Runner(save,()=>{},()=>.34);
  const ctx=world.getContext('2d');
  // Drawing the same instant over two completely different previous frames
  // must give exactly the same RGBA value at every pixel, including the edges.
  function leftovers(mode='run',subject=game){
    const {width,height}=world;
    function snapshot(color){
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle=color;ctx.fillRect(0,0,width,height);ctx.restore();
      view.draw(subject,save,mode,1,.1,0,.003);
      return new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer)
    }
    const a=snapshot('#ff00ff'),b=snapshot('#00ff00');
    let count=0;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])count++;
    return count
  }
  return {game,save,view,world,leftovers,Adventure,...vm.runInContext('({Landscape,Pixels})',context)}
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
      game.air=.35;game.time=game.stageTime=75.13;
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
  game.sequence={phase:'evolving',left:2.57,from:38,to:39,finish:false};
  check('trasformazione');
  game.sequence=null;view.effect('end',game);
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
      let visible=0,hash=1,vivid=0;
      for(let j=0;j<data.length;j+=4){
        const r=data[j],g=data[j+1],b=data[j+2];
        if(Math.max(r,g,b)-Math.min(r,g,b)>68)vivid++;
        // Count horizontal detail relative to each scanline, even in a red sunset.
        const first=j-j%(w*4);
        if(Math.abs(r-data[first])+Math.abs(g-data[first+1])+Math.abs(b-data[first+2])>30)visible++;
        hash=(Math.imul(hash,31)+r+g*256+b*65536)|0;
      }
      assert.ok(vivid>w*base*.20,f.place+' palette mancante');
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

test('40 forme e 100 ostacoli hanno colori accesi e contorni scuri',async()=>{
  const {Pixels}=await setup(360,780);
  const c=createCanvas(384,304).getContext('2d');
  function silhouette(name){
    const rgba=c.getImageData(0,0,384,304).data;
    let count=0,hash=1,color=0,edge=0;
    for(let i=0;i<rgba.length;i+=4){
      if(!rgba[i+3])continue;
      count++;
      const r=rgba[i],g=rgba[i+1],b=rgba[i+2];
      if(Math.max(r,g,b)-Math.min(r,g,b)>18&&Math.max(r,g,b)>132)color++;
      if(Math.max(r,g,b)<90)edge++;
      hash=(Math.imul(hash,31)+i+r)|0
    }
    assert.ok(edge>=10&&color>=10,name+' contrasto o tinta assente');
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

test('la bandiera resta ferma in tutti i 20 scenari fino a START',async()=>{
  const {world,view,game,save}=await setup(412,732);
  const c=world.getContext('2d');
  function frame(t){
    view.draw(game,save,game.waiting?'ready':'run',t,0,0,.005);
    return Buffer.from(c.getImageData(0,0,world.width,world.height).data)
  }
  for(let stage=0;stage<20;stage++){
    game.rank=stage*2+1;
    game.stageTime=Nyd.DURATION;
    game.time=Nyd.DURATION*(stage+1);
    game.pos=game.courseStart+Nyd.distanceAt(Nyd.DURATION,stage);
    game.obstacles=[];game.sequence=null;game.courseStage=stage;
    game.rank=Math.min(39,stage*2+2);
    game.finishStage();
    const before=frame(0);
    game.step(10);game.jump();
    assert.ok(before.equals(frame(10)));
    assert.ok(game.startNext());
    assert.ok(!before.equals(frame(11)))
  }
});

test('nessun ostacolo o avviso durante la sosta e la ripresa in ogni mondo',async()=>{
  const {world,view,game,save}=await setup(360,780);
  const c=world.getContext('2d');
  function frame(){
    view.draw(game,save,'run',0,0,0);
    return Buffer.from(c.getImageData(0,0,world.width,world.height).data)
  }
  for(const f of Nyd.islands){
    game.rank=f.stage*2;game.beginCourse();game.stageTime=game.time=60;
    const ob={type:f.dangers[0],x:220,w:32,h:60,seed:1,arrival:60.5,stage:f.stage};
    function clean(){
      game.obstacles=[ob,{...ob,x:900}];const before=frame();
      game.obstacles=[];assert.ok(before.equals(frame()),f.place);
      return before
    }
    game.beginInterlude(false);
    for(let i=0;i<54+410;i++)game.step(1/120);
    const mid=clean();
    for(let i=0;i<310;i++)game.step(1/120);
    const countdown=clean();
    assert.ok(!mid.equals(countdown));
    for(let i=0;i<360;i++)game.step(1/120);
    assert.ok(!countdown.equals(clean()));
    game.stageTime=62;game.go=0;
    game.obstacles=[ob];const active=frame();
    game.obstacles=[];assert.ok(!active.equals(frame()))
  }
});

test('tutte le interazioni e il mondo segreto vengono ridisegnati senza scie',async()=>{
  for(const [w,h] of [[360,740],[760,360]]){
    const {game,view,leftovers}=await setup(w,h);
    const seen=new Set();
    for(const stage of [0,1,2,14]){
      game.reset();game.rank=stage*2;game.beginCourse();
      for(let i=0;i<7100;i++){
        const ob=game.obstacles.find(o=>!o.passed);
        if(!game.air&&!game.deckHeight()&&ob&&ob.at-game.time<=.42)game.jump();
        game.step(1/120);
        const z=game.route;
        if(!z||seen.has(z.kind))continue;
        // A cloud is activated when the feet land, after descending from the apex.
        const after=['spring','chain','cloud','high'].includes(z.kind)?.38:.13;
        if(game.stageTime<z.at+after)continue;
        assert.ok(z.taken,z.kind);
        view.draw(game,game.save,'run',0,0,.01);
        assert.equal(leftovers(),0,z.kind);seen.add(z.kind)
      }
    }
    assert.equal(seen.size,10)
  }
});

test('percorsi, grotte, accessori e boss senza residui in verticale e in orizzontale',async()=>{
  for(const [w,h] of [[320,568],[740,360]]){
    const {view,save,Adventure,leftovers}=await setup(w,h);
    const g=new Adventure.Runner(save,()=>{},Adventure.seeded('2026-12-26'));
    for(let i=-1;i<7;i++)view.preview(createCanvas(260,172),i);
    for(const stage of [0,1,2,7,12,19]){
      g.reset();g.rank=2*stage;g.beginCourse();g.gear=stage%7;
      for(const at of [9,49,78,109]){
        while(!g.over&&g.stageTime<at){
          const ob=g.obstacles.find(o=>!o.passed);
          if(!g.air&&ob&&ob.at-g.time<=.42&&(!g.deckHeight()||g.upper))g.jump();
          g.step(1/120)
        }
        assert.ok(!g.over);assert.equal(leftovers('run',g),0,stage+' @ '+at)
      }
    }
  }
});
