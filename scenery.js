/* Obstacles and foreground artwork. */
const WorldArt=(()=>{
  const {set,gradient,p,line,oval,at,shine,glow,shadow,gem,ink,white,gold}=Art;
  const tau=Math.PI*2;
  const pathLeaf='M0 0Q-25 -18 -19 -45L-7 -40 -18 -51Q-12 -74 0 -86Q21 -60 22 -41L10 -29 22 -34Q25 -17 0 0Z';
  function leaf(x,y,scale,rot,color='#19bc66',dark='#077575',detail=false){
    at(x,y,scale,rot,()=>{
      p(pathLeaf,color,detail?'#083c52':null,2.4);
      p('M0 0Q20 -17 21 -31L9 -28 21 -42Q18 -62 0 -83Q-6 -40 0 0',dark);
      if(detail)line('M0 0Q-8 -34 0 -76','#caff7d80',2.4);
    })
  }
  function bush(x,y,s,angle=0,detail=false){
    at(x,y,s,angle,()=>{
      for(let j=0;j<7;j++){
        const colors=j%3===0?['#10b68a','#077277']:j%3===1?['#80df39','#22a854']:['#31c55a','#008972'];
        leaf(0,0,.62+(j*13%9)*.055,-1.34+.44*j,...colors,detail)
      }
    });
  }
  function flower(x,y,s,col='#ff4168'){
    at(x,y,s,.17,()=>{
      for(let j=0;j<5;j++)at(0,0,1,j*tau/5,()=>{
        p('M0 1C-11 -7 -12 -18 0 -19C13 -20 11 -7 0 1Z',col,'#9b264d',1.4);
        line('M-6 -13Q-5 -16 -2 -16','#ffcbab',2);
        p('M0 0L-3 -10 3 -8Z','#c92858')
      });
      oval(0,0,6,6,gold,'#a54721',1.5);oval(-1,-2,3,2,'#fff592');
    })
  }
  function corner(x,y,s,t,side){
    at(x,y,side*s,.025*Math.sin(t*1.6)*side,()=>{
      line('M6 -16Q112 12 171 10Q258 6 214 55Q189 85 213 96Q228 102 232 89Q235 80 226 80','#176955',6);
      line('M8 -2Q162 -17 134 85Q111 153 89 167','#074954',7);
      for(let j=0;j<6;j++){
        const k=j*.4;
        leaf(130-43*k*k/4,66+47*k,.34-j*.017,2.3+j%2*1.25,'#25bd67','#096a59');
      }
      for(let j=0;j<9;j++){
        const a=j/8;
        leaf(18+137*a,-19,1.08+Math.sin(j*12)*.39,3.54-1.63*a,j%2?'#0c8b65':'#039d6d','#03536a',true);
      }
      for(let j=0;j<6;j++)leaf(-10,-5,2.55-j*.23,1.47+j*.33,j%2?'#22b851':'#0b9161',j%2?'#058353':'#035863',true);
      flower(84,36,1.35);flower(54,58,.69,'#ffb536');
    },s)
  }
  function plant(t){
    const sway=Math.sin(t*3);
    shadow(0,0,49);
    for(let i=0;i<5;i++)leaf(0,-2,.47+(i%2)*.1,-1.4+i*.7,'#98e323','#169b55',true);
    line('M0 -3Q20 -31 -5 -39',ink,15);
    line('M0 -3Q20 -31 -5 -39','#2eba53',10);
    at(-2+sway*3,-48+3*sway,1,-.16+sway*.09,()=>{
      p('M10 14L34 2 24 -4 35 -18 19 -16 22 -32 4 -21Z','#9edc27',ink,3);
      p('M-37 0Q-27 30 3 21Q24 15 23 -4Q-4 3 -37 0Z',gradient(1,21,'#fd4562','#990f53'),ink,3.2);
      p('M-36 1Q-28 -4 -6 -6L12 -5 22 -7C16 9 -23 16 -36 1','#6b183c',ink,1.9);
      p('M-25 5Q-16 -4 -6 6Q-15 10 -25 5','#ffa098');
      p('M-32 4L-27 -6 -22 8 -14 -2 -10 8 -3 -2 1 7 11 0Q-4 18 -32 4',white,ink,1.7);
      at(20,-4,1,.21+.16*Math.sin(t*6),()=>{
        p('M-57 -2Q-53 -39 -16 -36Q7 -32 7 -5Q-39 -10 -57 -2',gradient(-36,-2,'#ff9365','#fa265b','#cc1341'),ink,3);
        oval(-36,-24,7,5,'#fff4bf');oval(-49,-14,3,3,'#fff4bf');
        p('M-55 -4L-48 7 -41 -5 -35 5 -29 -6 -22 4 -16 -5 -10 3 -5 -6Z',white,ink,1.8);
        p('M-57 -7Q-34 -12 7 -7L7 -1Q-39 -5 -57 0Z','#ffd362',ink,2.3);
        oval(-13,-20,8.5,8,white,ink,1.7);oval(-16,-19,4.2,5.3,ink);
        line('M-23 -29L-9 -24',ink,3.2);
      });
    });
  }
  function crab(t){
    shadow(0,0,52);
    for(const dir of [-1,1])at(0,-12,dir,0,()=>{
      for(let j=0;j<3;j++)line(['M14 -10Q23 -14 24 11','M20 -8Q34 -14 38 10','M20 -14Q39 -17 46 2'][j],ink,4);
      line('M10 -6L40 -23',ink,8);line('M10 -6L40 -23','#fd5c31',4);
      at(41,-20,1,-.35+Math.sin(7*t+dir)*.18,()=>{
        p('M0 6C-16 5 -19 -13 -3 -26L0 -11 9 -23Q23 -4 0 6Z',gradient(-24,4,'#ffb22b','#ff4135','#ae1934'),ink,3);
        oval(-8,-11,2,4,white)
      });
    },1);
    p('M-31 -22C-32 -51 34 -51 31 -22Q30 -5 0 -6Q-27 -4 -31 -22Z',gradient(-40,-5,'#ffac34','#ff493d','#e13743'),ink,3);
    for(const d of [-1,1]){
      oval(d*12,-39,9,12,white,ink,2.6);oval(d*12-3,-38,4,6,ink);
      oval(d*12-4,-41,1.5,1.5,white);
    }
    line('M-11 -19Q0 -24 10 -18',ink,3);line('M-22 -50L-4 -46M4 -46L21 -52',ink,3.2)
  }
  function totem(t,f){
    shadow(0,0,43);
    at(0,0,1,.02*Math.sin(t*6),()=>{
      p('M-31 0L-34 -77 -23 -86 27 -86 34 -78 32 0Z',gradient(-86,0,'#7dbfbb','#367087','#263657'),ink,3.5);
      p('M-35 -65L-36 -81 36 -81 35 -65 0 -57Z',f.crest,ink,3);
      p('M-29 -59L-4 -49 -6 -35 -26 -37ZM29 -59L4 -49 6 -35 26 -37Z',ink);
      for(let j of [-1,1]){oval(j*16,-44,7,4,'#ff773a');oval(j*16-1,-44,4,3,'#fff689')}
      p('M-22 -14L-22 -25Q0 -32 22 -25L23 -14Z',ink);
      p('M-19 -25L-15 -16 -8 -27ZM9 -27L15 -16 20 -25Z',white);
      line('M-35 -4H35',gold,6);gem(0,-73,11,t);
    })
  }
  function rock(t,f,dist){
    shadow(0,0,43);
    at(0,-37,1,-dist/37,()=>{
      for(let j=0;j<7;j++)at(0,0,1,j*tau/7,()=>p('M-10 -25L0 -43 10 -24',f.crest,ink,3));
      oval(0,0,33,33,'#463454',ink,3.5);
      p('M-31 -3L-13 3 -18 25 -4 30 3 6 22 17 10 1 28 -21 19 -26 0 -5 -23 -23 -8 -5Z',f.crest);
      p('M-12 -8L1 -3 13 -10 4 1 11 9 0 3 -9 12 -5 1Z',white);
      line('M-24 -10L-21 -17M10 24L19 20','#af7490',4)
    })
  }
  function crystals(t,f){
    shadow(0,0,54);
    for(let j of [-1,1,0])at(21*j,0,j?.84:1,j*.36,()=>{
      p('M-19 -11L-15 -51 0 -79 16 -53 20 -13 5 0Z',f.shade,ink,3);
      p('M-15 -49L0 -73 8 -47 -2 -4Z',f.crest);
      p('M0 -73L6 -47 -3 -36 -11 -51Z',f.trim);
      line('M-14 -43L-14 -17',white,2.4)
    });
    shine(0,-73,6+Math.sin(t*6)*4);
  }
  function bridge(x,y,dx,t,velocity){
    // Ropes snap, then the loose boards fall, well before the jump.
    at(x,y,1,0,()=>{
      for(const d of [-1,1])at(0,0,d,0,()=>{
        p('M66 21L66 -35 78 -36 81 23Z','#b76439',ink,3);
        line('M66 -26L79 -27M66 -21L79 -22',gold,3.5);
        line('M71 -26Q60 28 30 46','#54233b',5);
        line('M71 -26Q60 28 30 46','#e9a248',2)
      },1);
      for(let j=-3;j<=3;j++){
        const u=Math.max(0,1.06-dx/velocity-Math.abs(j)*.064);
        if(u>.86)continue;
        at(j*19,u*u*845,1,Math.sin(t*12+j)*.11+u*(j+.5),()=>{
          p('M-8 -2L7 0 9 12 -7 15Z','#df8341',ink,2.2);line('M-6 2L5 3','#ffd561',2)
        })
      }
    })
  }
  function obstacle(ob,x,y,s,t,v,f,dx){
    if(ob.type==='bridge'){bridge(x,y,dx,t,v);return}
    if(ob.broken)return;
    at(x,y,s,0,()=>{
      if(ob.type==='plant')plant(t);
      if(ob.type==='crab')crab(t);
      if(ob.type==='totem')totem(t,f);
      if(ob.type==='magma')rock(t,f,dx);
      if(ob.type==='crystal')crystals(t,f);
    })
  }
  // A tile painted once per biome keeps hundreds of little leaves off the hot path.
  function terrain(f){
    const tile=document.createElement('canvas'),s=1.5,w=960,h=410;
    tile.width=w*s;tile.height=h*s;
    const c=tile.getContext('2d');c.scale(s,s);set(c);
    let seed=127;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647}
    c.fillStyle=gradient(0,250,'#633745','#30283f','#10233f');c.fillRect(0,22,w,h);
    for(let row=0; row<6; row++)for(let j=-1;j<12;j++){
      const x=j*80+row%2*40,y=row*68+12;
      at(x,y,1,0,()=>{
        p('M2 12L17 2 64 1 77 10 80 46 63 65 21 68 3 48Z',
          ['#aa5747','#7f4647','#864944','#734049','#8e4a4b'][Math.floor(rand()*5)]);
        p('M2 12L17 2 64 1 77 10 59 14 25 10 9 21 3 48Z','#ffc07e50');
        p('M3 48L19 36 28 54 61 48 77 10 80 46 63 65 21 68Z','#381d3655');
        if(rand()<.6)line('M47 64L43 46 58 27 46 32','#53243f66',3);
        oval(18,19,6,3,'#ffd39256');
      })
    }
    c.fillStyle=gradient(42,280,'#09263515','#17243cc9','#09243e');c.fillRect(0,42,w,h);
    c.fillStyle='#153e40';c.fillRect(0,21,w,27);
    for(let j=0;j<24;j++){
      const x=j*40;
      at(x,38,.96,0,()=>{
        p('M-3 -7L43 -5 43 12 33 9Q22 38 14 15Q4 19 -3 8Z','#085445');
        p('M-3 -7L43 -7 43 6 33 4Q22 26 14 9Q4 16 -3 5Z',f.grass);
      },rand()*.83+.71);
    }
    for(let j=0;j<60;j++){
      const x=j*16;
      oval(x,38,10+rand()*9,5+rand()*9,'#07694c65');
    }
    c.fillStyle=gradient(18,43,'#fff78b',f.grass,f.grass,'#14694a75');
    c.fillRect(0,18,w,24);
    for(let j=0;j<160;j++){
      const x=j*6;
      at(x,24,rand()*.52+.32,0,()=>p('M-10 2L-15 -11 0 -7 8 -19 11 0',f.grass));
      oval(x+rand()*5,27+rand()*8,rand()*8,1.3,rand()>.5?'#fff5b565':'#17564770');
      if(j%7===1)oval(x,20,rand()*11,2,'#ffffb1');
    }
    for(let j=0;j<5;j++){
      const x=55+j*193;
      const len=2+Math.floor(rand()*6);
      for(let k=0;k<len;k++)at(x+Math.sin(k*2)*4,47+k*12,.29,Math.PI+(k%2?-.72:.72),()=>{
        p('M0 4Q-43 -26 0 -62Q40 -26 0 4','#118353','#07394a',4);
        p('M0 1L0 -58Q34 -32 0 1','#035753');
      })
    }
    return tile;
  }
  function palm(x,y,s,dir,t){
    at(x,y,s*dir,.02*Math.sin(t*2),()=>{
      p('M-12 0Q20 -109 -29 -161L-17 -164Q31 -115 15 0Z','#774b3d','#294548',3.5);
      line('M-4 -1Q20 -84 -17 -149','#cb8651',6);
      for(let i=0;i<6;i++)at(-21,-157,1,i*.89+.35,()=>{
        p('M0 0Q57 -68 111 -4L78 -13 86 -4 58 -12 54 -4Q34 -11 0 0Z',i%2?'#168761':'#358947','#0f664f',2);
        p('M0 0Q51 -68 111 -4Q73 -36 0 0',i%2?'#91d641':'#71ce38')
      });
      oval(-23,-150,8,7,'#83463b');oval(-12,-150,7,9,'#9e5632');
    },s)
  }
  return {obstacle,terrain,leaf,bush,flower,corner,palm,plant};
})();
