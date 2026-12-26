/* Adventure uses the same fixed-step clock and collision geometry as the original course. */
const Adventure=(()=>{
  const N=typeof module==='undefined'?Nyd:require('./core.js');
  const {distanceAt:D,velocity:V}=N;
  const courses=[
    ['palm','turtle'],['cart','lava'],['balloon','inverse'],['palm','eagle'],['ruin','cart'],
    ['turtle','wave'],['palm','ruin'],['ice','train'],['cart','eagle'],['balloon','ruin'],
    ['palm','hunt'],['train','inverse'],['turtle','wave'],['balloon','ice'],['eagle','lava'],
    ['cart','ice'],['train','hunt'],['inverse','balloon'],['wave','eagle'],['hunt','inverse']
  ];
  const titles={palm:'Sulle palme',turtle:'Gusci giganti',cart:'Carrello in miniera',lava:'Lava in salita',
    balloon:'Mongolfiere',inverse:'Gravità invertita',ruin:'Rovine in caduta',eagle:'Volo dell’aquila',
    wave:'Fuga dallo tsunami',ice:'Ghiaccio fragile',train:'Treno in corsa',hunt:'Predatore alle spalle',vault:'Grotta del tesoro'};
  const bosses=['Fauci di smeraldo','Titano di lava','Serpente lunare','Samurai dei petali','Scorpione dorato',
    'Kraken abissale','Custode di giada','Mammut dei ghiacci','Bisonte del canyon','Re delle torri',
    'Regina dei rovi','Colosso a molla','Capitano della baia','Bestia di zucchero','Drago della forgia',
    'Golem di quarzo','Sentinella al neon','Divoratore di stelle','Aquila del tuono','Drago dell’oscurità'];
  const powers={magnet:['Calamita',10],fire:['Furia',5],shield:['Scudo',Infinity],
    double:['Oro ×2',15],slow:['Tempo lento',5],wings:['Ali',8]};
  const goals=[['Raccogli 100 monete',100],['Corri 500 m in quota',500],['Fai 10 salti perfetti di fila',10],
    ['Sconfiggi un boss',1],['Apri la grotta del tesoro',1]];
  function mission(day){return Math.floor(Date.parse(day)/86400000)%goals.length}
  function seeded(day){
    let state=(Date.parse(day)/86400000+1)>>>0;
    return ()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296}
  }
  const ramp=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  function makeTrail(a,stage,kind,start,stop,rand){
    const first=a.findIndex(v=>v>=start),last=a.findLastIndex(v=>v<=stop);
    const at=a[first],end=a[last]+.53,parts=[];
    for(let i=first;i<=last;i++){
      const n=i-first,t=a[i],x=D(t,stage),gate=n%4===0;
      const gap=gate||(n%4===2||n%4===3&&rand()<.25);
      const half=gap?V(t,stage)*(gate?.125:.12+rand()*.05):0;
      parts.push({i,t,x,gate,gap,left:x-half,right:x+half})
    }
    const ledges=[];
    let left=parts[0].right;
    for(const p of parts.slice(1)){
      if(p.gap){ledges.push({left,right:p.left});left=p.right}
    }
    ledges.push({left,right:D(end-.28,stage)});
    return {kind,stage,at,end,first,last,parts,ledges}
  }
  function lift(z,t){
    const s=t-z.at;
    switch(z.kind){
      case 'turtle':return 165+18*Math.sin(s*3);
      case 'cart':case 'train':return 170+22*Math.sin(s*2.35);
      case 'balloon':return 164+26*Math.sin(s*2.8);
      case 'eagle':return 178+29*Math.sin(s*2);
      case 'lava':return 152+47*ramp(s/12);
      case 'ice':case 'ruin':return 177-20*(s%1.7)/1.7;
      default:return 166+9*Math.sin(s*1.7)
    }
  }
  class Runner extends N.Runner{
    reset(){
      this.upperCrash=false;this.lastDing=0;this.coins=0;this.highMeters=0;this.combo=this.streak=this.bossCount=this.rooms=0;
      this.passedFriends=new Set();this.friends=[];this.effects={};this.toast=null;
      super.reset()
    }
    progress(which){
      return [this.coins,Math.floor(this.highMeters),this.streak,this.bossCount,this.rooms][which]||0
    }
    plan(stage,start,epoch,endless=false){
      super.plan(stage,start,epoch,endless);
      this.diamonds=0;this.loot=[];this.upper=null;this.fall=null;this.trails=[];this.trail=null;
      this.boarded=null;this.vaultOpen=false;this.boss=null;this.blaze=null;this.effects={};this.alert=null;
      this.rings=new Map();this.gifts=new Map();this.toast=null;
      if(endless)return;
      const a=this.stream.arrivals,rand=this.random;
      const kinds=this.routes.slice(0,5).map(r=>r.kind);
      // Space the short interactions around the long forks and the two rests.
      this.routes=[27,36,47,63.4,91].map((t,i)=>{
        const target=t+rand()*.62;
        return N.routeAt(stage,a,kinds[i],a.findIndex(x=>x>=target))
      });
      // Keep the random obstacle stream identical if only one player opens the vault.
      this.stream.zones=this.routes;
      const [first,second]=courses[stage];
      this.trails=[makeTrail(a,stage,first,4.2,24.5,rand),makeTrail(a,stage,'vault',45,54,rand),
        makeTrail(a,stage,second,72,89,rand)];
      const lane=this.trails[0],solids=lane.parts.filter(p=>!p.gap);
      const picks=[solids[0],solids[Math.floor(solids.length/2)],solids.at(-1)];
      // Alternate the diamond sites among non-overlapping jump windows.
      for(let j=0;j<3;j++){
        const from=Math.floor(j*lane.parts.length/3),to=Math.floor((j+1)*lane.parts.length/3);
        const pool=lane.parts.slice(from,to).filter(p=>!p.gate);
        const part=pool[Math.floor(rand()*pool.length)]||picks[j];
        this.rings.set(part.i,true)
      }
      const gifts=Object.keys(powers);
      for(const t of [3,14,25,58,77,89]){
        const power=gifts.splice(Math.floor(rand()*gifts.length),1)[0];
        const i=a.findIndex((v,i)=>v>=t&&!this.rings.has(i)&&!this.gifts.has(i)&&!this.routes.some(r=>i>=r.first&&i<r.first+r.times.length));
        if(i>=0&&a[i]<98)this.gifts.set(i,power)
      }
      const hp=4+Math.floor(stage/7);
      this.boss={name:bosses[stage],hp,max:hp,impact:-1,defeated:0,shots:[]};
      for(let j=0;j<hp;j++){
        const i=a.findIndex(v=>v>=101+j*15/(hp-1));
        this.boss.shots.push(i)
      }
    }
    get treasure(){return this.vaultOpen&&this.stageTime>=45&&this.stageTime<55}
    get activeBoss(){return !!this.boss&&this.stageTime>=100&&this.stageTime<119.7&&!this.sequence}
    get inverted(){return this.trail?.kind==='inverse'&&this.stageTime>=this.trail.at-.91&&this.stageTime<this.trail.end+.08}
    active(key){return this.effects[key]>this.time}
    onTrack(z){return z&&this.stageTime>=z.at-.01&&this.stageTime<z.end}
    deckHeight(t=this.stageTime){
      if(this.upper)return lift(this.upper,t)*ramp((this.upper.end-t)/.32);
      if(this.fall)return this.fall.height*ramp(1-(t-this.fall.at)/.29);
      return super.deckHeight(t)
    }
    placeHill(ob,index){
      if(!ob.track&&!ob.bossShot&&ob.arrival<99&&!this.trails.some(z=>ob.arrival<z.at&&z.at-ob.arrival<1.6))super.placeHill(ob,index)
    }
    prepareObstacle(ob,index){
      const z=this.trails.find(r=>index>=r.first&&index<=r.last);
      if(z&&z.kind!=='vault'){
        ob.track=z;ob.part=z.parts[index-z.first];
        ob.choice=ob.part.gap;
        if(ob.special||!ob.h){
          ob.type=this.form.dangers.find(k=>k!=='bridge');ob.special=false;ob.w=32;ob.h=70;ob.sx=ob.sy=1
        }
        // Single threats on the deck line up with the lower track's obstacles.
        if(ob.choice)delete ob.group
      }
      if(this.boss?.shots.includes(index)){
        const e=this.form.encounter;
        Object.assign(ob,{type:e.type,w:e.w,h:e.h,special:true,choice:false,bossShot:true});delete ob.group
      }
      if(ob.arrival>=45&&ob.arrival<55&&this.vaultOpen)this.makeSafe(ob);
      this.addLoot(ob,index)
    }
    makeSafe(ob){
      ob.choice=true;ob.h=10;ob.special=false;ob.treasure=true;delete ob.group;
      const z=this.trails[1];
      if(ob.arrival>=z.at&&ob.arrival<=z.end){
        ob.track=z;ob.part=z.parts.find(p=>p.t===ob.arrival)
      }
    }
    addLoot(ob,index){
      const t=ob.arrival,track=ob.track;
      const special=this.rings.has(index)?'gem':this.gifts.get(index);
      const speed=V(t,this.island);
      const add=(kind,x,y,upper=false)=>this.loot.push({kind,x,y,upper,track,ob});
      const arc=ob.variant%4;
      const count=arc===0?1:arc===1?3:arc===2?4:5;
      for(let j=0;j<count;j++){
        const u=(j-(count-1)/2)*.103;
        const x=ob.x+speed*u;
        const y=ob.choice&&ob.part?.gate?48:52+N.height(.42+u);
        if(!special||Math.abs(u)>.115)add('coin',x,y);
        if(track&&(!special||Math.abs(u)>.115))add('coin',x,ob.part.gate?56:y,true)
      }
      if(special){
        add(special,ob.x,ob.part?.gate?54:226);
        if(track)add(special,ob.x,ob.part.gate?54:226,true)
      }
      if(ob.treasure){
        for(let i=-4;i<=4;i++)add('coin',ob.x+i*speed*.105,52)
      }
    }
    openVault(){
      this.vaultOpen=true;
      this.routes=this.routes.filter(r=>r.at<45||r.at>=55);
      for(const ob of this.obstacles){
        if(ob.arrival<45||ob.arrival>=55)continue;
        this.makeSafe(ob);
        this.loot=this.loot.filter(p=>p.ob!==ob);this.addLoot(ob,-1)
      }
    }
    say(label,key='gold',seconds=1.3){
      this.toast={label,key,end:this.time+seconds};
      this.report('reward',key)
    }
    collect(){
      const feet=this.y+this.deckHeight()+this.elevation(this.pos);
      const magnet=this.active('magnet'),twice=this.active('double');
      for(const p of this.loot){
        const dx=p.x-this.pos;
        if(p.used||dx< -100||dx>260)continue;
        const y=p.y+(p.upper?lift(p.track,this.stageTime):this.elevation(p.x));
        if(!(magnet&&p.kind==='coin'&&Math.abs(dx)<245)&&
          (Math.abs(dx)>40||Math.abs(feet+53-y)>69))continue;
        if(p.upper&&!this.upper&&!p.ob.part?.gap)continue;
        if(!p.upper&&this.upper&&p.track&&p.kind!=='coin')continue;
        p.used=true;
        if(p.kind==='coin'){
          this.coins+=(p.upper?2:1)*(twice?2:1);
          if(!this.lastDing||this.time-this.lastDing>.115){this.report('coin');this.lastDing=this.time}
        }else{
          if(p.ob.taken)continue;p.ob.taken=true;
          if(p.kind==='gem'){
            this.diamonds++;
            if(this.diamonds===3){this.openVault();this.say('3/3 · Grotta fra '+Math.ceil(45-this.stageTime)+' s','gem',2)}
            else this.say('Diamanti '+this.diamonds+'/3','gem')
          }else{
            this.effects[p.kind]=this.time+powers[p.kind][1];this.say(powers[p.kind][0]+'!','power')
          }
        }
      }
      while(this.loot.length&&this.loot[0].x<this.pos-400)this.loot.shift()
    }
    jump(){
      if(this.air||this.sequence||this.waiting||this.over)return super.jump();
      const z=this.trail,t=this.stageTime;
      const gate=z?.parts.find(p=>p.gap&&p.t>t+.09&&p.t-t<.74);
      if(z&&gate&&!this.upper){
        this.fall=null;this.launch('high',.84,239);this.report('jump');return
      }
      if(z&&this.upper&&gate&&['eagle','balloon'].includes(z.kind)){
        this.launch(z.kind==='eagle'?'flight':'bounce',.94,215);this.report('jump');return
      }
      if(this.active('wings')&&!this.route&&!this.upper&&!this.fall){
        this.launch('flight',.94,199);this.report('jump');return
      }
      super.jump()
    }
    moveJump(dt){
      const z=this.trail,t=this.stageTime;
      if(this.upper&&t>=this.upper.end)this.upper=null;
      if(this.fall&&t>=this.fall.at+.29)this.fall=null;
      if(z&&this.upper){
        const p=z.parts.find(p=>p.gap&&this.pos>=this.courseStart+p.left&&this.pos<this.courseStart+p.right);
        if(p&&!this.air&&this.boarded!==p){
          this.fall={at:t,height:this.deckHeight()};this.upper=null
        }
      }
      super.moveJump(dt);
      if(z&&!this.upper&&this.jumpKind==='high'&&this.y>=lift(z,t)){
        const p=z.parts.find(p=>p.gap&&t>=p.t&&t-p.t<=dt+.0001);
        if(p){this.upper=z;this.boarded=p;this.y-=this.deckHeight();this.report('board',z.kind)}
      }
      if(this.upper&&this.jumpKind==='high'&&this.air>.42&&this.y<=0){
        this.air=this.y=0;this.jumpKind='';this.report('land')
      }
    }
    upperHit(ob,dx){
      return this.upper&&ob.track===this.upper&&!ob.choice&&Math.abs(dx)<48&&this.y<57
    }
    collide(ob){
      if(this.active('fire')||this.active('shield')||this.active('grace')){
        if(!this.active('fire')&&!this.active('grace')){
          this.effects.shield=0;this.effects.grace=this.time+.64;this.say('Scudo usato','power')
        }
        ob.passed=true;ob.broken=true;this.streak=Math.max(this.streak,this.combo);this.combo=0;
        this.passedObstacle(ob);this.report('passed',ob);return
      }
      this.upperCrash=!!this.upper&&ob.track===this.upper;
      super.collide(ob)
    }
    passedObstacle(ob){
      if(ob.at&&!ob.choice&&!ob.broken){
        if(ob.precise)this.combo++;else this.combo=0;
        this.streak=Math.max(this.streak,this.combo);
        if(this.combo&&this.combo%5===0)this.say('Perfetti ×'+this.combo,'combo')
      }
      if(ob.bossShot&&this.boss.hp){
        this.boss.impact=this.time;this.boss.hp--;this.report('strike');
        if(!this.boss.hp){
          this.boss.defeated=this.time;this.bossCount++;this.coins+=50;
          this.say('Boss sconfitto · +50','boss',1.8)
        }
      }
    }
    step(dt){
      if(this.over||this.sequence||this.waiting)return super.step(dt);
      const before=this.pos,prior=this.treasure;
      this.trail=this.trails.find(z=>(z.kind!=='vault'||this.vaultOpen)&&this.stageTime>=z.at-1.6&&this.stageTime<z.end+.35)||null;
      if(this.active('slow'))dt*=.74;
      super.step(dt);
      if(this.sequence||this.over)return;
      if(this.upper)this.highMeters+=(this.pos-before)/36;
      if(!prior&&this.treasure){this.rooms++;this.say('Grotta del tesoro!','gem')}
      if(!this.clearRoad)this.collect();
      for(const o of this.obstacles){
        if(o.passed)continue;
        if(o.at-this.time>.02)break;
        if(this.air&&this.y>this.apex*.92)o.precise=true
      }
      for(const f of this.friends){
        if(this.meters<=f.m||this.passedFriends.has(f.id))continue;
        this.passedFriends.add(f.id);
        const next=this.friends.find(r=>r.m>this.meters);
        this.say('Superi '+f.name+'!'+(next?'  ·  '+next.name+' +'+(next.m-this.meters)+' m':''),'friend',1.65)
      }
    }
  }
  return {Runner,powers,courses,bosses,goals,mission,seeded,titles,lift}
})();
if(typeof module!=='undefined')module.exports=Adventure;
