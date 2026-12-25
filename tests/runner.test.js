'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {Runner,profile,forms,islands,velocity,sizes,height,JUMP,DURATION,MIDPOINT,TRANSFORM,pose,BRAKE,distanceAt}=require('../core');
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
    for(let k=0;k<2;k++){
      const n=i*2+k;
      assert.equal(forms[n].stage,i);
      assert.equal(forms[n].elite,Boolean(k))
    }
  });
  assert.equal(DURATION,120);
  assert.equal(TRANSFORM,6);
  assert.equal(velocity(0),562.5);
  assert.ok(Math.abs(velocity(30)-907.2)<.1);
  assert.ok(Math.abs(velocity(120,19)-1392.7)<.2);
  for(let i=0;i<20;i++){
    const slow=i?BRAKE:0,base=velocity(slow,i);
    if(i){
      assert.equal(BRAKE,3);
      assert.equal(velocity(0,i),velocity(120,i-1));
      for(let j=1;j<=360;j++)assert.ok(velocity(j*tick,i)<velocity((j-1)*tick,i));
      assert.ok(velocity(120,i)>velocity(120,i-1))
    }
    assert.ok(velocity(30,i)>base*1.58);
    for(let s=slow+1;s<=120;s++)assert.ok(velocity(s,i)>velocity(s-1,i));
    for(let t=0;t<=120;t+=.25){
      const traveled=distanceAt(t+tick,i)-distanceAt(t,i);
      assert.ok(Math.abs(traveled-velocity(t+tick*.5,i)*tick)<.0001)
    }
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
test('ritmi diversi, gruppi compatti, trappole a tema e nessuna quota fissa',()=>{
  const counts=new Set(),encounters=new Set();
  for(const f of islands){
    encounters.add(f.encounter.type);
    for(let i=1;i<=32;i++){
      const g=new Runner(profile(),()=>{},seed(i*237+f.stage));
      g.rank=f.stage*2;g.beginCourse();
      const arrivals=g.stream.arrivals;
      if(f.stage===0)counts.add(arrivals.length);
      const gaps=arrivals.slice(1).map((t,j)=>t-arrivals[j]);
      assert.ok(gaps.every(d=>d>=1.04-1e-8&&d<=2.16));
      assert.ok(gaps.filter(d=>d<1.24).length>=8);
      assert.ok(gaps.filter(d=>d>1.71).length>=7);
      assert.ok(Math.max(...gaps)-Math.min(...gaps)>.75);
      assert.ok(DURATION-arrivals.at(-1)>=.58-1e-8);
        const total=arrivals.length;
      for(let j=0;j<total-1;j++){
        g.pos=g.obstacles[j].x;g.spawn()
      }
      const course=g.obstacles.slice(0,total);
      const features=course.filter(o=>o.special);
      assert.ok(features.some(o=>o.arrival<60)&&features.some(o=>o.arrival>60));
      assert.ok(features.every(o=>o.type===f.encounter.type&&!o.group));
      assert.ok(course.some(o=>o.group?.length===2));
      assert.ok(course.some(o=>o.group?.length===3));
      for(const ob of course.filter(o=>o.group)){
        assert.ok(!ob.special&&ob.h>0);
        const speed=velocity(ob.arrival,f.stage);
        for(let j=1;j<ob.group.length;j++){
          const a=ob.group[j-1],b=ob.group[j];
          assert.ok(b.offset-a.offset>=a.w+b.w+9.99);
          assert.ok((b.offset-a.offset)/speed<.15)
        }
      }
    }
  }
  assert.ok(counts.size>=4);assert.equal(encounters.size,20)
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
    if(g.level===0&&ob&&!g.air&&ob.at-g.time<=.42)g.jump();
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
test('rallentamento e sosta a 120 secondi, nessuna ripartenza senza START',()=>{
  const g=new Runner(profile(),()=>{},seed(803));
  assert.equal(MIDPOINT,60);assert.ok(!('loot' in g));
  assert.equal(g.startNext(),false);
  let jumps=0;
  for(let i=1;i<=120*120;i++){
    const ob=g.obstacles.find(o=>!o.passed);
    if(ob&&!g.air&&ob.at-g.time<=.42){
      if(g.morph)jumps++;
      g.jump();assert.ok(g.air)
    }
    const before=g.pos;
    g.step(tick);
    assert.ok(!g.over&&g.pos>before);
    const second=Math.floor(i/120);
    assert.equal(g.level,second>=60?1:0);
    assert.equal(g.xp,second===120?60:second%60);
    assert.equal(g.gained,second);
    assert.equal(g.island,0);
    assert.equal(!!g.morph,second>=60&&second<66);
    assert.equal(g.waiting,i===14400);
    assert.ok(g.obstacles.every(o=>o.stage===0))
  }
  assert.ok(jumps>=2);
  assert.equal(g.speed,0);assert.equal(g.remaining,0);
  assert.ok(Math.abs(g.pos-distanceAt(120,0))<1e-6);
  assert.equal(g.save.best.m,g.meters);
  const old=JSON.stringify(g);
  for(let i=0;i<7200;i++){g.jump();g.step(tick)}
  assert.equal(JSON.stringify(g),old);
  const pos=g.pos;
  assert.ok(g.startNext());assert.equal(g.startNext(),false);
  assert.equal(g.remaining,120);assert.equal(g.pos,pos);
  assert.equal(g.island,1);assert.equal(g.rank,2);assert.equal(g.morph,6);
  assert.equal(g.gained,120);assert.equal(g.xp,0);
  assert.ok(g.obstacles.length&&g.obstacles.every(o=>o.stage===1));
  assert.ok(g.obstacles[0].at-g.time>1.75);
  assert.equal(g.speed,velocity(120,0));
  g.step(tick);assert.ok(g.pos>pos);
  g.jump();assert.ok(g.air);
  g.reset();assert.equal(g.waiting,false);assert.equal(g.island,0)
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
        assert.ok(Math.abs(g.stageTime-(g.form.elite?60:0))<.00001);
        assert.equal(g.origin,g.rank-1)
      }
      events[e]=(events[e]||0)+1;
    },seed(918+round));
    g.jump();
    while(g.time<2402&&!g.over&&!g.completed){
      if(g.waiting){
        assert.equal(g.remaining,0);
        const before=g.time;
        assert.ok(g.startNext());assert.equal(g.time,before);
        assert.equal(g.stageTime,0)
      }
      const o=g.obstacles.find(o=>!o.passed);
      if(o&&!g.air&&o.at-g.time<=anticipation){
        assert.ok(!jumped.has(o.x));
        jumped.add(o.x);g.jump()
      }
      g.step(tick);
    }
    t.diagnostic('Anticipo '+anticipation+' s, '+g.meters+' m, '+Math.round(g.time)+' s, '+g.cleared+' ostacoli, '+g.gained+' XP');
    assert.equal(g.over,false);assert.equal(g.level,39);assert.equal(levels.size,40);assert.ok(!events.block);
    assert.equal(g.cleared,jumped.size);assert.ok(g.cleared>1500);assert.equal(g.gained,2400);assert.equal(events.jump,jumped.size+1);
    assert.ok(g.completed);assert.ok(Math.abs(g.time-2400)<.01);
    assert.equal(events.finish,20);assert.ok(g.waiting);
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
    if(g.waiting){
      assert.ok(g.completed);assert.ok(g.startNext());assert.equal(g.waiting,false)
    }
    const ob=g.obstacles.find(o=>!o.passed);
    if(!g.air&&ob&&ob.at-g.time<=.41)g.jump();
    g.step(tick)
  }
  assert.ok(g.completed&&!g.over&&g.cleared>85);
  assert.equal(g.level,39);
  while(!g.over)g.step(tick);
  g.reset();
  assert.equal(g.level,0);assert.equal(g.xp,0);assert.equal(g.queued,0);
  assert.equal(g.save.best.level,39)
})
