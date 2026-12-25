/* Nydosauro · simulation in world units, independent of screen size. */
const Nyd = (() => {
  const DURATION=120, TRANSFORM=6;
  // Biomes, palettes and hazards.
  const table = [
    ['Cucciolo', 'Laguna smeraldo', 'lagoon', 'abef42 00a475 fff18c ff6b23 90e732'],
    ['Crestafiamma','Vulcano corallo','volcano','ffbe35 f14924 fff990 ff392a ff9741'],
    ['Lunardente','Isole della luna','moon','da8fff 7044ce 9bffff ff79cf 43dada'],
    ['Ronin','Valle dei ciliegi','sakura','ffbcc5 f14982 fff1be f23b70 f699b7'],
    ['Faraone','Oasi del Sole','desert','4be8d9 0458ad fff08a ffad25 e6bb44'],
    ['Tritone','Atlantide','atlantis','58ffcc 107bd5 fff589 f88361 2cdccd'],
    ['Quetzal','Tempio di giada','jungle','ace742 008953 ffe587 f92f54 8ed738'],
    ['Frost','Ghiacciai boreali','ice','d5ffff 3688e2 fdfefe 6befff 97f9ff'],
    ['Sceriffo','Canyon dei giganti','canyon','ffdf77 d55e26 fff0a7 ed4331 f9a347'],
    ['Cavaliere','Castello nel cielo','castle','86dbff 335ac5 ffe590 f6483c 93e557'],
    ['Spiritello','Bosco incantato','forest','e596ff 8234be c9ff9d ff566e b965f9'],
    ['Ingranaggio','Città del tempo','clockwork','ffc351 935134 9dffff e04624 d0a048'],
    ['Corsaro','Baia dei pirati','pirates','7edbd1 174987 fff0a6 eb284d 4fcfa3'],
    ['Caramello','Dolcilandia','candy','ffa4df be3974 fff2ac 68fcdf f78bd8'],
    ['Drago di lava','Forgia dei draghi','dragon','ff6632 762150 ffcf45 ffdd24 ff792a'],
    ['Diamante','Grotta di cristallo','gem','99fcff 6952ed ffe6ff ee9aff 76ceff'],
    ['Cyber','Metropoli neon','neon','4fdafa 2e297e f6ff92 ff39ae 34ffe5'],
    ['Astronauta','Oltre le stelle','orbit','f6f7ff 736bcf 6fffee ff733d b992ff'],
    ['Fulmine','Trono dei fulmini','storm','8fafff 3327ab ffff98 ffd243 cbb1fc'],
    ['Celestiale','Portale infinito','eternity','fff991 ff9d16 ffed98 92fdff ffd962']
  ];
  // Each five-part cast belongs to just one world.
  const casts=[
    'plant crab croc shell urchin',
    'magma geyser crater meteor lavaMask',
    'ghost crescent star moonbug moth',
    'fan oni torii katana lantern',
    'scorpion sphinx sunDisk cactus scarab',
    'eel puffer trident tentacle seahorse',
    'cobra totem mask fern idol',
    'snowman iceberg penguin narwhal icicle',
    'log bison skull wagon vulture',
    'bridge knight rook catapult shield',
    'spider bat mushroom stump owl',
    'saw clock spring cog hourglass',
    'mimic anchor cannon barrel pirateFlag',
    'slime donut pop cake chocolate',
    'dragon forge anvil hammer wyvern',
    'crystal geode prism quartzGolem amethyst',
    'drone bot laser arcade disk',
    'rocket ufo satellite planet alien',
    'bolt tornado raincloud rod wind',
    'infinity eye portal crown comet'
  ];
  const traits=[
    'Cucciolo','Cresta ramata','Corna di lava','Coda a lama',
    'Segni lunari','Vela dorsale','Fascia del ronin','Elmo a mezzaluna',
    'Collare del faraone','Occhio del Sole','Pinne marine','Corno di tritone',
    'Piume di giada','Zanne titaniche','Cresta glaciale','Visiera di ghiaccio',
    'Gambali di bronzo','Coda a mazza','Elmo del guardiano','Pennacchio reale',
    'Prime ali','Ali spiegate','Lente del tempo','Ali meccaniche',
    'Tricorno pirata','Barba del capitano','Corna a spirale','Ali dentate',
    'Muso corazzato','Ali di magma','Drago di cristallo','Ali di quarzo',
    'Visore laser','Mascella d’oro','Orbita solare','Doppie ali',
    'Corona del tuono','Ali di fulmine','Aureola celeste','Drago supremo'
  ];
  const islands=table.map(([name,place,bg,colors],i)=>{
    const [skin,shade,trim,crest,grass]=colors.split(' ').map(c=>'#'+c);
    const dangers=casts[i].split(' ');
    return {name,place,bg,skin,shade,trim,crest,grass,stage:i,dangers};
  });
  const forms=islands.flatMap((f,i)=>[false,true].map(elite=>{
    const level=2*i+Number(elite);
    return {...f,elite,level,trait:traits[level],
      magnet:60+level*1.25, cost:22-Math.floor(level/4), armor:level>=19?2:1};
  }));
  const sizes = {
    ...Object.fromEntries(islands.flatMap(f=>f.dangers.map(key=>[key,[32,74]]))),
    croc:[41,50],shell:[31,62],urchin:[35,65],scarab:[39,56],narwhal:[37,61],bison:[38,62],
    tentacle:[29,75],trident:[30,81],barrel:[30,66],ufo:[40,62],infinity:[38,65],wind:[36,64],
    plant:[26,69], crab:[38,51], bridge:[74,0], totem:[30,85], magma:[36,70], crystal:[43,72],
    slime:[36,50],puffer:[34,72],log:[46,51],bat:[32,78],geyser:[29,89],scorpion:[42,66],
    ghost:[28,76],drone:[35,80],bolt:[26,88],spider:[37,56],mimic:[37,61],cobra:[28,80],
    eel:[42,54],snowman:[30,86],saw:[36,74]
  };
  const JUMP=.84, APEX=182;
  const height = t => Math.max(0,APEX*4*t/JUMP*(1-t/JUMP));
  // Fast initial ramp, then a sustained acceleration through the finish.
  const velocity = (seconds,stage=0) => {
    const t=Math.min(seconds,DURATION),u=t/DURATION;
    return 375+stage*3+205*(1-Math.exp(-t/14))+120*u+106*u*u
  };
  // Integral of velocity. Schedule the gaps in seconds, even during acceleration.
  function distanceAt(seconds,stage){
    const t=Math.min(seconds,DURATION),u=t/DURATION;
    return (580+stage*3+60*u+106*u*u/3)*t+2870*Math.expm1(-t/14)
      +Math.max(0,seconds-DURATION)*velocity(DURATION,stage)
  }
  const reward = {gem:2,fruit:10,egg:30};
  const power = i => i===19 ? 'Puoi accumulare due scudi!' :
    i===39 ? 'Evoluzione suprema!' : i%4 ? 'Magnete più potente!' : 'Scudo ogni '+forms[i].cost+' gemme!';
  const clean = v => Number.isSafeInteger(v) && v >= 0 ? Math.min(v,1e9) : 0;
  function profile(data={}) {
    const score = o=>({m:clean(o?.m), level:Math.min(clean(o?.level),forms.length-1)});
    return {best:score(data?.best),last:score(data?.last),sound:data?.sound!==false};
  }
  class Runner {
    constructor(save,report=()=>{},random=Math.random) {
      this.save=save; this.report=report; this.random=random;
      this.reset();
    }
    get level(){return this.rank}
    get remaining(){return Math.max(0,DURATION-this.stageTime)}
    get growth(){return Math.min(1,(this.stageTime+Math.min(12,(this.gained-this.baseXP)/80))/(DURATION/2+6))}
    get form(){return forms[this.level]}
    get meters(){return Math.floor(this.pos/36)}
    get island(){return this.form.stage}
    reset(){
      Object.assign(this,{pos:0, time:0, y:0, air:0, queued:0, speed:velocity(0),
        rank:0,stageTime:0,baseXP:0,morph:0,origin:0,completed:false,
        guards:0, charge:0, gems:0, gained:0, grace:0, cleared:0, streak:0,
        obstacles:[],loot:[],recent:[],variations:{},over:false,hit:'',newRecord:false});
      this.beginCourse();
    }
    jump(){
      if(this.over||this.morph)return;
      if(this.air>0) {
        // Only a tap in the last few frames before landing can queue another take-off.
        if(this.air>JUMP-.145) this.queued=.16;
        return;
      }
      this.air=.00001;
      this.report('jump');
    }
    item(type,x,y){
      this.loot.push({type,x,y,offset:this.random()*6.28,got:false});
    }
    beginCourse(){
      this.obstacles=[];this.loot=[];this.courseStart=this.pos;
      this.nextTime=2.2+this.random()*.95;
      this.next=this.courseStart+distanceAt(this.nextTime,this.island);
      this.trails=[];this.lastGaps=[];this.lastBonus='';
      this.spawn()
    }
    gap(at){
      const u=Math.min(1,at/DURATION);
      // Short bursts, single jumps and breathing room, without a fixed order.
      // Reserve enough time for a late jump followed immediately by an early one.
      let choice=0,best=-1;
      for(let i=0;i<8;i++){
        const roll=this.random();
        const gap=roll<.18+.34*u?1.09+this.random()*.33:
          roll<.70+.14*u?1.43+this.random()*.62:2.08+this.random()*(.92-.29*u);
        const difference=Math.min(...this.lastGaps.map(d=>Math.abs(gap-d)));
        if(difference>best){best=difference;choice=gap}
        if(difference>.16)break
      }
      this.lastGaps=[choice,...this.lastGaps.slice(0,1)];
      return choice
    }
    scatter(ob,at,gap){
      const v=velocity(at,this.island),rand=this.random;
      const available=['arc','climb','dive','crown','wave','split','ridge','diamond','peak']
        .filter(name=>!this.trails.includes(name));
      const style=available[Math.floor(rand()*available.length)];
      this.trails=[style,...this.trails.slice(0,3)];
      ob.trail=style;
      // Vary the shape inside the pickup radius of a single normal jump.
      const span=.26+rand()*.07, lift=rand()*22-11,drift=(rand()-.5)*.032;
      const point=(dt,offset=0)=>{
        const time=dt+drift;
        this.item('gem',ob.x+v*time,height(JUMP/2+time)+45+lift+offset)
      };
      function row(a,b,count,offset){
        for(let i=0;i<count;i++){
          const t=i/(count-1);
          point(a+(b-a)*t,offset?offset(t):0)
        }
      }
      const extra=v>505?1:0;
      switch(style){
        case 'arc':row(-span,span,4+Math.floor(rand()*2)+extra);break;
        case 'climb':row(-span,.015+rand()*.07,3+extra,t=>32*t-16);break;
        case 'dive':row(-.015-rand()*.07,span,3+extra,t=>16-32*t);break;
        case 'crown':row(-.18,.18,3+extra,t=>height(.42)-height(.24+.36*t)-12);break;
        case 'wave':row(-span,span,5+extra,t=>32*Math.sin(3*Math.PI*t));break;
        case 'split':row(-span,-.125,2);row(.125,span,2);break;
        case 'ridge':row(-.23,.23,4+extra,t=>Math.abs(t-.5)*68-26);break;
        case 'diamond':{
          const radius=.13+rand()*.055;
          point(-radius);point(0,-38);point(0,38);point(radius);break
        }
        case 'peak':point(-span,20);point(0,36);point(span,20);break
      }
      // Bonus trails on the ground fit entirely between landing and takeoff.
      const bonus=rand();
      const middle=at+.5*gap+(rand()-.5)*Math.max(0,gap-1.13);
      if(gap>1.55&&bonus<.32&&this.lastBonus!=='trail'){
        const count=2+Math.floor(rand()*3);
        const step=Math.min(.135,(gap-1.08)/(count-1));
        const slope=(rand()-.5)*32;
        for(let i=0;i<count;i++){
          const time=at+gap*.5+(i-(count-1)*.5)*step;
          this.item('gem',this.courseStart+distanceAt(time,this.island),51+slope*(i/(count-1)-.5))
        }
        this.lastBonus='trail'
      }else if(bonus>.48){
        const kind=bonus>.82&&this.lastBonus!=='egg'?'egg':'fruit';
        this.item(kind,this.courseStart+distanceAt(middle,this.island),43+rand()*22);
        this.lastBonus=kind
      }else this.lastBonus=''
    }
    spawn(){
      while(this.next < this.pos+3200) {
        // Keep the finish clear, including the last landing before the scene change.
        if(!this.completed&&this.nextTime>DURATION-1.1)break;
        if(this.completed&&this.nextTime<DURATION+1.1){
          this.nextTime=DURATION+1.1+this.random();
          this.next=this.courseStart+distanceAt(this.nextTime,this.island)
        }
        const x=this.next;
        const available=this.form.dangers.filter(key=>!this.recent.includes(key));
        const type=available[Math.floor(this.random()*available.length)];
        this.recent.push(type);
        if(this.recent.length>3)this.recent.shift();
        // A step coprime to 32 visits every distinct silhouette / palette once.
        const variant=this.variations[type]??Math.floor(this.random()*32);
        this.variations[type]=(variant+13)%32;
        const sx=.86+.085*(variant%4),sy=.86+.08*((variant>>2)%4);
        const [bw,bh]=sizes[type], w=bw*sx,h=bh*sy;
        const ob={x,type,w,h,sx,sy,variant,arrival:this.nextTime,passed:false,broken:false,seed:this.random()*6};
        this.obstacles.push(ob);
        const gap=this.gap(this.nextTime);
        this.scatter(ob,this.nextTime,gap);
        this.nextTime+=gap;
        this.next=this.courseStart+distanceAt(this.nextTime,this.island)
      }
    }
    take(item){
      item.got=true;
      const xp=reward[item.type];
      this.gained+=xp;
      this.report('take',item,xp);
      if(item.type==='gem'){
        this.gems++;
        if(this.guards<this.form.armor) this.charge++;
      }
      if(this.charge>=this.form.cost && this.guards<this.form.armor){
        this.charge=0; this.guards++; this.report('guard');
      }
    }
    collide(ob){
      if(this.guards>0 || this.grace>0){
        if(!this.grace)this.guards--;
        this.grace=.65; ob.broken=true; ob.passed=true;
        this.streak=0; this.report('block',ob);return;
      }
      this.over=true; this.hit=ob.type;
      this.save.last={m:this.meters,level:this.level};
      this.newRecord=this.meters>this.save.best.m ||
        (this.meters===this.save.best.m && this.level>this.save.best.level);
      if(this.newRecord)this.save.best={...this.save.last};
      this.report('end',ob);
    }
    changeForm(){
      this.rank++;
      if(!this.form.elite){
        this.stageTime=0;this.baseXP=this.gained;
        this.speed=velocity(0,this.island);
        this.air=this.y=this.queued=0;
        this.beginCourse();
      }
      this.report('evolve',this.rank);
    }
    step(dt) {
      if(this.over)return;
      if(this.morph>0){
        const before=this.morph;
        this.morph=Math.max(0,before-dt);
        if(this.morph<1e-8)this.morph=0;
        if(before>TRANSFORM*.32&&this.morph<=TRANSFORM*.32)this.changeForm();
        if(!this.morph)this.report('resume',this.rank);
        return;
      }
      this.time+=dt;
      this.stageTime+=dt;
      this.speed=velocity(this.stageTime,this.island);
      this.pos+=this.speed*dt;
      this.grace=Math.max(0,this.grace-dt);
      this.queued=Math.max(0,this.queued-dt);
      if(this.air>0){
        this.air+=dt;
        if(this.air>=JUMP){
          this.air=0; this.report('land');
          if(this.queued>0){
            this.queued=0;
            if(this.form.elite||this.growth<1||this.obstacles.some(o=>!o.passed&&o.x-this.pos<this.speed*.8))this.jump()
          }
        }
        this.y=height(this.air);
      }
      this.spawn();
      for(const item of this.loot){
        if(item.got) continue;
        const dx=item.x-this.pos, dy=item.y-(this.y+45);
        if(dx*dx+dy*dy<(this.form.magnet+(item.type==='gem'?0:13))**2)this.take(item);
      }
      for(const ob of this.obstacles){
        if(ob.passed)continue;
        const dx=ob.x-this.pos;
        const bridge=ob.type==='bridge';
        // Small tolerance at the lip of a crumbling bridge and the edges of a crest.
        const edge=bridge?ob.w-11:ob.w+21;
        if(Math.abs(dx)<edge && this.y<=(bridge?0:ob.h-5)){
          this.collide(ob);
          if(this.over)break;
        }else if(dx < -edge){
          ob.passed=true; this.cleared++;
          this.streak++; this.report('passed',ob);
        }
      }
      if(this.obstacles[0]?.x < this.pos-1200) this.obstacles.shift();
      let keep=0;
      for(const item of this.loot)if(!item.got&&item.x>=this.pos-170)this.loot[keep++]=item;
      this.loot.length=keep;
      if(this.over||this.completed)return;
      const finish=this.stageTime>=DURATION-1e-8;
      if(finish&&this.island===islands.length-1){
        this.completed=true;
        this.report('complete');
      }else if(finish||(!this.form.elite&&!this.air&&this.growth>=1&&
        !this.obstacles.some(o=>!o.passed&&o.x-this.pos<this.speed*.8))){
        this.origin=this.rank;
        this.morph=TRANSFORM;
        this.report('transform');
      }
    }
  }
  return {forms,DURATION,TRANSFORM,power,islands,profile,Runner,JUMP,height,velocity,reward,sizes};
})();
if(typeof module!=='undefined') module.exports=Nyd;
