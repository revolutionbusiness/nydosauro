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
  const velocity = (seconds,stage=0) => {
    const u=Math.min(1,seconds/DURATION);
    return 365+stage*3+342*u+66*u*u
  };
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
        obstacles:[], loot:[], next:1040, serial:0, deck:[], recent:[], variations:{}, over:false, hit:'', newRecord:false});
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
        if(!this.deck.length)this.deck=list.slice();
        let available=this.deck.filter(key=>!this.recent.includes(key));
        if(!available.length)available=this.deck;
        const type=n===0&&this.island===0?'plant':available[Math.floor(this.random()*available.length)];
        this.deck.splice(this.deck.indexOf(type),1);
        this.recent.push(type);
        if(this.recent.length>2)this.recent.shift();
        // A step coprime to 32 visits every distinct silhouette / palette once.
        const variant=this.variations[type]??Math.floor(this.random()*32);
        this.variations[type]=(variant+13)%32;
        const sx=.86+.085*(variant%4),sy=.86+.08*((variant>>2)%4);
        const [bw,bh]=sizes[type], w=bw*sx,h=bh*sy;
        this.obstacles.push({x,type,w,h,sx,sy,variant,passed:false,broken:false,seed:this.random()*6});
        // Trail goes through the centre of the dino on the ideal trajectory.
        for(let i=-2;i<=2;i++){
          const dt=i*.145;
          this.item('gem',x+v*dt,height(JUMP/2+dt)+41);
        }
        const u=Math.min(1,this.stageTime/DURATION);
        const space=n<3 ? 2.12-n*.09 : 1.81-.64*u+this.random()*(.44-.23*u);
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
        this.serial=0;this.deck=[];this.recent=[];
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
