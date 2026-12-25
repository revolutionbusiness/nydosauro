'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runner,profile,forms,islands,velocity,sizes,height,JUMP,DURATION,TRANSFORM}=require('../core');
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
      if(n){
        assert.ok(forms[n].magnet>forms[n-1].magnet);
        assert.ok(forms[n].cost<=forms[n-1].cost);
      }
    }
  });
  assert.equal(DURATION,120);
  assert.equal(TRANSFORM,6);
  for(let i=0;i<20;i++){
    const start=velocity(0,i);
    assert.ok(velocity(30,i)>start*1.5);
    for(let s=1;s<=120;s++)assert.ok(velocity(s,i)>velocity(s-1,i))
  }
});
test('il tocco anticipato negli ultimi 140 ms viene eseguito una sola volta all’atterraggio',()=>{
  let jumps=0;
  const g=new Runner(profile(),event=>{if(event==='jump')jumps++});
  g.jump();
  for(let i=0;i<85;i++)g.step(tick);
  g.jump();g.jump();assert.equal(jumps,1);
  for(let i=0;i<20;i++)g.step(tick);
  assert.equal(jumps,2);assert.ok(g.y>0);assert.equal(g.queued,0)
});
test('cambiano la partenza, le distanze e le traiettorie, senza gemme fuori portata',()=>{
  const opening=new Set(),styles=new Set(),counts=new Set(),gaps=[];
  for(let seedId=1;seedId<=24;seedId++){
    const recent=[];
    let last=0;
    const g=new Runner(profile(),()=>{},seed(49213*seedId));
    opening.add(g.obstacles[0].x.toFixed(1));
    // Sample a full course by moving the generation window forward.
    for(let i=0;i<g.obstacles.length;i++){
      const ob=g.obstacles[i];
      assert.ok(!recent.includes(ob.trail));recent.push(ob.trail);
      if(recent.length>4)recent.shift();
      styles.add(ob.trail);
      const speed=velocity(ob.arrival);
      if(last)gaps.push(ob.arrival-last);
      last=ob.arrival;
      const trail=g.loot.filter(q=>q.type==='gem'&&Math.abs(q.x-ob.x)<.35*speed);
      counts.add(trail.length);
      assert.ok(trail.length>=3);
      for(const q of trail){
        const y=height(JUMP/2+(q.x-ob.x)/speed)+45;
        assert.ok(Math.abs(y-q.y)<60)
      }
      g.pos=ob.x;g.spawn()
    }
  }
  assert.equal(opening.size,24);assert.equal(styles.size,9);assert.ok(counts.size>=4);
  assert.ok(Math.min(...gaps)>JUMP+.23);assert.ok(Math.min(...gaps)<1.17);
  assert.ok(Math.max(...gaps)>2.7)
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
  g.take({type:'egg'});
  g.stageTime=100;g.step(tick);
  while(g.morph)g.step(tick);
  while(!g.over)g.step(tick);
  assert.equal(data.best.level,1);
  const old=data.best.m;assert.ok(old>0);
  g.reset();
  for(const field of ['gems','level','pos','guards','gained','charge','streak','y','air','cleared'])assert.equal(g[field],0);
  g.collide({type:'magma'});
  assert.equal(data.best.m,old);
  assert.equal(data.best.level,1);
  assert.equal(data.last.m,0);
  assert.deepEqual(profile(JSON.parse(JSON.stringify(data))),data)
});
test('ciascuno dei 100 pericoli esclusivi interrompe la corsa o consuma uno scudo',()=>{
  assert.equal(Object.keys(sizes).length,100);
  assert.equal(islands.flatMap(f=>f.dangers).length,100);
  assert.deepEqual(new Set(islands.flatMap(f=>f.dangers)),new Set(Object.keys(sizes)));
  for(const [type,[w,h]] of Object.entries(sizes)){
    for(const shield of [true,false]){
      const g=new Runner(profile());g.obstacles=[{x:0,type,w,h}];
      g.guards=+shield;g.step(tick);
      assert.equal(g.over,!shield);assert.equal(g.guards,0);
      if(shield)assert.ok(g.obstacles[0].broken);
    }
  }
});
test('le gemme ricaricano uno scudo senza input manuale',()=>{
  const g=new Runner(profile());
  for(let i=0;i<22;i++)g.take({type:'gem'});
  assert.equal(g.guards,1);assert.equal(g.charge,0);
  g.collide(g.obstacles[0]);assert.equal(g.over,false);assert.equal(g.guards,0)
});
test('la trasformazione ferma il mondo e il tempo, poi riparte nello stesso scenario',()=>{
  const g=new Runner(profile());
  for(let i=0;i<100;i++)g.take({type:'egg'});
  g.step(tick);assert.equal(g.level,0);assert.equal(g.morph,0);
  g.stageTime=54;g.step(tick);
  const pos=g.pos,time=g.stageTime;assert.ok(g.morph);
  g.jump();assert.equal(g.air,0);
  for(let i=0;i<360;i++)g.step(tick);
  assert.equal(g.level,0);assert.equal(g.origin,0);assert.ok(g.morph);
  for(let i=0;i<359;i++)g.step(tick);
  assert.ok(g.morph);g.step(tick);assert.equal(g.morph,0);
  assert.equal(g.level,1);assert.equal(g.pos,pos);assert.equal(g.stageTime,time);
  g.step(tick);assert.ok(g.pos>pos);assert.equal(g.island,0);
  g.stageTime=DURATION-2*tick;g.step(tick);assert.equal(g.island,0);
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
        assert.ok(g.form.dangers.includes(arg.type));
        const key=arg.type+'-'+arg.variant;
        assert.ok(!seen.has(key));seen.add(key);
        recent.push(arg.type);if(recent.length>2)recent.shift()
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
    assert.ok(events.guard>=1);assert.equal(events.jump,jumped.size+1);
    assert.ok(g.completed);assert.ok(Math.abs(g.time-2400)<.01);
    assert.equal(events.transform,39);assert.equal(events.resume,39)
  }
});
test('i dati incompleti o non validi non bloccano il menu',()=>{
  assert.deepEqual(profile(null),profile());
  assert.equal(profile({best:{m:-3,level:200}}).best.level,39);
  assert.equal(profile({best:{m:'x'}}).best.m,0);
})
