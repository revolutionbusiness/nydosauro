(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const ROOT=$('game'),API='https://nydosauro-classifica.adeptknack17.chatgpt.site/v17';
  // Test builds served on localhost and standalone files cannot write to the league.
  const online=location.origin==='https://revolutionbusiness.github.io'&&location.pathname.startsWith('/nydosauro/');
  let storage;
  try{storage=window.localStorage}catch{}
  let table=Players.open(storage),chosen=-1,connected=null,busy=false,again=false;
  const save=Nyd.profile({sound:table.sound});
  let daily=false,rankToday=false,runId='',runDay='',missionIndex=0;
  const wallet=Vault.open(storage,online?API.replace('/v17','/v18'):null,refreshWallet);
  const standings=()=>daily?wallet.dailyTable():table;
  function bank(final=false){
    if(chosen<0||!game.meters||!runId)return;
    const run=runId;
    if(final)runId='';
    wallet.deposit({id:chosen,run,m:game.meters,level:game.level,coins:game.coins,
      day:daily?runDay:'',progress:game.progress(missionIndex)},final)
  }
  function store(){
    table=Players.save(storage,table,daily?-1:chosen,save);
    if(Players.queue(table).length)sync()
  }
  function updateProfile(){
    const current=standings(),leader=Players.standings(current)[0],index=chosen<0?leader.id:chosen;
    const row=current.rows[index];
    save.gear=wallet.data.wallet[index].gear;
    save.best={...row.best};save.last=chosen<0?{m:0,level:0}:{...row.last};
    if(mode==='home'){
      $('recordTitle').textContent=chosen<0&&!leader.m?'RECORD':Players.names[index].toUpperCase();
      chooseMode();record()
    }
    if(mode==='over'||mode==='ranking')showBoard()
  }
  function choose(i){
    chosen=i;
    updateProfile();
    if(i>=0)begin();else wallet.sync();
    sync()
  }
  function showBoard(){
    const today=mode==='ranking'?rankToday:daily;
    $('today').setAttribute('aria-pressed',String(today));
    $('allTime').setAttribute('aria-pressed',String(!today));
    $('goal').hidden=!today;
    $('goal').textContent=Adventure.goals[Adventure.mission(wallet.data.day)][0]+' · +100 monete';
    $('boardTitle').firstChild.textContent=today&&mode==='over'?'Sfida ':'Classifica ';
    const rows=Players.standings(today?wallet.dailyTable():table),me=rows.find(r=>r.id===chosen);
    $('standing').textContent=me?.rank?me.name+' · '+me.rank+'° posto':'';
    const list=$('leaderboard');
    list.replaceChildren(...rows.map(r=>{
      const li=document.createElement('li');
      if(r.rank===1)li.className='leader';
      if(r.id===chosen)li.setAttribute('aria-current','true');
      for(const field of [r.rank?r.rank+'°':'–',r.name,r.id===chosen?'TU':'',r.m?'LV '+(r.level+1):'–',r.m+' m']){
        const cell=document.createElement('span');cell.textContent=field;li.append(cell)
      }
      return li
    }));
    const active=today?wallet.available:connected,waiting=today?wallet.waiting:Players.queue(table).length;
    $('network').textContent=!online?'Classifica locale':active===false?
      (waiting?'Offline · record in attesa di invio':'Offline · ultimi dati salvati'):
      active===null||waiting?'Sincronizzazione…':'Classifica online'
  }
  async function sync(){
    if(!online)return;
    if(busy){again=true;return}
    busy=true;
    try{
      const data=await Players.exchange(table,API);
      table=Players.reconcile(storage,table,data);
      connected=true
    }catch{connected=false}
    finally{
      busy=false;updateProfile();
      if(again){again=false;sync()}
    }
  }
  const game=new Adventure.Runner(save,event);
  let mode='home',last=performance.now(),t=0,death=0,acc=0;
  let noticeTimer;
  const previousHud={};
  const soundTrack=new Audio();
  let tuned=-1;
  function tune(){
    if(tuned!==game.island){
      soundTrack.pause();tuned=game.island;
      soundTrack.src='assets/musica/'+String(tuned+1).padStart(2,'0')+'.mp3'
    }else if(soundTrack.readyState)soundTrack.currentTime=0
  }
  soundTrack.preload='none';soundTrack.loop=true;soundTrack.volume=.43;
  const anthem=new Audio('assets/evoluzione.mp3');
  anthem.preload='auto';anthem.volume=.38;
  let synth,buffer,loading,source;
  function stopCue(){
    if(source){source.stop();source.disconnect();source=null}
    anthem.pause()
  }
  function score(){
    stopCue();
    if(mode!=='run'||!save.sound){soundTrack.pause();return}
    if(!game.morph){
      if(game.sequence){soundTrack.pause();return}
      if(soundTrack.paused)soundTrack.play().catch(()=>{});
      return
    }
    soundTrack.pause();
    const elapsed=Nyd.TRANSFORM-game.morph;
    if(buffer&&synth){
      source=synth.createBufferSource();source.buffer=buffer;
      const gain=synth.createGain();gain.gain.value=.38;
      source.connect(gain);gain.connect(synth.destination);
      source.start(0,elapsed)
    }else{
      anthem.currentTime=elapsed;anthem.play().catch(()=>{})
    }
  }
  function enableAudio(){
    if(!save.sound)return;
    try{
      const Ctx=window.AudioContext||window.webkitAudioContext;
      if(Ctx&&!synth)synth=new Ctx();
      if(synth?.state==='suspended')synth.resume().catch(()=>{});
      if(synth&&!loading&&location.protocol!=='file:'){
        loading=fetch(anthem.src).then(r=>r.arrayBuffer()).then(b=>synth.decodeAudioData(b))
          .then(b=>{buffer=b}).catch(()=>{loading=null})
      }
      score()
    }catch{}
  }
  function fx(start,end,duration,volume=.075,wave='sine',offset=0){
    if(!save.sound||!synth||synth.state!=='running')return;
    const o=synth.createOscillator(),gain=synth.createGain(),now=synth.currentTime+offset;
    o.type=wave;
    o.frequency.setValueAtTime(start,now);
    o.frequency.exponentialRampToValueAtTime(end,now+duration);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.01);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    o.connect(gain);gain.connect(synth.destination);
    o.start(now);o.stop(now+duration+.01)
  }
  function soundUI(){
    $('sound').setAttribute('aria-pressed',String(save.sound));
    $('sound').setAttribute('aria-label',save.sound?'Disattiva audio':'Attiva audio');
  }
  function record(){
    $('best').textContent=save.best.m+' m';
    $('recordForm').hidden=!save.best.m;
    $('bestLevel').textContent='LV '+(save.best.level+1);
    View.portraitDino('portrait',save.best.level);
    const status=!online?'Locale':connected===false?'Offline':connected===null?'Connessione…':'Online';
    const recent=save.last.m&&save.last.m!==save.best.m;
    $('last').hidden=false;
    $('last').textContent=recent?status+'  ·  Ultima corsa '+save.last.m+' m  ·  LV '+(save.last.level+1):
      status==='Online'?'Classifica online':status;
    $('last').dataset.status=status
  }
  function hideNotice(){clearTimeout(noticeTimer);$('notice').classList.remove('show')}
  function notify(s,big,sub=''){
    hideNotice();
    $('noticeTop').textContent=s;$('noticeBig').textContent=big;$('noticeSub').textContent=sub;
    const el=$('notice');
    el.classList.add('show');
    noticeTimer=setTimeout(hideNotice,1640)
  }
  function state(next){
    mode=next;ROOT.dataset.mode=next;
    if(next!=='run'){hideNotice();soundTrack.pause();stopCue()}
    $('play').querySelector('span').textContent=next==='ready'?'START':next==='pause'?'RIPRENDI':next==='over'?'RIPROVA':'';
    $('results').setAttribute('aria-labelledby',next==='ranking'?'boardTitle':'outcome');
    if(next==='home'){daily=false;ROOT.classList.remove('evolving');View.reset();choose(-1)}
  }
  const initialSpeed=Nyd.BASE_SPEED;
  function hud(){
    const h=previousHud,f=Nyd.islands[game.island],level=game.level;
    const s=game.completed?-1:Math.ceil(game.remaining-1e-8);
    if(level!==h.level)$('level').textContent='LV '+(level+1);
    const xp=game.completed?game.gained:game.xp;
    if(xp!==h.xp||h.endless!==game.completed){
      $('xp').textContent=game.completed?xp+' XP':xp+'/'+Nyd.MIDPOINT+' XP';
      h.xp=xp;h.endless=game.completed
    }
    if(game.meters!==h.m)$('distance').textContent=String(game.meters).padStart(5,'0');
    if(level!==h.level||s!==h.s){
      const clock=s<0?'∞':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
      $('route').textContent=(f.stage+1)+'/20  ·  '+f.place+'  ·  '+clock;
      h.s=s
    }
    if(h.secret!==game.secret){
      ROOT.classList.toggle('secret',game.secret);h.secret=game.secret
    }
    const dim=game.morph>.55&&game.morph<Nyd.TRANSFORM-.55;
    if(dim!==h.dim){ROOT.classList.toggle('evolving',dim);h.dim=dim}
    const speed=Math.round(game.speed/initialSpeed*100);
    if(speed!==h.speed){
      $('pace').textContent=speed?(speed/100).toFixed(2).replace('.',',')+'×':'PAUSA';
      h.speed=speed
    }
    const progress=Math.round(game.growth*300)/300;
    if(progress!==h.progress){
      $('progress').style.transform='scaleX('+progress+')';
      h.progress=progress
    }
    if(daily){
      const [name,goal]=Adventure.goals[missionIndex],value=Math.min(goal,game.progress(missionIndex));
      if(h.task!==value||h.goal!==name){
        $('mission').textContent=value>=goal?'Sfida completata!':name+' · '+value+'/'+goal;
        h.goal=name;h.task=value
      }
    }
    h.level=level;h.m=game.meters
  }
  function event(type,value){
    View.effect(type,game);
    if(type==='coin')fx(830+Math.min(5,value)*65,1250+Math.min(5,value)*94,.1,.036);
    if(type==='strike')fx(155,57,.22,.07,'triangle');
    if(type==='reward'){fx(610,930,.17,.045);fx(830,1260,.22,.04,'sine',.09)}
    if(type==='board')fx(320,510,.2,.04);
    if(type==='jump')fx(260,840,.2,.08,'triangle');
    if(type==='route')$('raceStatus').textContent=Nyd.routeNames[value];
    if(type==='bonus'){
      $('raceStatus').textContent='Bonus · '+Nyd.routeNames[value];
      if(value==='spring'||value==='chain')fx(190,1220,.29,.085,'triangle');
      else if(value==='portal')fx(960,190,.48,.06);
      else if(value==='flight'||value==='wind')fx(270,780,.42,.048);
      else fx(620,1140,.18,.052)
    }
    if(type==='rebound')fx(400,1650,.29,.08,'triangle');
    if(type==='splash')fx(410,180,.09,.04);
    if(type==='rest'){bank();hideNotice();score()}
    if(type==='transform'){
      $('raceStatus').textContent=game.sequence.to===game.rank?'Drago supremo':'Evoluzione in corso';
      score()
    }
    if(type==='count'){
      if(value===Nyd.COUNTDOWN)score();
      $('raceStatus').textContent=String(value);
      fx(560,560,.09,.055)
    }
    if(type==='finish'){
      bank();store();
      $('finished').textContent=game.completed?'20 SCENARI COMPLETATI':'SCENARIO '+(game.island+1)+' COMPLETATO';
      $('raceStatus').textContent='';
      $('finishName').textContent=Nyd.islands[game.island].place;
      $('finishStats').textContent=game.meters+' m  ·  '+game.coins+' monete  ·  LV '+(game.level+1);
      $('finishProgress').style.width=((game.island+1)*5)+'%';
      $('destination').textContent=game.completed?'Corsa infinita':'Scenario '+(game.island+2)+'  ·  '+Nyd.islands[game.island+1].place;
      state('ready')
    }
    if(type==='complete')notify('20 SCENARI COMPLETATI','Drago supremo!','Corsa infinita');
    if(type==='resume'){
      $('raceStatus').textContent='Via!';
      tune();score();fx(900,900,.18,.07)
    }
    if(type==='end'){
      store();bank(true);state('hit');death=0;
      fx(340,48,.56,.14,'triangle');fx(100,31,.27,.15)
    }
  }
  const tips={
    bridge:'Salta il ponte prima che le assi cedano.',
    plant:'Salta appena prima della pianta.',
    crab:'Scavalca il granchio con un solo salto.',
    crystal:'Salta prima della prima punta di cristallo.',
    magma:'Salta sopra la sfera spinata.',
    totem:'Raggiungi il punto più alto del salto sopra il totem.'
  };
  function results(){
    state('over');showBoard();sync();
    $('outcome').textContent=game.newRecord?'NUOVO RECORD!':'FINE CORSA';
    $('total').textContent=game.meters+' m';
    const [goal,needed]=Adventure.goals[missionIndex],amount=game.progress(missionIndex);
    $('stats').textContent=game.coins+' monete  ·  '+(daily?
      (amount>=needed?'Sfida completata!':goal+' '+amount+'/'+needed):
      'Record '+save.best.m+' m  ·  '+game.gained+' XP');
    View.portraitDino('finalDino',game.level);
    $('finalLevel').textContent='LV '+(game.level+1)+' · '+game.form.trait;
    const next=Nyd.forms[game.level+1];
    $('nextWrap').hidden=!next;
    if(next){
      View.portraitDino('nextDino',next.level);
      $('nextLevel').textContent='LV '+(next.level+1)+' · '+next.trait
    }
    const group=game.obstacles.some(ob=>ob.group&&ob.type===game.hit&&!ob.passed&&Math.abs(ob.x-game.pos)<ob.w+22);
    $('reason').textContent=game.secret?'Salta i cristalli della via segreta.':group?'Supera tutto il gruppo con un solo salto.':game.hit===game.form.encounter.type?game.form.encounter.tip:
      (tips[game.hit]||'Salta un attimo prima di raggiungere l’ostacolo.')
  }
  function begin(){
    if(chosen<0)return;
    $('raceStatus').textContent='';
    shopId=chosen;
    if(!online)wallet.newDay();
    runId=Vault.uuid();runDay=wallet.data.day;missionIndex=Adventure.mission(runDay);
    updateProfile();
    game.random=daily?Adventure.seeded(runDay):Math.random;
    state('run');game.reset();
    game.friends=Players.standings(standings()).filter(f=>f.id!==chosen&&f.m>0).reverse();
    game.gear=wallet.data.wallet[chosen].gear;
    $('mission').hidden=!daily;
    View.reset();hud();
    acc=0;last=performance.now();death=0;
    tune();enableAudio();
    notify(daily?'SFIDA DEL GIORNO':'LAGUNA SMERALDO','Segui le monete!','Un tocco per saltare')
  }
  function action(){
    if(mode==='ready'){
      if(!game.startNext())return;
      state('run');acc=0;last=performance.now();View.reset();hud();tune();enableAudio();return
    }
    if(mode==='over'){begin();return}
    if(mode==='pause'){state('run');last=performance.now();enableAudio();return}
    if(mode==='run')game.jump()
  }
  function pause(){if(mode==='run'){bank();state('pause')}}
  function home(){
    if(mode==='pause'&&game.meters){
      save.last={m:game.meters,level:game.level};
      if(game.meters>save.best.m)save.best={...save.last};
      store()
    }
    bank(true);state('home');
  }
  let samples=0,late=0;
  function frame(ms){
    const elapsed=Math.max(0,Math.min((ms-last)/1000,.065));last=ms;
    if(mode!=='pause'&&mode!=='ready'){
      t+=elapsed;
      if(mode==='run'){
        acc+=elapsed;
        while(acc>=1/120 && mode==='run'){game.step(1/120);acc-=1/120}
        hud();
        if(elapsed>0){
          if(elapsed>.020)late++;
          if(++samples===48){
            // Only lower pixel cost after a sustained run of missed frames.
            if(late>=12)View.reduceCost();
            late=samples=0
          }
        }
      }else if(mode==='hit'){
        death+=elapsed;if(death>.75)results();
      }
      View.draw(game,save,(mode==='ranking'||mode==='shop')?'home':mode,t,death,elapsed,acc)
    }
    requestAnimationFrame(frame);
  }
  ROOT.addEventListener('pointerdown',e=>{
    if(mode!=='run'||e.button!==0||!e.isPrimary||e.target.closest('button'))return;
    action()
  },{passive:true});
  ROOT.addEventListener('contextmenu',e=>e.preventDefault());
  ROOT.addEventListener('selectstart',e=>e.preventDefault());
  let shopId=0,item=-1,confirmOrder=false,buying=false,shopNote='';
  const products=[['Originale',0,'Il tuo drago senza accessori.'],...Vault.items];
  function owns(w,i){return i===-1||!!(w.owned&(1<<i))}
  function renderShop(){
    const w=wallet.data.wallet[shopId],owned=owns(w,item),[name,price,details]=products[item+1];
    $('balance').textContent=w.cash+' monete';
    for(const [j,b] of Array.from($('catalog').children).entries()){
      const i=j-1,active=w.gear===i;
      b.setAttribute('aria-pressed',String(i===item));
      b.classList.toggle('worn',active);
      b.lastChild.textContent=active?'In uso':owns(w,i)?'Tuo':products[j][1]+' monete';
      b.disabled=buying
    }
    $('shopName').disabled=buying;
    $('product').textContent=confirmOrder&&!owned?Players.names[shopId]+' · '+name+' per '+price+' monete?':details;
    $('buy').disabled=buying||!wallet.available||w.gear===item||(!owned&&price>w.cash);
    $('buy').textContent=buying?'Salvataggio…':w.gear===item?'IN USO':owned?'INDOSSA':
      w.cash<price?'Ti mancano '+(price-w.cash)+' monete':confirmOrder?'CONFERMA · '+price:'ACQUISTA · '+price;
    $('shopNote').textContent=!wallet.available?(wallet.busy?'Caricamento…':'Connessione necessaria per acquistare'):
      shopNote||'Solo estetica · Un accessorio alla volta'
  }
  function selectProfile(id){
    shopId=id;$('shopName').value=String(id);item=wallet.data.wallet[id].gear;
    confirmOrder=false;shopNote='';renderShop()
  }
  function closeShop(){
    state('home');$('shop').focus({preventScroll:true})
  }
  $('shop').onclick=()=>{
    if(mode!=='home')return;
    if(!$('catalog').children.length){
      products.forEach(([name],j)=>{
        const thumb=document.createElement('canvas'),b=document.createElement('button');
        const title=document.createElement('span'),label=document.createElement('small');
        thumb.width=260;thumb.height=172;title.textContent=name;
        View.preview(thumb,j-1);
        b.append(thumb,title,label);$('catalog').append(b);
        b.onclick=()=>{item=j-1;confirmOrder=false;shopNote='';renderShop()}
      })
    }
    state('shop');wallet.sync();selectProfile(shopId);
    $('closeShop').focus({preventScroll:true})
  };
  $('closeShop').onclick=closeShop;
  $('shopName').onchange=()=>selectProfile(Number($('shopName').value));
  $('buy').onclick=async()=>{
    if(buying||mode!=='shop')return;
    const id=shopId,i=item,buy=!owns(wallet.data.wallet[id],i);
    if(buy&&!confirmOrder){confirmOrder=true;renderShop();return}
    if(wallet.busy){shopNote='Sincronizzazione in corso, riprova tra poco.';renderShop();return}
    confirmOrder=false;buying=true;renderShop();
    const ok=await wallet.sync({id,item:i,buy});
    buying=false;
    if(mode==='shop'){
      if(id===shopId)shopNote=ok?(buy?'Acquistato e indossato!':'Aspetto aggiornato!'):'Riprova dopo la sincronizzazione.';
      renderShop()
    }
  };
  function refreshWallet(){
    if(mode==='shop')renderShop();
    if(mode!=='run'&&mode!=='hit'&&mode!=='pause')updateProfile()
  }
  function chooseMode(){
    $('daily').setAttribute('aria-pressed',String(daily));
    $('daily').lastElementChild.textContent=daily?'CLASSICA':'SFIDA';
    $('question').textContent=daily?'Sfida · Scegli il nome':'Come ti chiami?';
    const won=wallet.data.daily.filter(r=>r.won).map(r=>r.id);
    const rows=Players.standings(standings());
    for(const entry of rows){
      const b=$('names').children[entry.id];
      b.classList.toggle('won',daily&&won.includes(entry.id));
      b.classList.toggle('first',entry.rank===1);
      const points=entry.m+' m';
      if(b.lastChild.textContent!==points)b.lastChild.textContent=points
    }
    $('hint').querySelector('span').textContent=daily?Adventure.goals[Adventure.mission(wallet.data.day)][0]+' · +100 monete':
      matchMedia('(pointer:coarse)').matches?'Un tocco per saltare':'Un clic per saltare'
  }
  $('daily').onclick=()=>{
    if(mode!=='home')return;
    daily=!daily;updateProfile();wallet.sync()
  };
  $('today').onclick=()=>{rankToday=true;showBoard();wallet.sync()};
  $('allTime').onclick=()=>{rankToday=false;showBoard();sync()};
  $('ranking').onclick=()=>{
    if(mode!=='home')return;
    rankToday=daily;state('ranking');showBoard();sync();wallet.sync();
    $('back').focus({preventScroll:true})
  };
  function closeRanking(){
    state('home');
    $('ranking').focus({preventScroll:true})
  }
  $('back').onclick=closeRanking;
  $('play').onclick=action;$('home').onclick=home;$('pause').onclick=pause;
  $('sound').onclick=()=>{
    save.sound=!save.sound;soundUI();store();
    if(save.sound){enableAudio();fx(520,1150,.15)}
    else {soundTrack.pause();stopCue();if(synth?.state==='running')synth.suspend().catch(()=>{})}
  };
  $('full').hidden=!document.fullscreenEnabled;
  $('full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{$('full').hidden=true}
  };
  document.addEventListener('fullscreenchange',()=>{
    $('full').setAttribute('aria-label',document.fullscreenElement?'Esci dallo schermo intero':'Schermo intero')
  });
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(mode==='shop'){
      if(e.code==='Escape'){e.preventDefault();closeShop()}
      return
    }
    if(mode==='ranking'){
      if(e.code==='Escape'){e.preventDefault();closeRanking()}
      return
    }
    if(mode==='home')return;
    if(e.code==='Escape'||e.code==='KeyP'){mode==='pause'?action():pause();return}
    if(mode==='ready'&&(e.code==='Space'||e.code==='Enter'||e.code==='ArrowUp')){
      if(e.target.closest?.('button:focus-visible')&&e.code!=='ArrowUp')return;
      e.preventDefault();action();return
    }
    if(e.code==='Space'||e.code==='ArrowUp'){
      if(e.target.closest?.('button:focus-visible')&&e.code==='Space'&&mode!=='run')return;
      e.preventDefault();action()
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else {sync();wallet.sync()}});
  window.addEventListener('pagehide',pause);
  window.addEventListener('storage',e=>{
    if(e.key!==Players.key||!e.newValue)return;
    table=Players.merge(Players.open(storage),table);updateProfile()
  });
  window.addEventListener('online',()=>{sync();wallet.sync()});
  window.addEventListener('pageshow',e=>{if(e.persisted){sync();wallet.sync()}});
  setInterval(()=>{
    if(document.hidden)return;
    const menu=mode==='over'||mode==='home'||mode==='ranking';
    if(menu||Players.queue(table).length)sync();
    if(menu||mode==='shop'||wallet.waiting)wallet.sync()
  },8000);
  function resize(){
    View.resize();
    if(mode==='pause'||mode==='ready')View.draw(game,save,mode,t,death,0)
  }
  window.addEventListener('resize',resize);
  Players.names.forEach((name,i)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=name;b.setAttribute('aria-label',name);
    b.append(document.createElement('small'));
    b.onclick=()=>{if(mode==='home')choose(i)};
    $('names').append(b);$('shopName').add(new Option(name,String(i)))
  });
  soundUI();choose(-1);View.wordmark();requestAnimationFrame(frame);
})();
