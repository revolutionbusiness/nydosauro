/* Nydosauro · simulation in world units, independent of screen size. */
const Nyd = (() => {
  const DURATION=120, MIDPOINT=DURATION/2, TRANSFORM=6;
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
  // One signature encounter per world. A zero height marks a gap in the floor.
  const encounters=[
    ['jaws','Fauci della laguna','Salta quando le fauci emergono dall’acqua.',43,75],
    ['fireball','Bombe di lava','Aspetta il lancio e salta la palla di fuoco.',23,46],
    ['moonfall','Pioggia lunare','Salta la roccia appena tocca il suolo.',37,69],
    ['warfan','Ventagli taglienti','Scavalca le lame mentre il ventaglio si apre.',49,76],
    ['quicksand','Sabbie mobili','Salta le lastre che affondano nella sabbia.',72,0],
    ['wave','Onda anomala','Salta verso la cresta dell’onda.',43,84],
    ['vine','Rovi del tempio','Guarda le radici e salta prima che sboccino le spine.',47,86],
    ['floe','Ghiaccio sottile','Salta la lastra appena si incrina.',77,0],
    ['boulder','Frana nel canyon','Supera il masso mentre rimbalza.',36,72],
    ['portcullis','Cancello a spuntoni','Salta il cancello quando spunta dal terreno.',42,90],
    ['puff','Funghi esplosivi','Salta il fungo appena si gonfia.',44,77],
    ['trapdoor','Botola a orologeria','Scavalca le due ante prima che si aprano.',75,0],
    ['broadside','Bordata pirata','Salta la cannonata dopo il rimbalzo.',24,48],
    ['toffee','Caramello filante','Salta la passerella quando inizia a sciogliersi.',72,0],
    ['flame','Soffio del drago','Salta le fiamme che si allargano sul sentiero.',56,77],
    ['shards','Eruzione di quarzo','Salta mentre le punte di cristallo si sollevano.',52,89],
    ['beam','Barriera laser','Scavalca i due emettitori con un solo salto.',59,67],
    ['satellites','Orbita doppia','Supera entrambi i satelliti con lo stesso salto.',53,85],
    ['strike','Tempesta elettrica','Salta il punto in cui cade il fulmine.',45,81],
    ['rift','Frattura cosmica','Salta quando il portale risucchia la strada.',82,0]
  ].map(([type,title,tip,w,h])=>({type,title,tip,w,h}));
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
    return {name,place,bg,skin,shade,trim,crest,grass,stage:i,dangers,encounter:encounters[i]};
  });
  const forms=islands.flatMap((f,i)=>[false,true].map(elite=>{
    const level=2*i+Number(elite);
    return {...f,elite,level,trait:traits[level]};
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
  // Signed seconds to contact drive both artwork and collision during each attack.
  function pose(ob,dx,left){
    const strong=ob.arrival>MIDPOINT;
    const variant=ob.variant||0;
    const lead=(strong?.56:.66)+.014*(variant%5-2);
    const u=Math.max(0,Math.min(1,(lead-left)/(lead-.27)));
    const open=u*u*(3-2*u);
    let x=dx,y=0,w=ob.w,h=ob.h;
    const flight=(strong?.64:.74)+.014*(variant%5-2);
    switch(ob.type){
      case 'fireball':
      case 'broadside': {
        const k=Math.max(0,Math.min(1,left/flight));
        x=392*Math.min(1,left/flight);
        y=ob.type==='fireball'?9+120*k*k+27*Math.sin(k*Math.PI):
          4+60*k*k+Math.abs(Math.sin(k*Math.PI*(strong?3:2)))*(strong?52:39);
        break
      }
      case 'moonfall':y=(1-open)*285;break;
      case 'wave':x+=left*(strong?194:100);h*=.55+.45*open;break;
      case 'boulder':
        x+=left*(strong?173:91);
        y=Math.abs(Math.sin(left*(strong?12:9)))*(strong?42:25);break;
      case 'satellites':
        w=21+34*Math.abs(Math.cos(left*(strong?11:7)+ob.seed));
        h=62+31*Math.abs(Math.sin(left*(strong?11:7)+ob.seed));break;
      case 'flame':case 'beam':w*=.5+.5*open;break;
      default:if(h)h*=.21+.79*open
    }
    // Keep the projectile and the marker fixed to the flight path.
    const scale=!h||ob.type==='fireball'||ob.type==='broadside'?1:.93+.02*((variant>>2)%8);
    return {x,y,w,h,open,strong,flight,scale}
  }
  // Fast initial ramp, then a sustained acceleration through the finish.
  const difficulty=stage=>1+stage*.008;
  const velocity = (seconds,stage=0) => {
    const t=Math.min(seconds,DURATION),u=t/DURATION;
    return difficulty(stage)*(375+205*(1-Math.exp(-t/14))+120*u+106*u*u)
  };
  // Integral of velocity. Schedule the gaps in seconds, even during acceleration.
  function distanceAt(seconds,stage){
    const t=Math.min(seconds,DURATION),u=t/DURATION;
    return difficulty(stage)*((580+60*u+106*u*u/3)*t+2870*Math.expm1(-t/14))
      +Math.max(0,seconds-DURATION)*velocity(DURATION,stage)
  }
  // Random bursts and recovery gaps are fitted to each half independently.
  // Interpolation toward one bound preserves both the order and the safe limits.
  function schedule(stage,rand){
    const times=[],min=1.09,max=1.88;
    function segment(start,end,count,half){
      const n=count-1,gaps=[];
      let sum=0,rush=0,rest=false;
      for(let j=0;j<n;j++){
        const pressure=.55*stage/19+.45*(half+j/n)/2;
        if(!rest&&!rush&&rand()<.22+.33*pressure){
          rush=1+Math.floor(rand()*(2+pressure))
        }
        let gap;
        if(rest){
          gap=1.62+rand()*.26-.18*pressure;rest=false
        }else if(rush){
          gap=min+rand()*(.24-.08*pressure);
          rush--;rest=rush===0
        }else{
          gap=1.34+rand()*.46-.23*pressure
        }
        sum+=gap;gaps.push(gap)
      }
      const delta=end-start-sum,bound=delta>0?max:min;
      const mix=delta===0?0:delta/(n*bound-sum);
      times.push(start);
      for(const gap of gaps){
        start+=gap+(bound-gap)*mix;
        times.push(start)
      }
    }
    // Always land before the transformation. Leave a second to react on resume.
    segment(1.77+rand()*.21,MIDPOINT-.76-rand()*.06,37+Math.ceil(stage/2),0);
    segment(MIDPOINT+1+rand()*.05,DURATION-.85-rand()*.24,41+Math.floor(stage/2),1);
    return times
  }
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
    get growth(){
      const start=this.form.elite?MIDPOINT:0;
      return Math.max(0,Math.min(1,(this.stageTime-start)/MIDPOINT))
    }
    get xp(){return Math.floor(this.growth*MIDPOINT+1e-8)}
    get gained(){return Math.floor(this.time+1e-8)}
    get form(){return forms[this.level]}
    get meters(){return Math.floor(this.pos/36)}
    get island(){return this.form.stage}
    reset(){
      Object.assign(this,{pos:0, time:0, y:0, air:0, queued:0, speed:velocity(0),
        rank:0,stageTime:0,morph:0,origin:0,completed:false,cleared:0,
        recent:[],variations:{},over:false,hit:'',newRecord:false});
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
    beginCourse(){
      this.obstacles=[];this.courseStart=this.pos;
      this.arrivals=schedule(this.island,this.random);
      this.cursor=0;
      this.specialAt=2+Math.floor(this.random()*3);
      this.nextTime=this.arrivals[0];
      this.next=this.courseStart+distanceAt(this.nextTime,this.island);
      this.spawn()
    }
    spawn(){
      while(this.next<this.pos+3200){
        const x=this.next;
        const special=this.cursor===this.specialAt;
        const available=this.form.dangers.filter(key=>!this.recent.includes(key));
        const type=special?this.form.encounter.type:available[Math.floor(this.random()*available.length)];
        if(special){
          const late=this.nextTime>MIDPOINT;
          this.specialAt+=3+Math.floor(this.random()*(late?3:4))+(late?0:1)
        }
        this.recent.push(type);
        if(this.recent.length>3)this.recent.shift();
        // A step coprime to 32 visits every distinct silhouette / palette once.
        const variant=this.variations[type]??Math.floor(this.random()*32);
        this.variations[type]=(variant+13)%32;
        const sx=.86+.085*(variant%4),sy=.86+.08*((variant>>2)%4);
        const {encounter}=this.form;
        const w=special?encounter.w:sizes[type][0]*sx;
        const h=special?encounter.h:sizes[type][1]*sy;
        this.obstacles.push({x,type,w,h,sx,sy,special,variant,arrival:this.nextTime,passed:false,seed:this.random()*6});
        this.cursor++;
        if(this.cursor<this.arrivals.length)this.nextTime=this.arrivals[this.cursor];
        else if(this.island===islands.length-1)this.nextTime+=1.09+this.random()*.32;
        else this.nextTime=Infinity;
        this.next=this.courseStart+distanceAt(this.nextTime,this.island)
      }
    }
    collide(ob){
      this.over=true; this.hit=ob.type;
      this.save.last={m:this.meters,level:this.level};
      this.newRecord=this.meters>this.save.best.m ||
        (this.meters===this.save.best.m && this.level>this.save.best.level);
      if(this.newRecord)this.save.best={...this.save.last};
      this.report('end',ob);
    }
    changeForm(){
      this.rank++;
      this.air=this.y=this.queued=0;
      if(!this.form.elite){
        this.stageTime=0;
        this.speed=velocity(0,this.island);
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
      this.pos=this.courseStart+distanceAt(this.stageTime,this.island);
      this.queued=Math.max(0,this.queued-dt);
      if(this.air>0){
        this.air+=dt;
        if(this.air>=JUMP){
          this.air=0; this.report('land');
          if(this.queued>0){
            this.queued=0;
            this.jump()
          }
        }
        this.y=height(this.air);
      }
      this.spawn();
      for(const ob of this.obstacles){
        if(ob.passed)continue;
        let dx=ob.x-this.pos,w=ob.w,h=ob.h;
        if(ob.special){
          const active=pose(ob,dx,ob.arrival-this.stageTime);
          dx=active.x;w=active.w*active.scale;h=(active.h+active.y)*active.scale
        }
        const edge=h?w+21:w-11;
        if(Math.abs(dx)<edge && this.y<=(h?h-5:0)){
          this.collide(ob);
          if(this.over)break;
        }else if(dx < -edge){
          ob.passed=true; this.cleared++;
          this.report('passed',ob);
        }
      }
      if(this.obstacles[0]?.x < this.pos-1200) this.obstacles.shift();
      if(this.over||this.completed)return;
      const finish=this.stageTime>=DURATION-1e-8;
      if(finish&&this.island===islands.length-1){
        this.completed=true;
        this.report('complete');
      }else if(finish||(!this.form.elite&&this.stageTime>=MIDPOINT-1e-8)){
        this.stageTime=finish?DURATION:MIDPOINT;
        this.origin=this.rank;
        this.morph=TRANSFORM;
        this.report('transform');
      }
    }
  }
  return {forms,DURATION,MIDPOINT,TRANSFORM,islands,profile,Runner,JUMP,height,velocity,sizes,pose};
})();
if(typeof module!=='undefined') module.exports=Nyd;
