/* Nydosauro · simulation in world units, independent of screen size. */
const Nyd = (() => {
  const DURATION=120, MIDPOINT=DURATION/2, TRANSFORM=6;
  const COAST=.45, COUNTDOWN=3, CLEAR=2;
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
  // Scale both the movement and its integral, keeping seconds and jumps real.
  const BASE_SPEED=375, RATE=1.5, BRAKE=3;
  const difficulty=stage=>RATE*(1+stage*.008);
  function sprint(t,stage){
    const u=t/(DURATION-(stage?BRAKE:0));
    return difficulty(stage)*(BASE_SPEED-213*Math.expm1(-t/12)+110*u+108*u*u)
  }
  const peaks=islands.map((_,i)=>sprint(DURATION-(i?BRAKE:0),i));
  function velocity(seconds,stage=0){
    if(seconds>=DURATION)return peaks[stage];
    if(stage&&seconds<BRAKE){
      const u=seconds/BRAKE,entry=peaks[stage-1];
      return entry+(BASE_SPEED*difficulty(stage)-entry)*u*u*(3-2*u)
    }
    return sprint(seconds-(stage?BRAKE:0),stage)
  }
  // Integrate the same curve for player motion and for obstacle positions.
  function distanceAt(seconds,stage=0){
    let start=0,braking=0;
    if(stage){
      start=BRAKE;
      const t=Math.min(seconds,start),u=t/start,entry=peaks[stage-1];
      braking=t*(entry+(BASE_SPEED*difficulty(stage)-entry)*u*u*(1-u/2));
      if(seconds<=start)return braking
    }
    const t=Math.min(seconds,DURATION)-start,u=t/(DURATION-start);
    return braking+difficulty(stage)*((BASE_SPEED+213+55*u+36*u*u)*t+2556*Math.expm1(-t/12))
      +Math.max(0,seconds-DURATION)*peaks[stage]
  }

  // Each jump has a real time window. Avoid a fixed count or rescaling the
  // whole minute, which would flatten differences between individual gaps.
  const MIN_GAP=1.04, MAX_GAP=2.16;
  function rhythm(stage,rand){
    let short=0,sinceRest=0,sinceRush=0,last=0;
    return seconds=>{
      const pressure=.72*stage/19+.28*Math.min(1,seconds/DURATION);
      const roll=rand();
      let gap;
      if(sinceRest>=5||short>=3||sinceRest>0&&roll<.28-.11*pressure){
        gap=1.81+rand()*(MAX_GAP-1.81)-.08*pressure
      }else if(sinceRush>=3||roll<.53+.16*pressure){
        gap=MIN_GAP+rand()*(.18-.08*pressure)
      }else{
        gap=1.34+.31*rand()-.07*pressure
      }
      // A repeated beat is useful in a short burst, but not for a whole run.
      if(Math.abs(gap-last)<.18&&short===0)gap=last>1.49?1.06+rand()*.16:1.75+rand()*.35;
      short=gap<1.25?short+1:0;
      sinceRush=short?0:sinceRush+1;
      sinceRest=gap>1.71?0:sinceRest+1;
      last=gap;
      return gap
    }
  }
  function schedule(stage,rand){
    const gap=rhythm(stage,rand),times=[];
    function half(first,end){
      let at=first;
      times.push(at);
      // Fit just the last two gaps and keep the whole landing zone empty.
      while(end-at>MAX_GAP){
        let step=gap(at);
        if(end-at-step<MIN_GAP){
          step=end-at-MIN_GAP-rand()*Math.min(.25,end-at-2*MIN_GAP)
        }
        at+=step;times.push(at)
      }
      times.push(end)
    }
    // Leave enough time for the obstacle to enter after the clear stretch,
    // including the longer approach while decelerating in a new landscape.
    half((stage?CLEAR+1.75:1.77)+rand()*.21,MIDPOINT-.88-rand()*.23);
    half(MIDPOINT+CLEAR+1.35+rand()*.25,DURATION-.88-rand()*.23);
    return times
  }
  // Close pairs and triples share one jump. Bound the total span by speed,
  // and test each visible member against the same arc as a single obstacle.
  function cluster(ob,count,speed,rand){
    const [w,h]=sizes[ob.type];
    const pitch=Math.min(84,speed*.146)*(.89+rand()*.11);
    ob.group=[];ob.w=ob.h=0;
    for(let i=0;i<count;i++){
      const offset=(i-(count-1)/2)*pitch;
      const sx=Math.min(.77+rand()*.1,(pitch-10)/(2*w));
      const sy=Math.min(.68+rand()*.2,68/h);
      const part={type:ob.type,offset,sx,sy,w:w*sx,h:h*sy,variant:ob.variant};
      ob.group.push(part);
      ob.w=Math.max(ob.w,Math.abs(offset)+part.w);
      ob.h=Math.max(ob.h,part.h)
    }
  }
  // Pair the interactive stretches with each world's terrain. Flight starts
  // only after level 21, when the dragon has wings of its own.
  const paths=[
    ['water','spring','jet','cloud','portal'],
    ['wind','high','jet','chain','portal'],
    ['moon','portal','wind','cloud','high'],
    ['spring','high','chain','wind','cloud'],
    ['wind','water','jet','high','moon'],
    ['water','portal','jet','wind','spring'],
    ['high','spring','chain','portal','water'],
    ['wind','moon','water','jet','cloud'],
    ['high','wind','chain','moon','jet'],
    ['portal','high','cloud','moon','spring'],
    ['spring','flight','cloud','chain','portal'],
    ['high','portal','chain','moon','flight'],
    ['water','flight','high','jet','wind'],
    ['spring','moon','chain','cloud','flight'],
    ['flight','wind','jet','high','portal'],
    ['portal','moon','jet','chain','cloud'],
    ['high','flight','chain','jet','cloud'],
    ['moon','portal','flight','wind','cloud'],
    ['wind','flight','cloud','jet','moon'],
    ['portal','flight','moon','jet','chain']
  ];
  const routeNames={water:'Salti sull’acqua',spring:'Fungo elastico',wind:'Corrente ascensionale',
    high:'Via alta',moon:'Gravità lunare',flight:'Volo libero',portal:'Portale segreto',
    jet:'Geyser',cloud:'Nuvola mobile',chain:'Doppio rimbalzo'};
  const span={water:3,spring:2,wind:2,high:3,moon:3,flight:3,portal:4,jet:2,cloud:3,chain:3};
  function routeAt(stage,arrivals,kind,first){
    const times=arrivals.slice(first,first+span[kind]);
    const at=times[0],last=times.at(-1),end=last+.47;
    const deck=kind==='cloud'?147:156;
    return {kind,first,times,at,last,end,taken:false,entry:at-.78,
      pad:at+.32,deck,from:distanceAt(at-.78,stage),
      to:distanceAt(end,stage),x:distanceAt(at,stage),
      padX:distanceAt(at+.32,stage),lip:distanceAt(at+.04,stage),
      secondX:distanceAt(times[1]+.32,stage),bounces:0,
      edge:distanceAt(last+.13,stage)}
  }
  // One-way decks are solid only on the way down. The painter and the runner
  // use the very same moving surface, including before the first landing.
  function platform(z,t){
    return z.deck+(z.kind==='cloud'?13*Math.sin((t-z.at)*2.65):0)
  }
  function planRoutes(stage,arrivals,rand){
    if(!arrivals.length)return [];
    const routes=[];
    // Five stretches per half, timed to the existing obstacles. Keep space
    // for the cue, a clean landing, and the pause at each minute mark.
    for(const start of [0,60]){
      const options=paths[stage].slice();
      for(const target of [4.1,15,26,37,48]){
        const i=Math.floor(rand()*options.length);
        const index=options[i]===routes.at(-1)?.kind?(i+1)%options.length:i;
        const kind=options.splice(index,1)[0];
        const from=start+target+rand()*.95;
        const first=arrivals.findIndex(t=>t>=from);
        routes.push(routeAt(stage,arrivals,kind,first))
      }
    }
    return routes
  }
  const ramp=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
  function jumpRise(kind,air,duration=JUMP,apex=APEX){
    const u=Math.min(1,air/duration);
    let y=apex*4*u*(1-u);
    if(kind==='flight'||kind==='wind'){
      const lift=ramp(air/.45),glide=ramp((duration-air)/.46);
      y=apex*lift*glide;
      if(kind==='flight')y+=lift*glide*12*Math.sin(air*6)
    }
    if(kind==='jet'){
      // A fast vertical launch, then two crests on the jet.
      y=(apex-82*Math.sin(Math.PI*u)**4)*ramp(air/.35)*ramp((duration-air)/.42)
    }
    return Math.max(0,y)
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
    // At the flag the new form is unlocked while the old world is still visible.
    get island(){return this.courseStage}
    get morph(){return this.sequence?.phase==='evolving'?this.sequence.left:0}
    get countdown(){return this.sequence?.phase==='countdown'?this.sequence.left:0}
    get clearRoad(){return !!this.sequence||this.waiting||this.stageTime<this.clearUntil-1e-8}
    reset(){
      Object.assign(this,{pos:0, time:0, y:0, air:0, queued:0, speed:velocity(0),
        rank:0,stageTime:0,sequence:null,go:0,completed:false,waiting:false,cleared:0,
        recent:[],variations:{},over:false,hit:'',newRecord:false});
      this.beginCourse();
    }
    get secret(){
      const z=this.route;
      return z?.kind==='portal'&&z.taken&&this.stageTime<z.end
    }
    deckHeight(t=this.stageTime){
      const z=this.route;
      if((z?.kind!=='high'&&z?.kind!=='cloud')||!z.taken||t>=z.end)return 0;
      return platform(z,t)*ramp((z.end-t)/.28)
    }
    useRoute(zone){
      if(zone.taken)return;
      zone.taken=true;
      this.report('bonus',zone.kind)
    }
    launch(kind,duration,apex){
      this.jumpKind=kind;this.duration=duration;this.apex=apex;
      this.takeoff=this.elevation(this.pos);
      this.landing=this.elevation(this.courseStart+distanceAt(this.stageTime+duration,this.island));
      this.air=.00001;
      this.queued=0
    }
    jump(){
      if(this.over||this.waiting||this.sequence)return;
      if(this.air>0){
        if(this.air>this.duration-.145)this.queued=.16;
        return
      }
      const z=this.route,t=this.stageTime;
      let kind='',duration=JUMP,apex=APEX;
      if(z&&t>=z.entry&&t<z.last){
        const index=z.times.findIndex(at=>at>t);
        const first=index===0&&t<z.at-.09;
        if(first&&z.kind==='jet'){
          kind='jet';duration=z.last+.37-t;apex=256;
          this.useRoute(z)
        }else if(first&&(z.kind==='wind'||z.kind==='flight')){
          kind=z.kind;duration=z.last+.37-t;apex=kind==='wind'?236:215;
          this.useRoute(z)
        }else if(!z.taken&&(z.kind==='high'||z.kind==='cloud')){
          kind='high';apex=203
        }else if(z.kind==='moon'||z.kind==='water'){
          kind=z.kind;
          const untilNext=(this.stream.arrivals[z.first+index+1]??z.last+1.6)-z.times[index];
          if(kind==='moon'){
            duration=Math.min(1.34,untilNext-.09);apex=214
          }else{
            duration=.78;apex=165
          }
          this.useRoute(z)
        }
      }
      this.launch(kind,duration,apex);
      this.report('jump')
    }
    beginCourse(){
      this.courseStage=this.form.stage;
      this.scrollOffset=0;
      this.hills=[];this.takeoff=this.landing=0;
      this.clearUntil=this.courseStage?CLEAR:0;
      this.obstacles=[];this.courseStart=this.pos;
      this.speed=velocity(0,this.island);
      this.plan(this.island,this.pos,this.time);
      this.spawn()
    }
    plan(stage,start,epoch,endless=false){
      this.nextHill=3;
      const arrivals=endless?[]:schedule(stage,this.random);
      const endlessAt=endless?DURATION+CLEAR+1.35+this.random()*.21:null;
      this.routes=planRoutes(stage,arrivals,this.random);
      this.route=null;this.routeIndex=0;
      this.jumpKind='';this.duration=JUMP;this.apex=APEX;
      this.stream={stage,start,epoch,arrivals,endlessAt,cursor:0,specialAt:2+Math.floor(this.random()*3),
        groupIn:2+Math.floor(this.random()*2),pairs:0,gap:rhythm(stage,this.random)};
      this.next=start+distanceAt(arrivals[0]??endlessAt,stage)
    }
    // Each hill is smaller than the shortest gap on either side. Use existing
    // obstacle variations to choose it without changing the course's rhythm.
    placeHill(ob,index){
      const t=ob.arrival;
      if(ob.zone){
        if(ob.zone.kind==='flight'&&t===ob.zone.at){
          const speed=velocity(t,this.island);
          this.hills.push({x:ob.x-.39*speed,radius:.4*speed,lift:62})
        }
        return
      }
      if(this.routes.some(z=>z.at>t&&z.at-t<1.78))return;
      if(ob.special||!ob.h||t<5||Math.abs(t-MIDPOINT)<4||Math.abs(t-DURATION)<4||
          index<this.nextHill)return;
      const speed=velocity(t,this.island);
      const radius=speed*(.75+(ob.variant%5)*.021);
      const high=ob.variant%4!==0;
      const lift=(high?1:-.61)*(42+this.island*.65+(ob.variant%3)*5);
      this.hills.push({x:ob.x,radius,lift});
      this.nextHill=index+3+ob.variant%4
    }
    elevation(x){
      for(const h of this.hills){
        if(x<h.x-h.radius)break;
        if(x<h.x+h.radius){
          const u=Math.abs(x-h.x)/h.radius;
          return h.lift*(1-u*u*(3-2*u))
        }
      }
      return 0
    }
    // Interpolate the take-off and landing heights for the jump's baseline.
    // The apex, airtime and one-tap input stay consistent on both slopes.
    altitude(air,x){
      if(!air)return 0;
      const u=Math.min(1,air/this.duration);
      const kind=this.jumpKind;
      const y=jumpRise(kind,air,this.duration,this.apex);

      return Math.max(0,y+this.takeoff+(this.landing-this.takeoff)*u-this.elevation(x))
    }
    spawn(){
      if(this.hills.length&&this.hills[0].x<this.pos-3000)this.hills.shift();
      while(this.next<this.pos+5000){
        const stream=this.stream,{stage,epoch,start,cursor,arrivals}=stream;
        const arrival=arrivals[cursor]??stream.endlessAt,f=islands[stage];
        const zone=(stream.zones||this.routes).find(z=>cursor>=z.first&&cursor<z.first+z.times.length);
        const choice=!!zone&&(zone.kind==='high'||zone.kind==='cloud'||zone.first===cursor&&zone.kind==='portal');
        // Keep special attacks and collapsing bridges outside the bonus stretches.
        if(zone&&cursor===stream.specialAt)stream.specialAt=zone.first+zone.times.length;
        const special=cursor===stream.specialAt;
        const available=f.dangers.filter(key=>!this.recent.includes(key)&&(!zone||key!=='bridge'));
        const type=special?f.encounter.type:available[Math.floor(this.random()*available.length)];
        if(special){
          const late=arrival>MIDPOINT;
          stream.specialAt+=3+Math.floor(this.random()*(late?3:4))+(late?0:1)
        }
        this.recent.push(type);
        if(this.recent.length>3)this.recent.shift();
        const variant=this.variations[type]??Math.floor(this.random()*32);
        this.variations[type]=(variant+13)%32;
        const sx=.86+.085*(variant%4),sy=.86+.08*((variant>>2)%4);
        const w=special?f.encounter.w:sizes[type][0]*sx;
        const h=special?f.encounter.h:sizes[type][1]*sy;
        const ob={x:this.next,type,w,h,sx,sy,special,variant,stage,zone,choice,arrival,at:epoch+arrival,
          passed:false,seed:this.random()*6};
        if(!special&&!choice&&zone?.kind!=='portal'&&h&&cursor>=stream.groupIn){
          const triple=arrival>=10&&(stream.pairs>=3||this.random()<.28+stage*.012);
          cluster(ob,triple?3:2,velocity(arrival,stage),this.random);
          stream.pairs=triple?0:stream.pairs+1;
          stream.groupIn=cursor+2+Math.floor(this.random()*(4.5-2*stage/19))
        }
        this.prepareObstacle?.(ob,cursor);
        this.placeHill(ob,cursor);
        this.obstacles.push(ob);
        stream.cursor++;
        if(stream.endlessAt!==null)stream.endlessAt+=stream.gap(arrival);
        const nextAt=arrivals[stream.cursor]??stream.endlessAt;
        this.next=nextAt===null?Infinity:start+distanceAt(nextAt,stage)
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
    // The race clock stays on the exact threshold until the entire scene ends.
    // The scenery can coast to a stop without awarding distance or XP.
    beginInterlude(finish){
      this.queued=0;
      this.obstacles=this.obstacles.filter(ob=>!ob.passed);
      this.sequence={
        finish,from:this.rank,to:Math.min(this.rank+1,forms.length-1),
        phase:this.air?'landing':'braking',left:COAST,speed:this.speed,
        offset:this.scrollOffset
      };
      this.report('rest')
    }
    advanceInterlude(dt){
      const seq=this.sequence;
      if(seq.phase==='landing'){
        this.moveJump(dt);
        this.scrollOffset+=seq.speed*dt;
        if(!this.air){
          seq.phase='braking';
          seq.offset=this.scrollOffset
        }
        return
      }
      const previous=seq.left;
      seq.left=previous-dt<1e-8?0:previous-dt;
      if(seq.phase==='braking'){
        const u=1-seq.left/COAST;
        this.speed=seq.speed*(1-u*u*(3-2*u));
        this.scrollOffset=seq.offset+seq.speed*COAST*(u-u*u*u*(1-u/2));
        if(!seq.left){
          seq.phase='evolving';seq.left=TRANSFORM;
          this.report('transform')
        }
        return
      }
      if(seq.phase==='evolving'){
        if(seq.left)return;
        if(seq.to!==seq.from){
          this.rank=seq.to;
          this.report('evolve',this.rank)
        }
        if(seq.finish){
          this.sequence=null;
          this.finishStage()
        }else{
          seq.phase='countdown';seq.left=COUNTDOWN;
          this.report('count',COUNTDOWN)
        }
        return
      }
      const beat=Math.ceil(seq.left-1e-8);
      if(!beat){
        this.sequence=null;
        this.go=.65;
        this.clearUntil=MIDPOINT+CLEAR;
        this.speed=velocity(this.stageTime,this.island);
        this.report('resume',this.rank)
      }else if(beat!==Math.ceil(previous-1e-8))this.report('count',beat)
    }
    finishStage(){
      this.waiting=true;
      this.completed=this.island===islands.length-1;
      this.air=this.y=this.queued=this.speed=0;
      if(this.meters>this.save.best.m||
        (this.meters===this.save.best.m&&this.level>this.save.best.level)){
        this.save.best={m:this.meters,level:this.level}
      }
      this.report('finish')
    }
    startNext(){
      if(!this.waiting||this.over)return false;
      this.waiting=false;
      if(this.completed){
        this.obstacles=[];
        this.speed=velocity(DURATION,this.island);
        this.clearUntil=DURATION+CLEAR;
        this.plan(this.island,this.courseStart,this.time-DURATION,true);
        this.spawn();
        this.report('complete')
      }else{
        this.stageTime=0;
        this.beginCourse()
      }
      return true
    }
    moveJump(dt){
      this.queued=Math.max(0,this.queued-dt);
      if(!this.air)return;
      const prev=this.y;
      this.air+=dt;
      const z=this.route,t=this.stageTime;
      this.y=this.altitude(this.air,this.pos);
      if(z&&!z.taken&&t>=z.at&&t<z.at+dt+.00001){
        if(z.kind==='portal'&&this.y>=112)this.useRoute(z);
      }
      const gap=this.pos-this.courseStart;
      const onDeck=z&&!z.taken&&(z.kind==='high'||z.kind==='cloud')&&
        gap>=z.lip-18&&gap<=z.edge&&this.air>=this.duration*.5&&
        prev>=platform(z,t-dt)-.01&&this.y<=platform(z,t);
      if(onDeck)this.useRoute(z);
      const spring=z?.kind==='spring'||z?.kind==='chain';
      const bounce=!this.sequence&&spring&&z.bounces<(z.kind==='chain'?2:1)
        &&Math.abs(t-z.times[z.bounces]-.32)<.17
        &&this.air>this.duration/2&&this.y<=67;
      if(this.air<this.duration&&!onDeck&&!bounce)return;
      const kind=this.jumpKind;
      const contact=this.y;
      this.air=this.y=0;this.jumpKind='';
      this.report('land');
      if(bounce){
        const first=z.kind==='chain'&&!z.bounces;
        this.launch(first?'chain':'spring',(first?z.times[1]+.32:z.last+.36)-t,first?192:225);
        if(z.bounces++)this.report('rebound');
        this.takeoff=this.y=contact;
        z.bounceAt=t;
        this.useRoute(z)
      }else if(this.queued>0){
        this.queued=0;
        this.jump()
      }else if(kind==='water'&&!this.sequence){
        this.launch('skip',.145,24);
        this.report('splash')
      }
    }
    step(dt) {
      if(this.over||this.waiting)return;
      if(this.sequence){this.advanceInterlude(dt);return}
      const mark=this.form.elite?DURATION:MIDPOINT;
      const reached=!this.completed&&this.stageTime+dt>=mark-1e-8;
      if(reached)dt=mark-this.stageTime;
      this.go=Math.max(0,this.go-dt);
      this.time+=dt;
      this.stageTime+=dt;
      this.speed=velocity(this.stageTime,this.island);
      this.pos=this.courseStart+distanceAt(this.stageTime,this.island);
      // Keep trailing artwork only while the next interaction is still far away.
      const following=this.routes[this.routeIndex+1];
      if(this.route&&this.stageTime>this.route.end&&
          (this.stageTime>this.route.end+1.6||following&&this.stageTime>=following.at-2.25)){
        this.route=null;this.routeIndex++
      }
      const nextRoute=this.routes[this.routeIndex];
      if(!this.route&&nextRoute&&this.stageTime>=nextRoute.at-2.25){
        this.route=nextRoute;this.report('route',nextRoute.kind)
      }
      if(reached)this.queued=0;
      this.moveJump(dt);
      this.spawn();
      if(reached){this.beginInterlude(mark===DURATION);return}
      if(this.clearRoad)return;
      for(const ob of this.obstacles){
        if(ob.passed)continue;
        let dx=ob.x-this.pos,w=ob.w,h=ob.h;
        if(ob.special){
          const active=pose(ob,dx,(ob.at??ob.arrival)-this.time);
          dx=active.x;w=active.w*active.scale;h=(active.h+active.y)*active.scale
        }
        const edge=h?w+21:w-11;
        const feet=this.y+this.deckHeight()+this.elevation(this.pos);
        const touched=ob.group
          ?ob.group.some(p=>Math.abs(dx+p.offset)<p.w+21&&feet<=this.elevation(ob.x+p.offset)+p.h-5)
          :Math.abs(dx)<edge&&feet<=this.elevation(ob.x)+(h?h-5:0);
        if(touched&&!ob.choice){
          this.collide(ob);
          break;
        }else if(dx < -edge){
          ob.passed=true;if(!ob.choice)this.cleared++;
          this.passedObstacle?.(ob);this.report('passed',ob);
        }
      }
      if(this.obstacles[0]?.x < this.pos-1200) this.obstacles.shift();
    }
  }
  return {forms,paths,routeAt,platform,jumpRise,routeNames,DURATION,MIDPOINT,TRANSFORM,COUNTDOWN,COAST,CLEAR,BRAKE,BASE_SPEED,RATE,islands,profile,Runner,JUMP,height,velocity,distanceAt,sizes,pose};
})();
if(typeof module!=='undefined') module.exports=Nyd;
