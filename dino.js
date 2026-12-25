/* Hand-drawn vector sprites. All coordinates are relative to the feet. */
const Art = (() => {
  const TAU=Math.PI*2, ink='#102a43', white='#fffdf1', gold='#ffca31';
  const cache=new Map();
  let c;
  const set=context=>{c=context;c.lineJoin='round';c.lineCap='round'};
  function gradient(y,y2,...colors){
    const g=c.createLinearGradient(0,y,0,y2);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  function inkPath(shape,fill,stroke,width=2.7){
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(shape)}
  }
  function p(d,fill,stroke,width){
    let shape=cache.get(d);
    if(!shape){shape=new Path2D(d);if(cache.size<420)cache.set(d,shape)}
    inkPath(shape,fill,stroke,width);
  }
  function line(d,color=ink,w=2){p(d,null,color,w)}
  function oval(x,y,rx,ry,col,edge,w=2,angle=0){
    c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),angle,0,TAU);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  }
  function at(x,y,size,rot,draw,sy=size){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(size,sy);draw();c.restore();
  }
  function shine(x,y,r,col=white){
    at(x,y,r,0,()=>p('M0 -1Q.1 -.1 .78 0Q.1 .1 0 1Q-.1 .1 -.78 0Q-.1 -.1 0 -1',col))
  }
  function glow(x,y,r,rgba){
    let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba);g.addColorStop(1,'#ffffff00');
    oval(x,y,r,r,g);
  }
  function shadow(x,y,r){oval(x,y,r,Math.min(11,r*.18),'#0c294c45');oval(x,y,r*.75,Math.min(6,r*.12),'#14334e45')}
  function gem(x,y,r,t=0){
    at(x,y,r/16,0,()=>{
      glow(0,0,30,'#ffff7dbb');
      p('M0 -17L11 -11 15 1 0 17 -15 1 -11 -11Z','#ed7414','#993b16',2.2);
      p('M0 -16L11 -10 14 0 0 14 -14 0 -11 -10Z','#ffcb13','#fff494',1.8);
      p('M-14 0L-6 -4 0 14ZM6 -4L14 0 0 14Z','#ff9200');
      p('M-6 -4L0 -16 6 -4 0 10Z','#fff659');
      p('M-11 -10L0 -16 -6 -4 -14 0Z',white);
      line('M-4 9L0 14 4 9','#ffe27a',1.2);
      shine(-7,-8,4+Math.sin(5*t)*3.5);
    });
  }
  function fruit(t){
    glow(0,-5,40,'#ffec6eab');
    p('M1 -10Q-3 -35 20 -29Q17 -12 1 -10Z','#97ed2b',ink,2.4);
    p('M0 -9Q-19 -15 -15 -27Q1 -29 0 -9Z','#26c766',ink,2.4);
    p('M-1 -14C19 -23 27 1 10 16Q0 24 -10 16C-31 -5 -17 -21 -1 -14Z',gradient(-15,20,'#ff8366','#ff2565','#b0084e'),ink,3);
    oval(-7,-6,6,3,'#ffebc1',null,0,-.7);
    for(let i=0;i<5;i++)oval(-10+i*5,4+i%2*4,1.3,1.9,'#ffdf67');
    shine(14,-16,6+Math.sin(t*7)*2)
  }
  function egg(){
    glow(0,-4,44,'#fffaae');
    p('M0 21C-31 21 -15 -24 0 -24S31 21 0 21Z',gradient(-20,21,white,'#ffe88b','#ff851f'),ink,2.7);
    oval(-8,5,6,7,'#ff652d');oval(8,-6,5,5,'#ff8631');oval(6,15,4,3,'#ff732f');
    shine(-5,-14,8);
  }
  const clamp = n=>Math.min(1,Math.max(0,n));
  const blend=(a,b,f)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')+')';
  // This is a continuous growth rig. Each part retains its previous growth and
  // has an independent age at which it first appears. Never reset at a new biome.
  function anatomy(level){
    const age=level/39;
    const grow=(start,finish=39)=>clamp((level+1-start)/(finish+1-start));
    const skin=blend([155,198,103],[74,94,100],age);
    const mid=blend([99,160,91],[44,64,78],age);
    const shade=blend([46,106,82],[25,37,52],age);
    const bone=blend([255,237,182],[239,220,168],age);
    const horn=blend([178,125,75],[136,109,66],age);
    return {age,skin,mid,shade,bone,horn,grow,n:level+1};
  }
  const growth=Nyd.forms.map((_,i)=>anatomy(i));
  function spike(x,y,h,a,w,f,brass=false){
    if(h<1)return;
    at(x,y,w,a,()=>{
      p('M-1 0Q-.95 -.55 .05 -1Q-.22 -.5 1 0Z',brass?'#daab5b':f.bone);
      p('M.05 -1Q-.22 -.5 1 0L-.22 0Q-.55 -.42 .05 -1',f.horn);
    },h);
    c.save();c.translate(x,y);c.rotate(a);
    c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w*.95,-h*.55,.05*w,-h);
    c.quadraticCurveTo(-.22*w,-.5*h,w,0);c.closePath();c.strokeStyle=ink;c.lineWidth=Math.min(2.4,h*.19);c.stroke();
    c.restore()
  }
  function foot(f,x,y,angle,far){
    at(x,y,1+f.age*.26,angle,()=>{
      p('M-8 -29Q-20 -24 -12 -11L-11 -5Q-10 1 -5 1L11 1Q18 1 16 -5Q14 -11 5 -11L6 -23Z',far?f.shade:gradient(-23,0,f.skin,f.mid,f.shade),ink,3);
      if(f.age>.2)line('M-8 -13L2 -15',f.shade,2.1);
      if(f.n>=17)p('M-14 -22L0 -29 10 -24 7 -9 -12 -9Z',gradient(-28,-9,f.bone,f.horn),ink,2.1);
      if(f.n>=20)line('M-10 -10L6 -11',f.bone,3);
      const n=f.grow(4);
      at(6,0,1+n*.8,0,()=>{
        p('M0 0Q0 -7 4 -7Q9 -5 10 0ZM-7 0Q-6 -7 -3 -6L1 0Z',f.bone,ink,1.3);
      });
    },1+f.age*.45);
  }
  function backWing(f,t,air){
    const n=f.n;
    if(n<21)return;
    const flap=(air?.14:.05)*Math.sin(t*7);
    const brass=gradient(-92,-12,'#fff2b0','#d29950','#7f532a');
    const ice=gradient(-104,-11,'#ffffff','#96c0cd','#496578');
    at(-27,-50,n===21?.7:n<28?.9:n<32?.97:1,flap+.02,()=>{
      const membrane=gradient(-88,0,f.skin,f.mid,f.shade);
      if(n>=36){
        // A second pair spreads below the first.
        p('M-16 -23Q-50 37 -118 -3L-78 -17 -119 -32 -23 -53Z',
          n>=38?brass:ice,ink,3.8);
        line('M-89 -5L-34 -21',white,3)
      }
      p('M9 10Q-36 -16 -53 -4Q-62 -32 -86 -28Q-88 -52 -118 -53Q-91 -99 -48 -95Q-43 -38 9 10Z',membrane,ink,3.6);
      if(n>=22){
        p('M-58 -90L-109 -55Q-99 -81 -58 -90ZM-56 -81L-63 -29 -81 -35Z',f.bone);
        line('M-51 -90Q-64 -59 -53 -6M-49 -94Q-71 -73 -86 -28M-49 -93L-26 -21',ink,3)
      }
      line('M5 8Q-45 -38 -48 -95Q-89 -99 -117 -53',ink,8);
      line('M5 8Q-45 -38 -48 -95Q-89 -99 -117 -53',n>=24?f.bone:f.skin,4);
      if(n>=24){
        at(-61,-77,1,-t*.65,()=>{
          for(let j=0;j<8;j++)at(0,0,1,Math.PI*j/4,()=>p('M-5 -14V-24H5V-14Z',f.bone,ink,2));
          oval(0,0,18,18,f.horn,ink,3);oval(0,0,11,11,f.shade,ink,2);oval(0,0,5,5,f.bone);
        })
      }
      if(n>=28){
        for(let j=0;j<3;j++)at(-100+j*24,-51+j*19,1,-.95,()=>{
          p('M-6 -23L-14 -4 0 15 11 -9Z',f.bone,ink,2.8)
        });
      }
      if(n>=30){
        p('M-62 -3L-86 -32 -111 -40 -123 -78 -88 -66 -92 -120 -47 -94 -22 -23Z','#863d2e',ink,3);
        line('M-114 -69L-57 -50 -84 -104 -23 -29M-60 -7L-64 -36 -99 -46','#ffae48',5)
      }
      if(n>=32){
        p('M-9 4L-83 -7 -63 -20 -121 -41 -76 -44 -116 -85 -75 -67 -92 -126 -42 -82Z',ice,ink,3.5);
        line('M-82 -104L-47 -50 -94 -73 -60 -40',white,4)
      }
      if(n>=38){
        p('M-20 1L-101 -15 -73 -25 -123 -53 -86 -55 -110 -105 -56 -83 -70 -132 -33 -91Z',brass,ink,3.5);
        line('M-99 -90L-60 -44 -84 -51 -38 -13','#fff7cd',6)
      }
      if(n===40){
        p('M-3 -8Q-72 -2 -132 -46L-93 -44 -137 -84 -95 -71 -105 -143Q-13 -103 -3 -8Z',gradient(-110,-10,white,'#ffecb6','#cd9040'),ink,3.5);
        line('M-93 -122L-32 -40 -102 -68 -53 -30 -96 -39',f.horn,4)
      }
    })
  }
  // Motifs are engraved in a single bronze clasp that grows into a shoulder plate.
  const glyphs=[
    'M-6 2Q-4 -1 0 2T6 2M0 -7V-2','M-6 4L-1 -5 5 4M0 -7L2 -9',
    'M4 5Q-6 6 -4 -6Q-2 3 4 5','M0 0L-5 -3 0 -7 5 -3 0 0V6',
    'M-6 4L0 -6 6 4Z','M-5 -5L-4 0 4 0 5 -5M0 -6V5',
    'M0 6L-5 -2 0 -7 5 -2ZM0 -2V5','M-5 -4L5 4M-5 4L5 -4M0 6V-7',
    'M-5 -4Q-4 9 0 4Q5 7 5 -4','M0 6L-5 0 -5 -5 5 -5 5 0Z',
    'M0 -7Q-8 -1 -4 3L4 3Q8 -1 0 -7M0 3V6','M0 -6V0L4 3M-5 3V-3',
    'M-5 -1L0 5 5 -1M0 5V-6M-3 -3H3','M-6 -2Q-5 -8 2 -5Q7 -3 2 2H-1V6',
    'M0 6Q-7 4 -2 -5L0 -1 3 -6Q8 3 0 6','M0 -7L5 -1 0 6 -5 -1Z',
    'M-6 3L-2 -3 0 1 3 -5 6 2','M0 -6L-4 3 0 0 4 3ZM0 2V6',
    'M1 -7L-4 0H2L-2 7 6 -2H1Z','M-6 0Q-3 -6 0 0T6 0Q3 -6 0 0T-6 0'
  ];
  function plate(f,i){
    if(i===0)return;
    at(-13,-44,.65+f.age*.62,-.14,()=>{
      if(i>=33){
        p('M-11 -9L-34 -11 -34 13 -25 22 17 20 24 6 13 -15Z',gradient(-15,20,f.bone,f.horn),ink,3);
        line('M-29 -2L-29 10M-22 -4L-22 11',ink,3)
      }
      if(i>=11){
        p('M-16 -5Q-30 6 -20 17L-8 22 3 12Z',f.mid,ink,2.8);
        line('M-19 6L-7 14',f.bone,2.2);
      }
      p('M-15 -9L0 -17 15 -9Q17 10 0 17Q-17 10 -15 -9Z',gradient(-17,15,'#fff0ae','#b38448','#6c4632'),ink,3);
      p('M-11 -6L0 -12 11 -6Q11 7 0 12Q-11 7 -11 -6Z',f.shade,ink,1.6);
      line(glyphs[i>>1],f.bone,2.2)
    })
  }
  function drawTail(f,t,g){
    at(-22,-34,1+.7*f.age,.105*Math.sin(t*5)+.22*f.age,()=>{
      const fill=gradient(-20,15,f.skin,f.mid,f.shade);
      for(let j=0;j<5;j++)spike(-13-j*8,-10+Math.sin(j*.86)*2,6+f.grow(1+j*4)*10-j*.9,-.73,5-j*.35,f);
      p('M3 16Q-36 19 -54 -14Q-58 -23 -49 -18Q-32 -6 -18 -11L5 -19',fill,ink,2.6);
      p('M-47 -12Q-33 1 -8 3Q-34 7 -47 -12',f.bone);
      if(g>0){
        at(-51,-15,.68+.23*g,.15,()=>{
          p('M8 -5L-6 -18 -7 -11 -24 -23 -16 -3 -21 1 3 6Z',f.horn,ink,2.8);
          p('M-20 -18L-6 -8 3 1 -13 -3Z',f.bone);
          if(f.n>=14){
            p('M-8 0L-25 13 -19 0 -35 -10 -10 -8Z',f.bone,ink,2.3);
            oval(-9,-5,6,6,f.shade,ink,1.8);
          }
          if(f.n>=18){
            for(let j=0;j<5;j++)spike(-11,-7,22,j*1.25,8,f);
            oval(-11,-7,14,14,f.horn,ink,2.3);oval(-11,-7,8,8,f.bone,ink);
          }
        })
      }
    });
  }
  // Numbered 1–40 like the HUD. Successive tiers reshape the existing parts.
  function crest(f,n,t){
    const bronze=gradient(-146,-85,'#fff0c1','#c28c4e','#6e492e');
    const steel=gradient(-140,-85,'#e1e9db','#70868a','#3e535a');
    const shell=n<15?bronze:steel;
    if(n>=2){
      const shape=n<4?0:n<8?1:n<13?2:n<19?3:n<27?4:5;
      const sail=[
        'M-17 -86Q-32 -116 -22 -121L-10 -114Q-5 -130 3 -122L20 -98 13 -85Z',
        'M-18 -81Q-45 -100 -38 -127L-26 -115Q-24 -133 -18 -136L-6 -117 -2 -132Q11 -122 20 -91Z',
        'M-18 -83L-45 -127 -15 -112 -29 -144 0 -120 9 -139 17 -92Z',
        'M-22 -83Q-39 -111 -55 -126L-29 -121 -39 -144 -7 -123 -15 -148Q8 -135 21 -94Z',
        'M-15 -84Q-51 -129 -67 -109Q-55 -154 -11 -130L-18 -144Q20 -133 20 -92Z',
        'M-25 -85Q-54 -103 -59 -139L-32 -122 -42 -153 -9 -127 -19 -155 18 -114 16 -92Z'
      ][shape];
      p(sail,gradient(-142,-92,n<13?'#e68449':f.bone,n<13?'#a23b25':f.mid,f.shade),ink,3.3);
      if(n>=4)line('M-21 -114L-8 -95 -10 -111 1 -99',f.bone,2.4);
    }
    if(n>=3){
      // Horns lengthen and branch without ever disappearing.
      const sweep=n<8?.81:n<17?.98:n<25?1.15:1.37;
      at(-11,-89,sweep,0,()=>{
        p('M5 8Q-29 9 -48 -37Q-26 -14 -1 -16Z',bronze,ink,3);
        p('M-2 -10L-27 -17Q-13 -2 0 0Z',f.bone);
        if(n>=12)line('M-16 -3L-10 -14M-23 -9L-19 -16',f.horn,2.2);
        if(n>=25)p('M-16 -13L-23 -40 -31 -32 -51 -60 -43 -32 -34 -19Z',f.bone,ink,2.4);
        if(n>=37)p('M-34 -21L-53 -25 -46 -31 -66 -51 -57 -32 -67 -27 -36 -13Z',bronze,ink,2.4);
      })
    }
    if(n>=9){
      p('M-19 -92L-44 -100 -53 -80 -49 -45 -12 -38 4 -57Z',f.mid,ink,3);
      line('M-42 -90L-26 -83M-47 -78L-26 -69M-46 -65L-24 -56M-44 -54L-30 -48',f.bone,4)
    }
    if(n>=11){
      p('M-11 -71L-50 -98 -42 -81 -62 -75 -41 -64 -54 -48 -18 -55Z',gradient(-98,-54,f.bone,f.mid,f.shade),ink,3);
      line('M-48 -75L-22 -70 -40 -60',f.bone,2);
    }
    if(n>=13){
      for(let j=0;j<3;j++)at(-14,-91,1,-1.47+j*.33,()=>{
        p('M-2 0Q-16 -26 -7 -40L1 -61Q15 -43 8 -31L1 -25 7 -26Q5 -15 -2 0Z',j===1?bronze:f.mid,ink,2.4);
        line('M-2 -2L1 -49',f.bone,2);
      });
    }
    if(n>=12){
      spike(48,-81,n>=29?41:26,.39,9,f);
      spike(34,-85,17,.03,6,f);
    }
    if(n>=16)spike(22,-96,n>=23?39:28,-.18,7.5,f);
    if(n>=20){
      p('M-4 -99Q7 -145 -39 -144Q-53 -146 -69 -130L-54 -132 -60 -119Q-22 -141 -15 -100Z',
        gradient(-145,-98,'#ce6944','#883c2c','#69202b'),ink,3)
    }
    if(n>=31){
      at(0,-95,1,0,()=>{
        for(let j=0;j<3;j++)at(j*9-6,-1,1,-.76+j*.4,()=>{
          p('M-9 -4L-11 -35 0 -59 8 -31 7 -5Z',shell,ink,2.8);
          p('M-8 -33L0 -55 -1 -13Z',white)
        })
      })
    }
    if(n>=39){
      glow(5,-141,57,'#ffda7a97');
      oval(5,-145+Math.sin(t*5)*3,44,9,null,'#fff5b9',4,-.14);
    }
  }
  function armor(f,n,t){
    const goldEdge=gradient(-131,-75,'#ffffcd','#d8a34d','#71422a');
    const steel=gradient(-114,-70,'#e7e1c0','#839595','#465760');
    if(n>=5){
      p('M-21 -88L-6 -93 -3 -85 -8 -77 -13 -78 -12 -69 -20 -74Z',f.bone);
      if(n<9)p('M-17 -80L-5 -70 8 -67 -6 -57 -13 -59 -5 -64 -19 -72Z',f.bone);
      line('M-13 -64L-2 -60M-16 -72L-8 -69',f.bone,2.6);
    }
    if(n>=7){
      p('M-26 -78Q-16 -107 14 -102L31 -94 22 -89Q-1 -97 -20 -72Z',goldEdge,ink,2.5);
      oval(-14,-87,6,6,f.horn,ink);oval(-15,-89,2,2,white);
    }
    if(n>=8){
      p('M-19 -93Q-34 -105 -22 -127Q-19 -103 1 -105Q22 -104 26 -125Q31 -99 0 -91Z',goldEdge,ink,2.8)
    }
    if(n>=10){
      p('M12 -94Q2 -107 11 -122Q21 -127 29 -115L23 -102 24 -93Z',goldEdge,ink,2.6);
      oval(19,-109,6,8,f.shade,ink,2);shine(18,-112,4.2)
    }
    if(n>=15){
      p('M-20 -71L-40 -81 -24 -84 -35 -105 -12 -96 3 -105 14 -94 -4 -88Z',steel,ink,2.5);
      p('M-29 -99L-12 -92 -20 -89Z',white);
    }
    if(n>=16){
      p('M-25 -78L-21 -98 8 -109 24 -98 36 -82 7 -88 -6 -76Z',steel,ink,3);
      line('M-16 -94L7 -103 23 -94',f.bone,2.3)
    }
    if(n>=19){
      p('M-31 -66Q-34 -114 -9 -119Q11 -123 25 -109L34 -89 2 -91 -7 -74 -8 -58 -27 -50Z',steel,ink,3);
      line('M-28 -86L-9 -82M-28 -77L-11 -74M-26 -68L-11 -66',ink,3.4);
      p('M-16 -117L0 -123 27 -110 39 -84 26 -86 9 -106Z',goldEdge,ink,2.5)
    }
    if(n>=23){
      oval(14,-76,14,13,'#ecba5336',ink,5);
      oval(14,-76,14,13,null,'#d7ad6a',3);oval(10,-81,4,2,white)
    }
    if(n>=25){
      p('M-25 -88L-33 -112 5 -130 34 -113 38 -88Q6 -108 -25 -88Z',gradient(-125,-90,'#874032','#321f2a'),ink,3);
      oval(5,-112,9,8,f.bone,ink,2);oval(2,-113,2,2,ink);oval(8,-113,2,2,ink);
      line('M-2 -103L11 -106M-2 -106L11 -103',f.bone,2)
    }
    if(n>=26){
      p('M10 -44L12 -25 18 -31 26 -15 36 -32 38 -24 47 -49Q21 -40 10 -44Z',steel,ink,2.8);
      line('M20 -40L26 -31 30 -38',f.bone,2)
    }
    if(n>=27){
      p('M-8 -98C-27 -123 -56 -111 -52 -88C-49 -64 -15 -69 -21 -91Q-25 -98 -32 -95Q-21 -88 -33 -83C-45 -80 -47 -104 -23 -96Z',goldEdge,ink,3);
      line('M-43 -102L-37 -96M-51 -92L-43 -91M-43 -76L-39 -83M-30 -76L-31 -82',f.horn,2)
    }
    if(n>=29){
      p('M28 -80L38 -92 58 -89 65 -74 59 -65 34 -63 26 -68Z',steel,ink,2.2);
      line('M36 -71L39 -81M44 -70L47 -81M52 -71L55 -80',ink,3);
    }
    if(n>=31){
      p('M-25 -82L-26 -103 0 -124 30 -111 37 -81 8 -91Z',steel,ink,2.8);
      p('M-5 -90L-10 -109 3 -125 14 -107 9 -94Z',f.bone,ink,2.2);
      p('M-6 -108L3 -118 6 -97Z',white)
    }
    if(n>=33){
      p('M-25 -83L35 -89 29 -66 -1 -65 -21 -69Z',ink,ink,3);
      line('M-16 -75L25 -79 20 -73','#f4bd55',4);shine(19,-79,7);
    }
    if(n>=34){
      p('M26 -80L54 -86 67 -81 69 -62 52 -48 43 -48 50 -64 28 -67Z',goldEdge,ink,3);
      line('M38 -73L57 -75 60 -68',ink,4)
    }
    if(n>=37){
      p('M-19 -80L-36 -112 -12 -105 3 -130 17 -110 36 -115 30 -86Z',goldEdge,ink,3);
      line('M-14 -91L0 -102 21 -94',f.bone,2.6);
      shine(4,-110,7+2*Math.cos(t*7))
    }
    if(n===40){
      p('M-25 -92L-40 -136 -15 -124 -3 -158 10 -130 33 -149 28 -96 4 -108Z',goldEdge,ink,3);
      p('M-13 -120L0 -138 11 -121 0 -110Z',f.shade,ink,2);
      shine(-1,-124,11)
    }
  }
  function head(f,lvl,t,leap,hurt){
    const a=f.age;
    // The brow lowers as the snout and jaw grow. The eye stays centred in the skull.
    at(0,0,1+.31*a,-.04*a,()=>{
      for(let j=0;j<4;j++)spike(-18+j*10,-81-13*Math.sin(.62+j*.72),12+f.grow(3+j*2)*15,-.74,9,f);
      crest(f,lvl+1,t);
      p('M-17 -56C-35 -78 -18 -104 10 -101Q30 -102 36 -86Q61 -89 62 -69Q65 -48 40 -46Q29 -38 3 -43Q-11 -45 -17 -56Z',
        gradient(-101,-43,f.skin,f.skin,f.mid,f.shade),ink,3.3);
      p('M-12 -63Q-5 -54 8 -58Q33 -53 60 -68Q61 -50 39 -48C22 -37 -11 -46 -12 -63Z',f.bone);
      line('M-15 -84Q-9 -96 8 -96','#ffffff91',3.3);
      oval(-12,-72,4,3.6,f.shade);oval(-5,-80,2.6,2.6,f.shade);
      oval(49,-76,2.2,3.2,ink);oval(56,-76,1.6,2.5,ink);
      oval(44,-82,6,1.8,'#ffffff96');
      if(hurt){
        line('M8 -83L21 -72M21 -83L8 -72',ink,4.2);
        line('M25 -55Q32 -61 41 -56',ink,3);
      }else{
        if(t%3.4>3.26 && !leap)line('M3 -74Q12 -81 24 -74',ink,3.6);
        else at(13,-77,1-.28*a,.03+a*.18,()=>{
          oval(0,0,12,15.2,white,ink,2.7,.12);
          oval(3,1,8.4,11,'#aa6727',ink,1.6);
          oval(4,-1,7-3*a,9,ink);
          oval(6,-5,3.6,3.7,'white');oval(0,3,1.75,1.8,white);
        },1-.54*a);
        at(13,-94+11*a,1+.28*a,.49*a,()=>line('M-9 0Q-2 -4 5 -2',ink,2.5+a*2));
        if(a<.26)oval(0,-63,6,3.7,'#eb9170');
        at(14,-60,1,-.06+a*.12,()=>{
          p('M-2 -1Q20 5 40 -3C34 12 8 16 -2 -1Z','#572433',ink,2.2);
          p('M11 8Q19 2 29 7Q22 12 11 8','#df7870');
          p('M4 1L9 6 12 2ZM27 2L31 6 33 0Z',white);
          if(lvl>=4)at(17,2,1,0,()=>p('M-3 0L1 6 4 0Z',white),.8+a*.47);
          if(lvl>=13)p('M-5 -1L4 22 9 1ZM28 0L33 17 36 -1Z',white,ink,1.8);
          line('M-4 2Q-4 -2 1 -3',ink,2.4);
        },1+.15*a)
      }
      if(a>.26)line('M-14 -65L-5 -62M-16 -71L-7 -67',f.bone,1.7);
      armor(f,lvl+1,t)
    });
  }
  function dino(x,y,size,stage,t,phase,air=0,state='run',elite=false){
    const lvl=2*stage+Number(elite),f=growth[lvl], a=f.age;
    const running=state==='run', leap=air>0, hurt=state==='hit';
    const z=leap?air/Nyd.JUMP:0;
    const breath=Math.sin(t*3.1), sway=running?Math.sin(phase):0;
    const bob=leap?0:running?Math.abs(sway)*3:breath*1.6;
    const tilt=hurt?-.36:leap?(z-.5)*.49:running?.045:0;
    at(x,y,size,0,()=>{
      if(lvl>=34){
        glow(0,-59,116,'#ffde8d88');
        oval(-13,-82,94,77,'#fff99421','#ffea95',4,.13);
        if(lvl>=35){
          oval(-13,-82,104,86,null,'#fff6b8',3,-.17);
          for(let j=0;j<6;j++)shine(-13+104*Math.cos(t+j*1.047),-82+86*Math.sin(t+j*1.047),9,gold)
        }
      }
      if(!leap&&!hurt)foot(f,11+a*6-sway*13,-2-Math.max(0,-Math.cos(phase))*Number(running)*9,.26*sway,true);
      c.save();c.translate(0,-42-bob-a*12);c.rotate(tilt);c.translate(0,42);
      if(leap||hurt)foot(f,8,-7,-.55,true);
      drawTail(f,t,f.grow(3,23));
      if(lvl>=5){
        const fin=lvl>=14?1.26:1;
        at(-33,-45,fin,0,()=>{
          p('M7 0L-20 -4 -49 -43 -28 -32 -37 -65 -12 -45 -12 -70 8 -24Z',
            gradient(-65,0,lvl>=14?'#e1f3eb':f.bone,f.mid,f.shade),ink,3);
          line('M-32 -54L-14 -19 -15 -35',f.bone,2.5);
          if(lvl>=14)p('M-11 -22L-51 -72 -17 -54 -15 -90 2 -56Z',gradient(-84,-29,white,'#8fb4b6'),ink,2.6);
        });
      }
      for(let j=0;j<3;j++)spike(-33+7*j,-48-6*j,11+14*a,-.65,8,f);
      const torso=gradient(-60,-14,f.skin,f.mid,f.shade);
      at(-4,-36,1+.52*a,0,()=>{
        p('M-33 -9Q-24 -29 -2 -25Q25 -26 28 -6C33 25 -6 28 -25 14Q-33 9 -34 3',torso,ink,3);
        p('M9 -16Q4 11 -15 16C0 22 23 18 26 3Q27 -6 22 -17Z',f.bone);
        oval(-19,-5,5,4,f.shade);oval(-28,0,3,2.8,f.shade);
      },1+.23*a);
      at(-14,-56,1,-.07+Math.sin(t*7)*.09,()=>{
        p('M4 -2Q-22 -8 -31 5T-55 13L-45 18 -46 23Q-30 24 -22 15T4 7Z','#862c29',ink,2.6);
        p('M0 -2C-22 -16 -31 4 -58 -13L-53 -1 -59 5C-34 16 -23 -3 2 9Z','#be5031',ink,2.8);
        line('M-47 -4Q-39 1 -27 -2','#ffad54',2.8);
      });
      p('M-19 -59Q-4 -64 20 -55Q27 -49 21 -44Q10 -38 -19 -46Q-26 -52 -19 -59Z',gradient(-62,-40,'#ed9963','#be5031','#762b2a'),ink,3);
      at(2+12*a,-37,1+.35*a,leap?-.73:sway*.23,()=>{
        p('M-6 0Q-2 11 8 9Q13 11 14 6Q21 4 15 -2Q9 -5 4 -5',torso,ink,2.8);
        line('M11 3L14 6',ink,1.5);
        if(lvl>=3)at(13,0,.3+.6*a,0,()=>p('M-3 -3Q9 -3 10 5L3 4Q6 9 3 12L-3 7Z',f.bone,ink,1.7))
      });
      if(leap||hurt)foot(f,-20,-13,.72,false);
      c.save();c.translate(14*a,-58);c.rotate(running?Math.sin(phase*2)*.027:breath*.033);c.translate(0,58);
      head(f,lvl,t,leap,hurt);
      c.restore();
      backWing(f,t,leap);
      plate(f,lvl);c.restore();
      if(!leap&&!hurt)foot(f,-13-a*7+sway*15,-Math.max(0,Math.cos(phase))*Number(running)*12,-sway*.32,false);
      if(lvl===39){shine(-43,-91,6+breath*3);shine(50,-28,6-breath*3)}
    });
  }
  return {set,gradient,p,line,oval,at,shine,glow,shadow,gem,fruit,egg,dino,ink,gold,white};
})();
