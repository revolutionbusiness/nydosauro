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
  if(o&&!g.air&&o.at-g.time<=.42&&(!g.deckHeight()||g.upper)&&!(lower&&o.choice))g.jump();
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
    }else assert.equal(g.highMeters,0);
    results.push(g.coins);
    g.startNext();
    for(let i=0;i<1800;i++)advance(g,lower);
    assert.ok(!g.over);assert.ok(g.gained>2400);
    g.reset();assert.equal(g.coins,0);assert.equal(g.bossCount,0);assert.equal(g.diamonds,0);
    assert.equal(g.level,0);assert.equal(g.meters,0)
  }
  assert.ok(results[0]>results[1])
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
