/* The server holds only maxima. Last runs, sound and the upload queue stay on device. */
const Players=(()=>{
  const names=['Aldo','Nico','Annalisa','Crystal','Grazia','Ezio','Alessandra'];
  const key='nydosauro.players.v17',previous='nydosauro.players.v16',legacy='nydosauro.score.v1';
  const empty=()=>({m:0,level:0});
  function score(s){
    if(!Number.isSafeInteger(s?.m)||s.m<1||s.m>1e9)return empty();
    return {m:s.m,level:Number.isInteger(s.level)&&s.level>=0&&s.level<40?s.level:0}
  }
  function clean(raw){
    return {sound:raw?.sound!==false,rows:names.map((name,i)=>{
      const row=raw?.rows?.[i];
      return {best:score(row?.best),last:score(row?.last),pending:!!row?.pending}
    })}
  }
  function parse(value){
    try{return JSON.parse(value)}catch{return null}
  }
  function open(storage){
    let table=clean();
    try{
      const data=parse(storage.getItem(key)),old=parse(storage.getItem(legacy));
      // Keep the five existing records and unsent runs. Old tabs cannot truncate the new list.
      const prior=data?null:parse(storage.getItem(previous));
      table=clean(data||(prior&&{sound:prior.sound,rows:prior.rows?.slice?.(0,5)})||{sound:old?.sound});
      if(!data)storage.setItem(key,JSON.stringify(table));
      storage.removeItem(legacy)
    }catch{}
    return table
  }
  const compare=(a,b)=>a.m-b.m||a.level-b.level;
  function merge(table,other){
    for(let i=0;i<names.length;i++){
      const row=table.rows[i],record=score(other?.rows?.[i]?.best);
      if(compare(record,row.best)>0)row.best=record
    }
    return table
  }
  function save(storage,table,player,run){
    let current=clean(table);
    try{
      const cached=parse(storage.getItem(key));
      if(cached)current=merge(clean(cached),table)
    }catch{}
    current.sound=run.sound;
    if(player>=0&&player<names.length){
      const row=current.rows[player];
      row.last=score(run.last);
      if(compare(run.best,row.best)>0){row.best=score(run.best);row.pending=true}
    }
    try{storage.setItem(key,JSON.stringify(current))}catch{}
    return current
  }
  function standings(table){
    const rows=table.rows.map((r,id)=>({id,name:names[id],...r.best}));
    rows.sort((a,b)=>compare(b,a)||a.id-b.id);
    for(let i=0;i<rows.length;i++){
      const r=rows[i];
      r.rank=!r.m?0:i&&compare(r,rows[i-1])===0?rows[i-1].rank:i+1
    }
    return rows
  }
  function queue(table){
    return table.rows.flatMap(({best,pending},id)=>pending&&best.m?[{id,...best}]:[])
  }
  async function exchange(table,url,fetcher=fetch){
    const changes=queue(table),controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),6000);
    try{
      const response=await fetcher(url,{method:changes.length?'POST':'GET',
        body:changes.length?JSON.stringify(changes):undefined,
        cache:'no-store',credentials:'omit',signal:controller.signal,keepalive:true});
      if(!response.ok)throw Error('server');
      const {rows}=await response.json();
      if(!Array.isArray(rows)||rows.length>names.length)throw Error('rows');
      const remote=clean();
      for(const row of rows){
        if(!Number.isInteger(row?.id)||!remote.rows[row.id]||!score(row).m)throw Error('row');
        remote.rows[row.id].best=score(row)
      }
      return remote
    }finally{clearTimeout(timer)}
  }
  function reconcile(storage,table,remote){
    // A run can finish while a previous upload is still in flight.
    const current=clean(table);
    try{
      const other=parse(storage.getItem(key));
      if(other){
        const cached=clean(other);
        cached.rows.forEach((row,i)=>{
          if(compare(row.best,current.rows[i].best)>=0)current.rows[i]=row
        })
      }
    }catch{}
    merge(current,remote);
    current.rows.forEach((row,i)=>{
      if(compare(remote.rows[i].best,row.best)>=0)row.pending=false
    });
    try{storage.setItem(key,JSON.stringify(current))}catch{}
    return current
  }
  return {names,key,legacy,clean,open,save,standings,merge,compare,exchange,reconcile,queue}
})();
if(typeof module!=='undefined')module.exports=Players;
