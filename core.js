/* Nydosauro · simulation in world units, independent of screen size. */
const Nyd = (() => {
  const DURATION=180, TRANSFORM=3.2;
  // Biomes, palettes and hazards.
  const table = [
    ['Cucciolo', 'Laguna smeraldo', 'lagoon', 'abef42 00a475 fff18c ff6b23 90e732', 'pcbtpc'],
    ['Crestafiamma','Vulcano corallo','volcano','ffbe35 f14924 fff990 ff392a ff9741','mtbpm'],
    ['Lunardente','Isole della luna','moon','da8fff 7044ce 9bffff ff79cf 43dada','sbcsp'],
    ['Ronin','Valle dei ciliegi','sakura','ffbcc5 f14982 fff1be f23b70 f699b7','tpbcs'],
    ['Faraone','Oasi del Sole','desert','4be8d9 0458ad fff08a ffad25 e6bb44','tmbct'],
    ['Tritone','Atlantide','atlantis','58ffcc 107bd5 fff589 f88361 2cdccd','cspbc'],
    ['Quetzal','Tempio di giada','jungle','ace742 008953 ffe587 f92f54 8ed738','tpsbt'],
    ['Frost','Ghiacciai boreali','ice','d5ffff 3688e2 fdfefe 6befff 97f9ff','smbsc'],
    ['Sceriffo','Canyon dei giganti','canyon','ffdf77 d55e26 fff0a7 ed4331 f9a347','bmtcm'],
    ['Cavaliere','Castello nel cielo','castle','86dbff 335ac5 ffe590 f6483c 93e557','tbsmt'],
    ['Spiritello','Bosco incantato','forest','e596ff 8234be c9ff9d ff566e b965f9','ppcbt'],
    ['Ingranaggio','Città del tempo','clockwork','ffc351 935134 9dffff e04624 d0a048','mtbsm'],
    ['Corsaro','Baia dei pirati','pirates','7edbd1 174987 fff0a6 eb284d 4fcfa3','cbmct'],
    ['Caramello','Dolcilandia','candy','ffa4df be3974 fff2ac 68fcdf f78bd8','pmspb'],
    ['Drago di lava','Forgia dei draghi','dragon','ff6632 762150 ffcf45 ffdd24 ff792a','mpbtm'],
    ['Diamante','Grotta di cristallo','gem','99fcff 6952ed ffe6ff ee9aff 76ceff','smstb'],
    ['Cyber','Metropoli neon','neon','4fdafa 2e297e f6ff92 ff39ae 34ffe5','tmcst'],
    ['Astronauta','Oltre le stelle','orbit','f6f7ff 736bcf 6fffee ff733d b992ff','smbsm'],
    ['Fulmine','Trono dei fulmini','storm','8fafff 3327ab ffff98 ffd243 cbb1fc','tsmbt'],
    ['Celestiale','Portale infinito','eternity','fff991 ff9d16 ffed98 92fdff ffd962','ptsbmc']
  ];
  const hazards={p:'plant',c:'crab',b:'bridge',s:'crystal',m:'magma',t:'totem'};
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
  const islands=table.map(([name,place,bg,colors,sequence],i)=>{
    const [skin,shade,trim,crest,grass]=colors.split(' ').map(c=>'#'+c);
    return {name,place,bg,skin,shade,trim,crest,grass,stage:i, dangers:[...sequence].map(c=>hazards[c])};
  });
  const forms=islands.flatMap((f,i)=>[false,true].map(elite=>{
    const level=2*i+Number(elite);
    return {...f,elite,level,trait:traits[level],
      magnet:60+level*1.25, cost:22-Math.floor(level/4), armor:level>=19?2:1};
  }));
  const sizes = {
    plant:[26,69], crab:[38,51], bridge:[74,0], totem:[30,85], magma:[36,70], crystal:[43,72]
  };
  const JUMP=.84, APEX=182;
  const height = t => Math.max(0,APEX*4*t/JUMP*(1-t/JUMP));
  const velocity = (seconds,stage=0) => 385+stage*5+170*Math.min(1,seconds/DURATION);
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
    get growth(){return Math.min(1,(this.stageTime+Math.min(20,(this.gained-this.baseXP)/60))/(DURATION/2+10))}
    get form(){return forms[this.level]}
    get meters(){return Math.floor(this.pos/36)}
    get island(){return this.form.stage}
    reset(){
      Object.assign(this,{pos:0, time:0, y:0, air:0, queued:0, speed:velocity(0),
        rank:0,stageTime:0,baseXP:0,morph:0,origin:0,completed:false,
        guards:0, charge:0, gems:0, gained:0, grace:0, cleared:0, streak:0,
        obstacles:[], loot:[], next:1040, serial:0, last:'', over:false, hit:'', newRecord:false});
      this.spawn();
    }
    jump(){
      if(this.over||this.morph)return;
      if(this.air>0) {
        // Only a tap in the last few frames before landing can queue another take-off.
        if(this.air>JUMP-.105) this.queued=.12;
        return;
      }
      this.air=.00001;
      this.report('jump');
    }
    item(type,x,y){
      this.loot.push({type,x,y,offset:this.random()*6.28,got:false});
    }
    spawn(){
      while(this.next < this.pos+3200) {
        // Keep the finish clear, including the last landing before the scene change.
        if(!this.completed && this.next-this.pos>(this.remaining-1.1)*velocity(DURATION,this.island))break;
        const x=this.next, v=velocity(this.stageTime+(x-this.pos)/this.speed,this.island), n=this.serial++;
        const list=this.form.dangers;
        let type=n<4?list[n]:list[Math.floor(this.random()*list.length)];
        if(type===this.last) type=list[(list.indexOf(type)+1)%list.length];
        this.last=type;
        const [w,h]=sizes[type];
        this.obstacles.push({x,type,w,h,passed:false,broken:false,seed:this.random()*6});
        // Trail goes through the centre of the dino on the ideal trajectory.
        for(let i=-2;i<=2;i++){
          const dt=i*.145;
          this.item('gem',x+v*dt,height(JUMP/2+dt)+41);
        }
        const space=n<3 ? 2.12-n*.09 : 1.87-.54*Math.min(1,this.stageTime/DURATION)+this.random()*.48;
        this.next+=v*space;
        if(n===0 || n%3===0 || n%5===4)
          this.item(n%5===4?'egg':'fruit',(x+this.next)/2,47);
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
        this.obstacles=[];this.loot=[];this.next=this.pos+this.speed*2.6;
        this.last='';this.serial=0;
        this.air=this.y=this.queued=0;
        this.spawn();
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
      if(this.loot.some(it=>it.got||it.x<this.pos-170))this.loot=this.loot.filter(it=>!it.got&&it.x>=this.pos-170);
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
