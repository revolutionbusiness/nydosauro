/* Permanent cosmetics never affect the competitive physics. */
const Vault=(()=>{
  const course=typeof module==='undefined'?Adventure:require('./adventure.js');
  const league=typeof module==='undefined'?Players:require('./players.js');
  const items=[
    ['Cappello safari',100,'Un copricapo da esploratore.'],
    ['Occhiali da sole',200,'Lenti scure con riflessi azzurri.'],
    ['Bandana di fuoco',350,'Un nastro rosso che sventola in corsa.'],
    ['Salto stellare',500,'Stelle dorate a ogni salto.'],
    ['Mini drago',1000,'Un piccolo compagno in volo.'],
    ['Armatura solare',2500,'Scaglie e spallacci d’oro.'],
    ['Drago leggendario',5000,'Una corona di cristallo e un’aura viola.']
  ];
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
  const blank=()=>({wallet:Array.from({length:7},(_,id)=>({id,cash:0,owned:0,gear:-1})),daily:[],day:today()});
  const key='nydosauro.vault.v18',prefix=key+'.run.';
  const uuid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);
  function open(storage,remote,onChange){
    const pending=new Map();
    let data=blank(),busy=false,extra=false,available=!remote;
    try{
      const cached=JSON.parse(storage.getItem(key)||'null');
      if(cached?.wallet?.length===7&&Array.isArray(cached.daily))data=cached;
    }catch{}
    try{
      for(let j=0;j<storage.length;j++){
        const k=storage.key(j);
        if(k?.startsWith(prefix)){
          let entry;
          try{entry=JSON.parse(storage.getItem(k))}catch{continue}
          if(entry?.run&&prefix+entry.run===k&&entry.m>0&&entry.id>=0&&entry.id<7)pending.set(entry.run,entry)
        }
      }
    }catch{}
    const persist=()=>{try{storage.setItem(key,JSON.stringify(data))}catch{}};
    function newDay(){
      const day=today();if(data.day!==day){data.day=day;data.daily=[]}
    }
    function applyLocal(entry){
      const w=data.wallet[entry.id];w.cash+=entry.coins-(pending.get(entry.run)?.coins||0);
      if(entry.day===data.day){
        let row=data.daily.find(r=>r.id===entry.id);
        if(!row){row={id:entry.id,m:0,level:0,won:0};data.daily.push(row)}
        if(entry.m>=row.m){row.m=entry.m;row.level=entry.level}
        if(!row.won&&entry.progress>=course.goals[course.mission(data.day)][1]){row.won=1;w.cash+=100}
      }
    }
    function deposit(entry,final=false){
      if(!entry.m)return;
      if(!remote){newDay();applyLocal(entry);persist()}
      if(remote||!final)pending.set(entry.run,entry);else pending.delete(entry.run);
      if(remote){
        try{storage.setItem(prefix+entry.run,JSON.stringify(entry))}catch{}
        sync()
      }else onChange()
    }
    function dailyTable(){
      const rows=league.clean().rows;
      const apply=r=>{
        const current=rows[r.id];
        if(current&&r.m>=current.best.m)current.best={m:r.m,level:r.level}
      };
      for(const row of data.daily)apply(row);
      for(const row of pending.values())if(row.day===data.day)apply(row);
      return {rows}
    }
    async function sync(order=null){
      if(!remote){
        newDay();
        if(order){
          const w=data.wallet[order.id],i=order.item;
          if(i!==-1&&!(w.owned&(1<<i))){
            if(!order.buy||w.cash<items[i][1])return false;
            w.owned|=1<<i;w.cash-=items[i][1]
          }
          w.gear=i;persist()
        }
        onChange();return true
      }
      if(busy){
        if(!order)extra=true;
        return false
      }
      busy=true;
      const runs=Array.from(pending.values()).slice(0,24);
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7500);
      try{
        const post=!!(runs.length||order);
        const r=await fetch(remote,{method:post?'POST':'GET',body:post?JSON.stringify({runs,order}):undefined,
          cache:'no-store',credentials:'omit',signal:controller.signal,keepalive:true});
        if(!r.ok)throw Error('archive');
        const result=await r.json();
        if(result.wallet?.length!==7||!Array.isArray(result.daily)||!result.day)throw Error('data');
        data={wallet:result.wallet,day:result.day,daily:result.daily};available=true;persist();
        for(const entry of runs){
          if(pending.get(entry.run)!==entry)continue;
          pending.delete(entry.run);
          try{storage.removeItem(prefix+entry.run)}catch{}
        }
        if(pending.size)extra=true;
        return result.accepted
      }catch{available=false;newDay();return false}
      finally{
        clearTimeout(timer);busy=false;onChange();
        if(extra){extra=false;sync()}
      }
    }
    return {get data(){return data},get busy(){return busy},get available(){return available},
      get waiting(){return remote&&pending.size>0},deposit,sync,newDay,dailyTable}
  }
  return {open,items,today,uuid}
})();
if(typeof module!=='undefined')module.exports=Vault;
