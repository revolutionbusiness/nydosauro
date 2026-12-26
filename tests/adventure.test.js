'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Nyd=require('../core.js');
const Adventure=require('../adventure.js');
const Vault=require('../vault.js');
const day='2026-12-26';
const newGame=(report=()=>{})=>new Adventure.Runner(Nyd.profile(),report,Adventure.seeded(day));

function advance(g,lower=false){
  if(g.waiting)g.startNext();
  const o=g.obstacles.find(v=>!v.passed);
  if(o&&!o.finishRun&&!g.air&&o.at-g.time<=.42&&(!g.deckHeight()||g.upper&&o.part?.gap)&&!(lower&&o.choice))g.jump();
  g.step(1/120)
}
test('campagna completa su due altezze, 20 boss, 40 livelli e grotte',()=>{
  const results=[];
  assert.equal(new Set(Adventure.bosses).size,20);
  for(const lower of [false,true]){
    const seen=new Set(),power=new Set();
    const g=newGame((key,value)=>{
      if(key==='board')seen.add(value);
      if(key==='reward'&&value==='power')for(const name of Object.keys(g.effects))power.add(name)
    });
    let count=0;
    while(!g.over&&!g.completed&&++count<420000)advance(g,lower);
    assert.ok(!g.over,g.hit);assert.equal(g.level,39);assert.ok(g.completed);
    assert.equal(g.bossCount,20);assert.equal(g.gained,2400);
    if(!lower){
      assert.ok(g.highMeters>500);
      assert.equal(g.rooms,20);
      assert.equal(seen.size,13);
      for(const id in Adventure.powers)assert.ok(power.has(id),id)
    }
    results.push({coins:g.coins,high:g.highMeters});
    g.startNext();
    for(let i=0;i<1800;i++)advance(g,lower);
    assert.ok(!g.over);assert.ok(g.gained>2400);
    g.reset();assert.equal(g.coins,0);assert.equal(g.bossCount,0);assert.equal(g.diamonds,0);
    assert.equal(g.level,0);assert.equal(g.meters,0)
  }
  // Jumping under a platform is now another valid way to board it.
  assert.ok(results[1].high>0&&results[0].high>results[1].high);
  assert.ok(results[0].coins>results[1].coins)
});

test('la sfida genera gli stessi ostacoli a prescindere dal percorso scelto',()=>{
  const a=newGame(),b=newGame();
  while(!a.waiting&&!a.over)advance(a);
  while(!b.waiting&&!b.over)advance(b,true);
  assert.ok(!a.over&&!b.over);
  assert.deepEqual(a.stream.arrivals,b.stream.arrivals);
  assert.deepEqual(a.obstacles.map(o=>o.type),b.obstacles.map(o=>o.type));
  a.startNext();b.startNext();
  assert.deepEqual(a.stream.arrivals,b.stream.arrivals);
  assert.notEqual(Adventure.seeded(day)(),Adventure.seeded('2026-12-27')())
});

test('il segnale di sorpasso è unico e lo scudo assorbe una sola collisione',()=>{
  let passed=0;
  const g=newGame((k,v)=>{if(k==='reward'&&v==='friend')passed++});
  g.friends=[{id:2,m:5,name:'Annalisa'}];g.effects.shield=Infinity;
  for(let i=0;i<600&&!g.over;i++)g.step(1/120);
  assert.equal(passed,1);assert.equal(g.active('shield'),false);
  assert.ok(g.over)
});

test('saldo locale cumulativo, premio giornaliero unico e abiti per profilo',async()=>{
  const stored=new Map();
  const storage={getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)};
  const wallet=Vault.open(storage,null,()=>{});
  const run={id:1,m:5000,level:3,day:wallet.data.day,coins:270,progress:550,run:Vault.uuid()};
  wallet.deposit(run);wallet.deposit({...run,coins:280},true);
  wallet.deposit({...run,run:Vault.uuid(),coins:20},true);
  assert.equal(wallet.data.wallet[1].cash,400);
  assert.equal(await wallet.sync({id:1,item:4,buy:true}),false);
  assert.equal(await wallet.sync({id:1,item:1,buy:true}),true);
  assert.equal(await wallet.sync({id:1,item:-1,buy:false}),true);
  assert.equal(await wallet.sync({id:1,item:1,buy:false}),true);
  const reopened=Vault.open(storage,null,()=>{});
  assert.equal(reopened.data.wallet[1].cash,200);assert.equal(reopened.data.wallet[1].gear,1);
  assert.equal(reopened.dailyTable().rows[1].best.m,5000);
  assert.equal(reopened.data.wallet[0].cash,0);assert.equal(reopened.data.daily.length,1)
});

test('una corsa offline riparte dallo stesso identificativo e si sincronizza una volta',async t=>{
  const saved=new Map();
  const storage={get length(){return saved.size},key:j=>Array.from(saved.keys())[j],
    getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
  const original=globalThis.fetch;
  t.after(()=>{globalThis.fetch=original});
  globalThis.fetch=async()=>{throw Error('offline')};
  let done;
  const stopped=new Promise(resolve=>{done=resolve});
  const w=Vault.open(storage,'/v18',done),id=Vault.uuid();
  w.deposit({run:id,id:0,m:29,day:'',coins:3,level:0,progress:0},true);
  await stopped;assert.ok(w.waiting);
  const reopened=Vault.open(storage,'/v18',()=>{});
  const data=reopened.data;
  globalThis.fetch=async(_,options)=>{
    const runs=JSON.parse(options.body).runs;
    assert.equal(runs.length,1);assert.equal(runs[0].run,id);
    data.wallet[0].cash=runs[0].coins;
    return {ok:true,json:async()=>({...data,accepted:true})}
  };
  assert.ok(await reopened.sync());assert.ok(!reopened.waiting);
  assert.equal(reopened.data.wallet[0].cash,3);
  assert.ok(!Vault.open(storage,'/v18',()=>{}).waiting)
});

test('le monete lontane restano nella scena, la calamita le trascina fino al contatto',()=>{
  const g=newGame();
  g.loot=[{kind:'coin',x:200,y:142,value:1}];
  const p=g.loot[0];
  g.effects.magnet=10;
  let frames=0;
  while(!p.used&&frames<30){
    g.step(1/120);frames++;
    assert.ok(p.pull);
    const dx=p.pull.x-g.pos,dy=p.pull.y-g.y;
    if(!p.used){assert.equal(g.coins,0);assert.ok(!Adventure.contact(dx,dy,'coin'))}
    else assert.ok(Adventure.contact(dx,dy,'coin'))
  }
  assert.ok(frames>9&&frames<30);
  assert.equal(g.coins,1);assert.equal(g.sparks.length,1);
  for(let i=0;i<60;i++)g.step(1/120);
  assert.equal(g.coins,1);
  const missed=newGame();
  missed.loot=[{kind:'coin',x:25,y:119,value:1}];
  for(let i=0;i<20;i++)missed.step(1/120);
  assert.equal(missed.coins,0);
  assert.equal(missed.loot.length,1)
});

test('la nuvola si raggiunge anche dopo avere perso la prima occasione',()=>{
  for(const start of [-.48,.05,.35,.76,1.12,1.57]){
    const g=newGame(),z=g.routes[0];
    assert.equal(z.kind,'cloud');
    while(g.stageTime<z.at-1&&!g.over)advance(g);
    while(g.stageTime<z.at+start&&!g.over)g.step(1/120);
    assert.ok(!g.over&&!g.air&&!z.taken);
    const coins=g.loot.filter(p=>p.surface===z&&p.x>g.pos);
    assert.ok(coins.length>0);
    g.jump();
    for(let i=0;i<100&&!z.taken;i++)g.step(1/120);
    assert.ok(z.taken,'ingresso a '+start);
    assert.equal(g.air,0);assert.ok(g.deckHeight()>100);
    assert.equal(g.deckHeight(),Nyd.platform(z,g.stageTime));
    for(const p of coins)assert.ok(g.loot.includes(p)||p.used);
    while(g.stageTime<z.end&&!g.over)g.step(1/120);
    assert.equal(g.deckHeight(),0);assert.ok(!g.over)
  }
});

test('ogni raccolta ha un solo percorso e tutti gli oggetti sono raggiungibili nei venti scenari',()=>{
  let total=0;
  for(let stage=0;stage<20;stage++){
    const g=newGame();
    if(stage){g.rank=2*stage;g.beginCourse()}
    const pending=new Set();let tail=-Infinity;
    while(!g.over&&!g.waiting){
      for(const p of g.loot){
        if(pending.has(p))continue;
        assert.ok(p.x-tail>=40,'ricompense sovrapposte nello scenario '+(stage+1));
        tail=p.x;pending.add(p)
      }
      advance(g)
    }
    assert.ok(!g.over);
    for(const p of pending){
      assert.ok(p.used,'scenario '+(stage+1)+' · '+p.kind+' a '+p.ob?.arrival);
      total++
    }
  }
  assert.ok(total>3500)
});

test('una sequenza ravvicinata di portale e geyser mantiene entrambe le interazioni',()=>{
  const bonus=[];
  const g=new Adventure.Runner(Nyd.profile(),(key,name)=>{if(key==='bonus')bonus.push(name)},
    Adventure.seeded('2026-12-03'));
  const portal=g.routes[1],jet=g.routes[2];
  assert.equal(portal.kind,'portal');assert.equal(jet.kind,'jet');
  assert.ok(jet.at-portal.end<1.6);
  while(!g.over&&g.stageTime<jet.last+.6)advance(g);
  assert.ok(!g.over&&bonus.includes('portal')&&bonus.includes('jet'))
});
