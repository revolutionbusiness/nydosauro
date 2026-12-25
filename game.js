(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const ROOT=$('game'),KEY='nydosauro.score.v1';
  const read=()=>{try{return Nyd.profile(JSON.parse(localStorage.getItem(KEY)))}catch{return Nyd.profile()}};
  const save=read();
  function store(){
    try{
      const cached=read();
      if(cached.best.m>save.best.m || cached.best.m===save.best.m&&cached.best.level>save.best.level)save.best=cached.best;
      localStorage.setItem(KEY,JSON.stringify(save))
    }catch{ /* Session records are still available if the browser blocks storage. */ }
  }
  const game=new Nyd.Runner(save,event);
  let mode='home',last=performance.now(),t=0,death=0,acc=0;
  let previousNotice=0,noticeTimer;
  const previousHud={};
  const soundTrack=new Audio('assets/brezza.mp3');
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
    $('last').hidden=!(save.last.m && save.last.m!==save.best.m);
    $('last').textContent='Ultima corsa  ·  '+save.last.m+' m  ·  LV '+(save.last.level+1)
  }
  function hideNotice(){clearTimeout(noticeTimer);$('notice').classList.remove('show')}
  function notify(s,big,sub=''){
    hideNotice();previousNotice=game.time;
    $('noticeTop').textContent=s;$('noticeBig').textContent=big;$('noticeSub').textContent=sub;
    const el=$('notice');
    el.classList.add('show');
    noticeTimer=setTimeout(hideNotice,1640)
  }
  function state(next){
    mode=next;ROOT.dataset.mode=next;
    if(next!=='run'){hideNotice();soundTrack.pause();stopCue()}
    $('play').querySelector('span').textContent=next==='pause'?'RIPRENDI':next==='over'?'RIPROVA':'GIOCA';
    if(next==='home'){View.reset();record()}
  }
  function hud(){
    const h=previousHud,f=game.form,level=game.level;
    const s=game.completed?-1:Math.ceil(game.remaining-1e-8);
    if(level!==h.level)$('level').textContent='LV '+(level+1);
    if(game.gained!==h.xp)$('xp').textContent=game.gained+' XP';
    if(game.meters!==h.m)$('distance').textContent=game.meters+' m';
    if(level!==h.level||h.charge!==game.charge||h.guards!==game.guards){
      $('charge').textContent=game.guards?'Scudo × '+game.guards:game.charge+' / '+f.cost;
      h.charge=game.charge;h.guards=game.guards
    }
    if(level!==h.level||s!==h.s){
      const clock=s<0?'∞':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
      $('stage').textContent=(f.stage+1)+'/20  ·  '+f.place+'  ·  '+clock;
      h.s=s
    }
    const progress=f.elite?1:Math.round(game.growth*300)/300;
    if(progress!==h.progress){
      $('progress').style.transform='scaleX('+progress+')';
      h.progress=progress
    }
    h.level=level;h.xp=game.gained;h.m=game.meters
  }
  function event(type,arg,value){
    View.effect(type,game,arg,value);
    if(type==='jump')fx(260,840,.2,.08,'triangle');
    if(type==='take'){
      const gem=arg.type==='gem';
      fx(gem?650+game.gems%5*62:730,gem?980:1350,.13,gem?.019:.049)
    }
    if(type==='transform'){
      hideNotice();score()
    }
    if(type==='complete')notify('20 SCENARI COMPLETATI','Drago supremo!','Corsa infinita');
    if(type==='resume')score();
    if(type==='guard'){
      if(game.time-previousNotice>1.3)notify('GEMME RACCOLTE','SCUDO ATTIVO','Ti protegge da un urto');
      fx(430,1690,.4,.09)
    }
    if(type==='block'){
      fx(1110,92,.35,.15,'triangle');
      notify('IMPATTO ASSORBITO','SCUDO USATO')
    }
    if(type==='end'){
      store();state('hit');death=0;
      fx(340,48,.56,.14,'triangle');fx(100,31,.27,.15)
    }
  }
  const tips={
    bridge:'Salta il ponte prima che le assi cedano.',
    plant:'Salta appena prima della pianta.',
    crab:'Scavalca il granchio con un solo salto.',
    crystal:'Segui le gemme sopra i cristalli.',
    magma:'Salta sopra la sfera spinata.',
    totem:'Punta alla gemma più alta sopra il totem.'
  };
  function results(){
    state('over');
    $('outcome').textContent=game.newRecord?'NUOVO RECORD!':'FINE CORSA';
    $('total').textContent=game.meters+' m';
    $('stats').textContent='Record '+save.best.m+' m   ·   '+game.gained+' XP   ·   '+game.gems+' gemme';
    View.portraitDino('finalDino',game.level);
    $('finalLevel').textContent='LV '+(game.level+1)+' · '+game.form.trait;
    const next=Nyd.forms[game.level+1];
    $('nextWrap').hidden=!next;
    if(next){
      View.portraitDino('nextDino',next.level);
      $('nextLevel').textContent='LV '+(next.level+1)+' · '+next.trait
    }
    $('reason').textContent=next?(tips[game.hit]||'Segui l’arco di gemme per superare l’ostacolo.'):'Hai raggiunto la forma suprema!'
  }
  function begin(){
    state('run');game.reset();View.reset();hud();
    acc=0;last=performance.now();death=0;
    enableAudio();
    game.jump();
    notify('LIVELLO 1','Raccogli le gemme!',matchMedia('(pointer:coarse)').matches?'Tocca per saltare':'Clicca per saltare')
  }
  function action(){
    if(mode==='home'||mode==='over'){begin();return}
    if(mode==='pause'){state('run');last=performance.now();enableAudio();return}
    if(mode==='run')game.jump()
  }
  function pause(){if(mode==='run')state('pause')}
  function home(){
    if(mode==='pause'&&game.meters){
      save.last={m:game.meters,level:game.level};
      if(game.meters>save.best.m)save.best={...save.last};
      store()
    }
    state('home');
  }
  let samples=0,late=0;
  function frame(ms){
    const elapsed=Math.max(0,Math.min((ms-last)/1000,.065));last=ms;
    if(mode!=='pause'){
      t+=elapsed;
      if(mode==='run'){
        acc+=elapsed;
        while(acc>=1/120 && mode==='run'){game.step(1/120);acc-=1/120}
        hud();
        if(!game.morph&&elapsed>0){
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
      View.draw(game,save,mode,t,death,elapsed,acc)
    }
    requestAnimationFrame(frame);
  }
  ROOT.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||e.target.closest('button'))return;
    action()
  },{passive:true});
  ROOT.addEventListener('contextmenu',e=>e.preventDefault());
  ROOT.addEventListener('selectstart',e=>e.preventDefault());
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
    if(e.code==='Escape'||e.code==='KeyP'){mode==='pause'?action():pause();return}
    if(e.code==='Space'||e.code==='ArrowUp'){
      if(e.target.closest?.('button:focus-visible')&&e.code==='Space'&&mode!=='run')return;
      e.preventDefault();action()
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  window.addEventListener('storage',e=>{if(e.key===KEY){const now=read();save.best=now.best;save.last=now.last;record()}});
  function resize(){
    View.resize();
    if(mode==='pause')View.draw(game,save,mode,t,death,0)
  }
  window.addEventListener('resize',resize);
  document.fonts.load('96px Lilita').then(View.wordmark).catch(View.wordmark);
  $('hint').querySelector('span').textContent=matchMedia('(pointer:coarse)').matches?'Un tocco per saltare':'Un clic per saltare';
  soundUI();record();View.wordmark();requestAnimationFrame(frame);
})();
