/* Adventure uses the same fixed-step clock and collision geometry as the original course. */
const Adventure=(()=>{
  const N=typeof module==='undefined'?Nyd:require('./core.js');
  const {distanceAt:D}=N;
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
  // Lay out islands in time, so that each gap stays jumpable even at top speed.
  // A ledge describes solid ground, not a row of invisible triggers.
  function makeTrail(a,stage,kind,start,stop,rand){
    const first=a.findIndex(v=>v>=start),last=a.findLastIndex(v=>v<=stop);
    const at=a[first],end=a[last]+.64,parts=[],ledges=[];
    let next=first,left=0;
    for(let i=first;i<=last;i++){
      const t=a[i],gate=i===first,gap=i===next;
      const half=gap?(gate?.12:.17+.095*rand()):0;
      const p={i,t,x:D(t,stage),gate,gap,left:D(t-half,stage),right:D(t+half,stage)};
      if(gap){
        if(!gate)ledges.push({left,right:p.left});
        left=p.right;
        next=i+2+Math.floor(rand()*2);
        if(next===last)next++
      }
      parts.push(p)
    }
    ledges.push({left,right:D(end-.32,stage)});
    return {kind,stage,at,end,first,last,parts,ledges}
  }
  function lift(z,t){
    const s=t-z.at;
    switch(z.kind){
      case 'turtle':return 148+13*Math.sin(s*2.7);
      case 'cart':case 'train':return 155+13*Math.sin(s*2.1);
      case 'balloon':return 146+19*Math.sin(s*2.3);
      case 'eagle':return 150+18*Math.sin(s*1.9);
      case 'lava':return 132+33*ramp(s/10);
      case 'ice':case 'ruin':return 153+6*Math.cos(s*3);
      default:return 152+5*Math.sin(s*1.7)
    }
  }

  // Pick a rhythm first, then fit the obstacles and the rewards to it.
  // The opening teaches the jump, the second arc contains a diamond, then
  // a safe floating route lets the player experiment with landing.
  function beats(stage,rand){
    const times=[],difficulty=stage/19;
    const phrase=[
      [1.32,1.51,1.97],[1.92,1.18,1.25,1.78],[1.62,1.38,1.79],
      [1.18,1.13,1.62,2.13],[1.53,1.97,1.23],[1.82,1.56,1.11,1.44]
    ];
    let last=-1;
    function segment(t,end){
      let list=[];
      times.push(t);
      while(end-t>2.21){
        if(!list.length){
          last=(last+1+Math.floor(rand()*(phrase.length-1)))%phrase.length;
          list=phrase[last].slice()
        }
        let gap=list.shift()+.17*(rand()-.5)+.1*(1-t/120)-.12*difficulty;
        gap=Math.max(1.07,Math.min(2.17,gap,end-1.08-t));
        t+=gap;times.push(t)
      }
      times.push(end)
    }
    times.push(stage?3.7+rand()*.16:2.48+rand()*.13);
    times.push(stage?5.36+rand()*.18:4.34+rand()*.23);
    segment((stage?7.2:6.42)+rand()*.16,12.58+rand()*.2);
    segment(14.25+rand()*.24,24.32+rand()*.31);
    segment(26.29+rand()*.14,43.32+rand()*.20);
    segment(45.2+rand()*.15,53.8+rand()*.18);
    segment(55.62+rand()*.19,58.9+rand()*.11);
    segment(63.44+rand()*.22,70.54+rand()*.13);
    segment(72.5+rand()*.18,88.36+rand()*.13);
    segment(90.35+rand()*.21,98.58+rand()*.17);
    segment(100.65+rand()*.19,118.88+rand()*.15);
    return times
  }
  // Loot and dragon positions are in world units. The small inset circles
  // are inside the face and body even on the first, smallest dragon.
  function contact(dx,dy,kind){
    const r=kind==='coin'?35:43;
    return (dx-18)**2+(dy-64)**2<=r*r||(dx+13)**2+(dy-39)**2<=r*r
  }
  class Runner extends N.Runner{
    reset(){
      this.lastDing=0;this.coins=0;this.highMeters=0;this.combo=this.streak=this.bossCount=this.rooms=0;
      this.passedFriends=new Set();this.friends=[];this.effects={};this.toast=null;
      super.reset()
    }
    progress(which){
      return [this.coins,Math.floor(this.highMeters),this.streak,this.bossCount,this.rooms][which]||0
    }
    plan(stage,start,epoch,endless=false){
      super.plan(stage,start,epoch,endless);
      this.diamonds=0;this.loot=[];this.upper=null;this.fall=null;this.trails=[];this.trail=null;
      this.sparks=[];this.streakCoins=0;this.lastCoin=-10;
      this.vaultOpen=false;this.boss=null;
      this.rings=new Set();this.gifts=new Map();this.toast=null;
      if(endless)return;
      const rand=this.random,a=beats(stage,rand);
      this.stream.arrivals=a;this.next=start+D(a[0],stage);
      const kinds=this.routes.slice(0,5).map(r=>r.kind);
      const opening=stage===0?'cloud':kinds.find(k=>k==='cloud'||k==='high')||kinds.find(k=>k!=='portal');
      kinds.splice(kinds.indexOf(opening),1);kinds.unshift(opening);
      let nextFree=0;
      this.routes=[6,28,36,63,90].map((t,i)=>{
        const r=N.routeAt(stage,a,kinds[i],Math.max(nextFree,a.findIndex(x=>x>=t)));
        nextFree=r.first+r.times.length;
        return r
      });
      this.stream.zones=this.routes;
      const [first,second]=courses[stage];
      this.trails=[makeTrail(a,stage,first,14,25,rand),makeTrail(a,stage,'vault',45,54,rand),
        makeTrail(a,stage,second,72,89,rand)];
      // Each gem has its own jump, away from moving platforms and other pickups.
      for(const i of [1,a.findLastIndex(t=>t<13),a.findIndex(t=>t>=26)])this.rings.add(i);
      this.stream.specialAt=a.findIndex(t=>t>=15);
      this.stream.groupIn=a.findIndex(t=>t>=17);
      const gifts=Object.keys(powers);
      for(const t of [16,31,40.5,56,75,94]){
        const power=gifts.splice(Math.floor(rand()*gifts.length),1)[0];
        const i=a.findIndex((v,i)=>v>=t&&!this.rings.has(i)&&!this.gifts.has(i)&&
          !this.routes.some(r=>i>=r.first&&i<r.first+r.times.length)&&
          !this.trails.some(r=>r.parts.some(p=>p.i===i&&p.gap)));
        if(i>=0&&a[i]<99)this.gifts.set(i,power)
      }
      if(!stage)for(let i=0;i<4;i++)this.loot.push({x:D(.66+i*.21,0),y:53,kind:'coin',value:1});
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
      if(!ob.track&&!ob.treasure&&!this.rings.has(index)&&!ob.bossShot&&ob.arrival<99&&!this.trails.some(z=>ob.arrival<z.at&&z.at-ob.arrival<1.6))super.placeHill(ob,index);
      this.addLoot(ob,index)
    }
    regularHazard(ob){
      const picks=this.form.dangers.filter(id=>id!=='bridge');
      ob.type=picks[ob.variant%picks.length];
      [ob.w,ob.h]=N.sizes[ob.type];ob.special=false;ob.sx=ob.sy=1
    }
    prepareObstacle(ob,index){
      const z=this.trails.find(r=>(r.kind!=='vault'||this.vaultOpen)&&index>=r.first&&index<=r.last);
      if(z){
        ob.track=z;ob.part=z.parts[index-z.first];
        ob.choice=ob.part.gap;
        if(ob.special||!ob.h)this.regularHazard(ob)
        delete ob.group;
        if(z.kind==='vault'){
          ob.choice=true;ob.h=10;ob.special=false;ob.treasure=true
        }
      }
      if(this.boss&&index>this.boss.shots.at(-1)){
        // The last counter is the finale. Let the player enjoy the victory.
        ob.choice=true;ob.h=10;ob.special=false;ob.finishRun=true;delete ob.group
      }else if(this.boss?.shots.includes(index)){
        const e=this.form.encounter;
        Object.assign(ob,{type:e.type,w:e.w,h:e.h,special:true,choice:false,bossShot:true});delete ob.group
      }
      if(this.rings.has(index)||this.gifts.has(index)){
        delete ob.group;
        if(ob.special||!ob.h)this.regularHazard(ob)
      }
    }
    addLoot(ob,index){
      const t=ob.arrival,track=ob.track,z=ob.zone;
      const prize=this.rings.has(index)?'gem':this.gifts.get(index);
      const add=(offset,y,kind='coin',surface=null)=>{
        const x=this.courseStart+D(t+offset,this.island);
        this.loot.push({x,y,kind,surface,value:surface?2:1,ob})
      };
      // The coins form a single physical line. Their shape does not change
      // when the player passes below it, jumps late or misses a platform.
      const hop=(u,apex,duration)=>N.jumpRise('',u,duration,apex);
      const sky=z&&(z.kind==='cloud'||z.kind==='high');
      const surface=track||(sky?z:null);
      if(surface){
        const entrance=track?ob.part.gate:index===z.first;
        if(entrance){
          for(const d of [-.26,-.12,.02,.16])add(d,53+hop(.42+d,203));
          add(.34,55,'coin',surface);
        }else if(ob.part?.gap){
          // A jump over the break earns an arc of double-value coins.
          const glide=track.kind==='eagle',long=glide||track.kind==='balloon';
          for(const d of [-.27,-.135,0,.135,.27]){
            const y=N.jumpRise(glide?'flight':'',.42+d,long?.94:.84,long?190:182);
            add(d,52+y,'coin',surface)
          }
        }else{
          const n=prize?3:ob.variant%3===0?5:3;
          for(let j=0;j<n;j++){
            const offset=j-(n-1)/2;
            add(offset*.142,54,offset===0&&prize?prize:'coin',surface)
          }
        }
        return
      }
      if(ob.finishRun){
        for(const d of [-.22,-.11,0,.11,.22])add(d,53);
        return
      }
      if(ob.treasure){
        for(let i=-2;i<=2;i++)add(i*.14,55);
        return
      }
      if(z&&['wind','jet','flight'].includes(z.kind)){
        const high=z.kind==='wind'?236:z.kind==='jet'?256:215;
        const duration=z.last-z.at+.79;
        for(const d of [-.125,0,.125]){
          const air=t-z.at+.42+d;
          const rise=N.jumpRise(z.kind,air,duration,high);
          add(d,52+rise+(z.kind==='flight'?(1-air/duration)*60:0))
        }
        return
      }
      if(z&&(z.kind==='spring'||z.kind==='chain')&&index>z.first){
        // The pad throws the player over this obstacle. Leave the pads clear.
        if(index===z.first+z.times.length-1)add(-.28,272);
        return
      }
      if(ob.bossShot)return;
      if(!prize&&index>2&&!z&&ob.variant%5===0)return;
      const moon=z?.kind==='moon',water=z?.kind==='water';
      const duration=moon?Math.min(1.34,(this.stream.arrivals[index+1]??t+1.6)-t-.09):water?.78:.84;
      const apex=moon?214:water?165:182;
      const first=this.elevation(this.courseStart+D(t-.42,this.island));
      const last=this.elevation(this.courseStart+D(t-.42+duration,this.island));
      const slots=prize?[-.21,0,.21]:index===0||ob.variant%4===0?
        [-.29,-.145,0,.145,.29]:ob.variant%4===1?[0]:[-.17,0,.17];
      for(const d of slots){
        const u=.42+d,base=first+(last-first)*u/duration;
        add(d,base+53+hop(u,apex,duration),d===0&&prize?prize:'coin')
      }
    }
    lootHeight(p,t=this.stageTime){
      const z=p.surface;
      if(!z)return p.y;
      return p.y+(z.ledges?lift(z,t):N.platform(z,t))
    }
    say(label,key='gold',seconds=1.3){
      this.toast={label,key,end:this.time+seconds};
      this.report('reward',key)
    }
    collect(dt){
      const feet=this.y+this.deckHeight()+this.elevation(this.pos);
      const magnet=this.active('magnet'),twice=this.active('double');
      for(const p of this.loot){
        if(p.used)continue;
        let x=p.x,y=this.lootHeight(p);
        if(!p.pull&&x-this.pos>245)continue;
        if(!p.pull&&magnet&&p.kind==='coin'&&x>=this.pos+70&&Math.abs(feet+55-y)<196){
          p.pull={x,y,age:0}
        }
        if(p.pull){
          // A magnet draws the actual sprite to the dragon. Its flight takes
          // time, and even a magnet must pass the normal contact test.
          const q=p.pull;q.age+=dt;
          const u=ramp(q.age/.185);
          x=q.x=p.x+(this.pos+12-p.x)*u;
          y=q.y=y+(feet+60-y)*u
        }
        if(!contact(x-this.pos,y-feet,p.kind))continue;
        p.used=true;
        this.sparks.push({x,y,t:this.time,gem:p.kind!=='coin'});
        if(p.kind==='coin'){
          this.coins+=p.value*(twice?2:1);
          this.streakCoins=this.time-this.lastCoin<.38?this.streakCoins+1:1;
          this.lastCoin=this.time;
          if(this.time-this.lastDing>.085){this.report('coin',this.streakCoins);this.lastDing=this.time}
        }else if(p.kind==='gem'){
          this.diamonds++;
          if(this.diamonds===3){this.vaultOpen=true;this.say('Grotta sbloccata!','gem',2)}
          else this.say('Diamanti '+this.diamonds+'/3','gem')
        }else{
          this.effects[p.kind]=this.time+powers[p.kind][1];this.say(powers[p.kind][0]+'!','power')
        }
      }
      while(this.sparks.length&&this.time-this.sparks[0].t>.275)this.sparks.shift();
      while(this.loot.length&&this.loot[0].x<this.pos-640)this.loot.shift()
    }
    jump(){
      if(this.air||this.sequence||this.waiting||this.over)return super.jump();
      const z=this.trail,t=this.stageTime;
      if(z&&t>=z.at-.87&&t<z.end-.28){
        if(!this.upper){
          // A slightly late tap at the edge keeps the height already gained.
          const coyote=this.fall&&t-this.fall.at<.115;
          const from=this.deckHeight();
          this.fall=null;
          if(coyote)this.upper=z;
          this.launch(coyote?'':'climb',.84,coyote?182:203);
          if(!coyote)this.takeoff+=from;
          this.report('jump');return
        }
        if(['eagle','balloon'].includes(z.kind)){
          this.launch(z.kind==='eagle'?'flight':'bounce',.94,190);this.report('jump');return
        }
      }
      if(this.active('wings')&&!this.route&&!z&&!this.fall){
        this.launch('glide',.94,184);this.report('jump');return
      }
      super.jump()
    }
    moveJump(dt){
      const z=this.trail,t=this.stageTime;
      if(this.upper&&t>=this.upper.end)this.upper=null;
      if(this.fall&&t>=this.fall.at+.29)this.fall=null;
      const prev=this.y,wasAir=this.air;
      super.moveJump(dt);
      if(!z||t<z.at-.2||t>=z.end-.32)return;
      const x=this.pos-this.courseStart;
      const solid=z.ledges.some(l=>x>=l.left-18&&x<=l.right+18);
      if(this.upper&&!solid&&!this.air){
        this.fall={at:t,height:this.deckHeight()};this.upper=null
      }else if(!this.upper&&wasAir&&solid&&prev>=lift(z,t-dt)&&this.y<=lift(z,t)){
        this.upper=z;this.fall=null;this.air=this.y=0;this.jumpKind='';
        this.report('board',z.kind);this.report('land');
        if(this.queued>0)this.jump()
      }
    }
    collide(ob){
      if(this.active('fire')||this.active('shield')||this.active('grace')){
        if(!this.active('fire')&&!this.active('grace')){
          this.effects.shield=0;this.effects.grace=this.time+.64;this.say('Scudo usato','power')
        }
        ob.passed=true;ob.broken=true;this.streak=Math.max(this.streak,this.combo);this.combo=0;
        this.passedObstacle(ob);this.report('passed',ob);return
      }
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
      if(this.upper||(this.route?.taken&&this.deckHeight()>0))this.highMeters+=(this.pos-before)/36;
      if(!prior&&this.treasure){this.rooms++;this.report('reward','gem')}
      if(!this.clearRoad)this.collect(dt);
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
  return {Runner,contact,powers,courses,bosses,goals,mission,seeded,titles,lift}
})();
if(typeof module!=='undefined')module.exports=Adventure;
