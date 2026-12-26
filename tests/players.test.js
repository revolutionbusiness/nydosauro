'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const P=require('../players');
const {Runner,profile}=require('../core');

function device(){
  const data=new Map();
  return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
function run(storage,index,m,level=0){
  const best={m,level};
  return P.save(storage,P.open(storage),index,{best,last:best,sound:true})
}

test('la vecchia partita non viene importata nella classifica nuova',()=>{
  const storage=device();
  storage.setItem(P.legacy,JSON.stringify({best:{m:445,level:8},sound:false}));
  let table=P.open(storage);
  assert.equal(storage.getItem(P.legacy),null);
  assert.deepEqual(P.names,['Aldo','Nico','Annalisa','Crystal','Grazia','Ezio','Alessandra']);
  assert.equal(table.sound,false);
  assert.ok(P.standings(table).every(s=>!s.m&&!s.rank));
  assert.deepEqual(P.queue(table),[]);
  table=run(storage,4,50);
  assert.deepEqual(table,P.open(storage));
  assert.equal(P.standings(table)[0].name,'Grazia')
});
test('due telefoni, cambi di posizione, pari merito e nuovi tentativi da zero',async()=>{
  const first=device(),second=device(),cloud=P.clean();
  const fakeFetch=async(url,{method,body,credentials})=>{
    assert.equal(credentials,'omit');
    if(method==='POST')for(const s of JSON.parse(body)){
      assert.deepEqual(Object.keys(s).sort(),['id','level','m']);
      if(P.compare(s,cloud.rows[s.id].best)>0)cloud.rows[s.id].best={m:s.m,level:s.level}
    }
    return {ok:true,json:async()=>({rows:P.standings(cloud).filter(s=>s.m)})}
  };
  async function sync(storage){
    const table=P.open(storage);
    return P.reconcile(storage,table,await P.exchange(table,'/rank',fakeFetch))
  }
  run(first,2,29);
  await sync(first);
  assert.equal(P.standings(await sync(second))[0].m,29);
  run(second,1,30);
  await sync(second);
  const a=await sync(first);
  assert.equal(a.rows[1].last.m,0);
  assert.equal(a.rows[2].last.m,29);
  assert.equal(P.standings(a)[1].rank,2);
  run(first,2,30);
  await sync(first);
  assert.deepEqual(P.standings(await sync(second)).map(r=>r.rank),[1,1,0,0,0,0,0]);
  run(second,0,20);
  assert.deepEqual(P.standings(await sync(second)).map(r=>r.rank),[1,1,3,0,0,0,0]);
  const b=run(second,1,17);
  assert.equal(b.rows[1].best.m,30);
  assert.equal(b.rows[1].last.m,17);
  const g=new Runner(profile(b.rows[1]),()=>{});
  assert.equal(g.meters,0);assert.equal(g.level,0);assert.equal(g.save.best.m,30)
});
test('un guasto e una risposta in ritardo non cancellano i risultati in attesa',async()=>{
  const phone=device(),early=run(phone,3,12);
  await assert.rejects(P.exchange(early,'/rank',async()=>({ok:false})));
  assert.deepEqual(P.queue(P.open(phone)),[{id:3,m:12,level:0}]);
  const newer=run(phone,3,140);
  const result=P.reconcile(phone,newer,early);
  assert.deepEqual(P.queue(result),[{id:3,m:140,level:0}]);
  assert.deepEqual(P.queue(P.reconcile(phone,result,newer)),[]);
  assert.equal(P.open(phone).rows[3].best.m,140);
  const blocked=P.save(null,P.open(null),0,{best:{m:17,level:0},sound:true});
  assert.equal(blocked.rows[0].best.m,17)
});
test('i cinque profili esistenti conservano record e invii in attesa con Ezio e Alessandra',async()=>{
  const storage=device();
  const prior={sound:false,rows:Array.from({length:5},(_,id)=>({
    best:{m:30+id,level:0},last:{m:21,level:0},pending:id===4
  }))};
  storage.setItem('nydosauro.players.v16',JSON.stringify(prior));
  const table=P.open(storage);
  assert.deepEqual(table.rows.slice(0,5),prior.rows);
  assert.equal(table.sound,false);
  assert.deepEqual(P.standings(table).slice(5).map(r=>[r.name,r.m]),[['Ezio',0],['Alessandra',0]]);
  run(storage,5,45);run(storage,6,54);
  const updated=P.open(storage);
  assert.deepEqual(P.queue(updated).map(s=>s.id),[4,5,6]);
  const remote=await P.exchange(updated,'/v17',async()=>({ok:true,json:async()=>({rows:P.standings(updated)})}));
  const synced=P.reconcile(storage,updated,remote);
  assert.deepEqual(P.queue(synced),[]);
  assert.deepEqual(P.standings(synced).slice(0,3).map(r=>r.name),['Alessandra','Ezio','Grazia']);
  assert.equal(P.open(storage).rows[6].best.m,54)
});
