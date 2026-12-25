'use strict';
// Optional pixel tests. Uses the same scripts, landscapes and drawing code as index.html.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createCanvas,Path2D,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const Nyd=require('../core.js');
GlobalFonts.registerFromPath('assets/LilitaOne.ttf','Lilita');

async function setup(w,h,dpr=1){
  const images={};
  for(const f of Nyd.islands){
    const url='assets/'+f.bg+'.webp';
    images[url]=await loadImage(url);
  }
  const world=createCanvas(1,1);
  world.clientWidth=w;world.clientHeight=h;
  const document={getElementById:()=>world,createElement:()=>createCanvas(1,1)};
  class Image{
    constructor(){
      const img=createCanvas(1,1);
      Object.defineProperty(img,'src',{set(key){
        const src=images[key];
        img.width=img.naturalWidth=src.width;
        img.height=img.naturalHeight=src.height;
        img.getContext('2d').drawImage(src,0,0);
        img.complete=true;
      }});
      return img
    }
  }
  const context=vm.createContext({Nyd,document,Image,window:{devicePixelRatio:dpr},Path2D,matchMedia:()=>({matches:false})});
  for(const file of ['dino.js','bestiary.js','scenery.js','hazards.js','render.js']){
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
  return {game,save,view,world,leftovers}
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
