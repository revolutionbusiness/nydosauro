'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runner,profile,forms,islands,velocity,sizes,height,JUMP,DURATION,MIDPOINT,TRANSFORM,pose}=require('../core');
const tick=1/120;
function seed(s){
  return ()=>{s=(s*16807)%2147483647;return s/2147483647}
}
test('20 panorami diversi, ciascuno con due evoluzioni successive',()=>{
  assert.equal(islands.length,20);
  assert.equal(forms.length,40);
  assert.equal(new Set(forms.map(f=>f.trait)).size,40);
  assert.equal(new Set(islands.map(f=>f.bg)).size,20);
  islands.forEach((f,i)=>{
    const data=fs.readFileSync('assets/'+f.bg+'.webp');
    assert.equal(data.toString('ascii',8,12),'WEBP');
    for(let k=0;k<2;k++){
      const n=i*2+k;
      assert.equal(forms[n].stage,i);
      assert.equal(forms[n].elite,Boolean(k))
    }
  });
  assert.equal(DURATION,120);
  assert.equal(TRANSFORM,6);
  for(let i=0;i<20;i++){
    const start=velocity(0,i);
    if(i)for(let t=0;t<=120;t++)assert.ok(velocity(t,i)>velocity(t,i-1));
    assert.ok(velocity(30,i)>start*1.5);
    for(let s=1;s<=120;s++)assert.ok(velocity(s,i)>velocity(s-1,i))
  }
});
test('il tocco anticipato negli ultimi 145 ms viene eseguito una sola volta all’atterraggio',()=>{
  let jumps=0;
  const g=new Runner(profile(),event=>{if(event==='jump')jumps++});
  g.jump();
  for(let i=0;i<85;i++)g.step(tick);
  g.jump();g.jump();assert.equal(jumps,1);
  for(let i=0;i<20;i++)g.step(tick);
  assert.equal(jumps,2);assert.ok(g.y>0);assert.equal(g.queued,0)
});
test('più ostacoli a ogni scenario, ritmi casuali e due zone sicure per le trasformazioni',()=>{
  const intros=new Set(),encounters=new Set();
  for(const f of islands){
    encounters.add(f.encounter.type);
    for(let i=1;i<=32;i++){
      const g=new Runner(profile(),()=>{},seed(i*237+f.stage));
      g.rank=f.stage*2;g.beginCourse();
      const arrivals=g.arrivals;
      if(f.stage===0)intros.add(arrivals[0]);
      assert.equal(arrivals.length,78+f.stage);
      let prev=0;
      for(const t of arrivals){
        assert.ok(t-prev>=1.09-1e-8&&t-prev<=(prev?1.88:2));
        assert.ok(t<=59.25||t>=61);
        prev=t
      }
      assert.ok(DURATION-prev>=.84&&DURATION-prev<=1.1);
      const features=[];
      for(let j=0;j<arrivals.length;j++){
        const ob=g.obstacles[j];
        if(ob.special)features.push(ob);
        g.pos=ob.x;g.spawn()
      }
      assert.ok(features.length>=10);
      assert.ok(features.some(o=>o.arrival<60)&&features.some(o=>o.arrival>60));
      assert.ok(features.every(o=>o.type===f.encounter.type))
    }
  }
  assert.equal(intros.size,32);assert.equal(encounters.size,20)
});
test('un tocco genera un salto di ampiezza costante anche se ripetuto a mezz’aria',()=>{
  const game=new Runner(profile());
  game.jump();
  for(let i=0;i<50;i++)game.step(tick);
  assert.ok(Math.abs(game.y-height(JUMP*.5))<1);
  game.jump();
  for(let i=0;i<52;i++)game.step(tick);
  assert.equal(game.y,0);
  assert.equal(game.air,0)
});
test('la sconfitta azzera le risorse della corsa successiva e conserva il record e la sua forma',()=>{
  const data=profile(),g=new Runner(data);
  while(!g.over){
    const ob=g.obstacles.find(o=>!o.passed);
    if(g.level===0&&ob&&!g.air&&ob.arrival-g.stageTime<=.42)g.jump();
    g.step(tick)
  }
  assert.equal(data.best.level,1);
  const old=data.best.m;assert.ok(old>0);
  g.reset();
  for(const field of ['xp','level','pos','gained','y','air','cleared'])assert.equal(g[field],0);
  g.collide({type:'magma'});
  assert.equal(data.best.m,old);
  assert.equal(data.best.level,1);
  assert.equal(data.last.m,0);
  assert.deepEqual(profile(JSON.parse(JSON.stringify(data))),data)
});
test('tutti i 100 ostacoli e i 20 eventi fermano il giocatore a terra',()=>{
  assert.equal(new Set(islands.flatMap(f=>f.dangers)).size,100);
  assert.deepEqual(new Set(islands.flatMap(f=>f.dangers)),new Set(Object.keys(sizes)));
  for(const f of islands){
    for(const type of [...f.dangers,f.encounter.type]){
      const special=type===f.encounter.type;
      const [w,h]=special?[f.encounter.w,f.encounter.h]:sizes[type];
      const g=new Runner(profile());g.rank=f.stage*2;g.beginCourse();
      g.obstacles=[{x:0,type,w,h,special,seed:1,arrival:tick}];g.step(tick);
      assert.ok(g.over,type);assert.equal(g.hit,type)
    }
  }
});
test('i colpi di lava e le cannonate viaggiano verso il giocatore e superano la sua posizione',()=>{
  for(const index of [1,12]){
    const ob={...islands[index].encounter,arrival:80};
    const shot=t=>pose(ob,800*t,t);
    assert.ok(shot(.6).x>shot(.4).x&&shot(.4).x>0);
    assert.ok(shot(.6).y>shot(0).y);
    assert.equal(shot(0).x,0);assert.ok(shot(-.1).x<0)
  }
});
test('un XP ogni secondo, evoluzione a 60 XP e cambio di scenario dopo due minuti',()=>{
  const g=new Runner(profile());
  assert.equal(MIDPOINT,60);assert.ok(!('loot' in g));
  for(let i=1;i<7200;i++){
    const o=g.obstacles.find(o=>!o.passed);
    if(o&&!g.air&&o.arrival-g.stageTime<=.42)g.jump();
    g.step(tick);
    assert.equal(g.morph,0);
    assert.equal(g.xp,Math.floor(i/120))
  }
  g.step(tick);
  assert.equal(g.xp,60);assert.equal(g.growth,1);
  const pos=g.pos,time=g.stageTime;assert.ok(g.morph);
  g.jump();assert.equal(g.air,0);
  for(let i=0;i<360;i++)g.step(tick);
  assert.equal(g.level,0);assert.equal(g.origin,0);assert.ok(g.morph);
  for(let i=0;i<359;i++)g.step(tick);
  assert.ok(g.morph);g.step(tick);assert.equal(g.morph,0);
  assert.equal(g.level,1);assert.equal(g.pos,pos);assert.equal(g.stageTime,time);
  g.step(tick);assert.ok(g.pos>pos);assert.equal(g.island,0);
  assert.equal(g.xp,0);
  while(g.stageTime<DURATION-tick-1e-8&&!g.over){
    const o=g.obstacles.find(o=>!o.passed);
    if(o&&!g.air&&o.arrival-g.stageTime<=.42)g.jump();
    g.step(tick)
  }
  assert.equal(g.island,0);assert.equal(g.morph,0);
  g.step(tick);assert.equal(g.island,0);assert.ok(g.morph);
  assert.equal(g.origin,1);
  while(g.morph)g.step(tick);
  assert.equal(g.island,1);assert.equal(g.level,2);assert.equal(g.remaining,120)
});
test('tutti i livelli sono raggiungibili saltando una sola volta per ostacolo con margine di tempo',t=>{
  for(const [round,anticipation] of [.33,.38,.42,.46,.51].entries()){
    const levels=new Set([0]),events={},jumped=new Set(),recent=[],seen=new Set();
    const g=new Runner(profile(),(e,arg)=>{
      if(e==='evolve')levels.add(arg);
      if(e==='passed'){
        assert.ok(!recent.includes(arg.type));
        assert.ok(g.form.dangers.includes(arg.type)||g.form.encounter.type===arg.type);
        const key=arg.type+'-'+arg.variant;
        assert.ok(!seen.has(key));seen.add(key);
        recent.push(arg.type);if(recent.length>2)recent.shift()
      }
      if(e==='transform'){
        assert.ok(Math.abs(g.stageTime-(g.form.elite?120:60))<.00001);
        assert.equal(g.air,0)
      }
      events[e]=(events[e]||0)+1;
    },seed(918+round));
    g.jump();
    while(g.time<2402&&!g.over&&!g.completed){
      const o=g.obstacles.find(o=>!o.passed);
      if(o&&!g.morph&&!g.air&&(o.x-g.pos)/g.speed<=anticipation){
        assert.ok(!jumped.has(o.x));
        jumped.add(o.x);g.jump()
      }
      g.step(tick);
    }
    t.diagnostic('Anticipo '+anticipation+' s, '+g.meters+' m, '+Math.round(g.time)+' s, '+g.cleared+' ostacoli, '+g.gained+' XP');
    assert.equal(g.over,false);assert.equal(g.level,39);assert.equal(levels.size,40);assert.ok(!events.block);
    assert.equal(g.cleared,1750);assert.equal(g.gained,2400);assert.equal(events.jump,jumped.size+1);
    assert.ok(g.completed);assert.ok(Math.abs(g.time-2400)<.01);
    assert.equal(events.transform,39);assert.equal(events.resume,39);assert.equal(events.take,undefined)
  }
});
test('i dati incompleti o non validi non bloccano il menu',()=>{
  assert.deepEqual(profile(null),profile());
  assert.equal(profile({best:{m:-3,level:200}}).best.level,39);
  assert.equal(profile({best:{m:'x'}}).best.m,0);
})
test('la corsa infinita continua oltre il livello 40 e i controlli si azzerano dopo la sconfitta',()=>{
  const g=new Runner(profile(),()=>{},seed(125));
  g.rank=38;g.beginCourse();
  while(!g.over&&g.time<140){
    const ob=g.obstacles.find(o=>!o.passed);
    if(!g.air&&!g.morph&&ob&&ob.arrival-g.stageTime<=.41)g.jump();
    g.step(tick)
  }
  assert.ok(g.completed&&!g.over&&g.cleared>97);
  assert.equal(g.level,39);
  while(!g.over)g.step(tick);
  g.reset();
  assert.equal(g.level,0);assert.equal(g.xp,0);assert.equal(g.queued,0);
  assert.equal(g.save.best.level,39)
})
