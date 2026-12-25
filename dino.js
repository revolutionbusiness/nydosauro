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
  // Each joint grows from its own pivot. The skull, pupil, back and legs share
  // one continuous age, even while a headpiece or a wing is changing shape.
  function sprout(f,n){return clamp(f.age*39+2-n)}
  function pivot(x,y,s,draw,sy=s){
    if(s<.001||sy<.001)return;
    if(s===1&&sy===1){draw();return}
    c.save();c.translate(x,y);c.scale(s,sy);c.translate(-x,-y);
    draw();c.restore()
  }
  function joint(f,x,y,groups,draw){
    if(!f.motion){draw(f.n);return}
    const {from,mix}=f.motion;
    if(!groups.includes(from+1)){draw(f.n);return}
    const amount=mix<.5?1-2*mix:2*mix-1;
    pivot(x,y,Math.sqrt(amount),()=>draw(mix<.5?from:from+1),amount)
  }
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
      if(f.n>=17)pivot(0,-11,sprout(f,17),()=>p('M-14 -22L0 -29 10 -24 7 -9 -12 -9Z',gradient(-28,-9,f.bone,f.horn),ink,2.1));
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
    const amount=.7*sprout(f,21)+.17*sprout(f,22)+.08*sprout(f,24)+.05*sprout(f,30);
    if(amount<.001)return;
    at(-27,-50,amount,flap+.02,()=>{
      if(n>=36){
        // The second wing projects distinctly below the main membrane.
        pivot(-16,-23,sprout(f,36),()=>{
          p('M-16 -23Q-50 37 -118 -3L-78 -17 -119 -32 -23 -53Z',
            n>=38?brass:ice,ink,3.8);
          line('M-89 -5L-34 -21',white,3)
        })
      }
      const fold=f.motion&&[28,30,32,38,40].includes(f.motion.from+1)?Math.sin(f.motion.mix*Math.PI):0;
      pivot(0,0,1-.19*fold,()=>{
      if(n<28){
        const membrane=gradient(-88,0,f.skin,f.mid,f.shade);
        p('M9 10Q-36 -16 -53 -4Q-62 -32 -86 -28Q-88 -52 -118 -53Q-91 -99 -48 -95Q-43 -38 9 10Z',membrane,ink,3.6);
        if(n>=22){
          p('M-58 -90L-109 -55Q-99 -81 -58 -90ZM-56 -81L-63 -29 -81 -35Z',f.bone);
          line('M-51 -90Q-64 -59 -53 -6M-49 -94Q-71 -73 -86 -28M-49 -93L-26 -21',ink,3)
        }
        line('M5 8Q-45 -38 -48 -95Q-89 -99 -117 -53',ink,7);
        line('M5 8Q-45 -38 -48 -95Q-89 -99 -117 -53',n>=24?f.bone:f.skin,3);
        if(n>=24){
          at(-61,-77,Math.max(.001,sprout(f,24)),-t*.65,()=>{
            for(let j=0;j<8;j++)at(0,0,1,Math.PI*j/4,()=>p('M-5 -14V-24H5V-14Z',f.bone,ink,2));
            oval(0,0,18,18,f.horn,ink,3);oval(0,0,11,11,f.shade,ink,2);oval(0,0,5,5,f.bone)
          })
        }
      }else if(n<30){
        p('M4 5L-64 0 -57 -14 -98 -27 -83 -40 -123 -65Q-91 -100 -51 -103Z',
          gradient(-99,0,f.mid,f.shade),ink,3.4);
        line('M-111 -66L-61 -92 -50 -46 -78 -53 -39 -25',f.bone,5);
      }else if(n<32){
        p('M1 4L-83 -9 -62 -22 -117 -41 -76 -44 -116 -85 -75 -67 -92 -126 -42 -82Z','#783c2f',ink,3.6);
        line('M-98 -71L-57 -50 -84 -104 -23 -29M-60 -7L-64 -36 -93 -41','#ffae48',5)
      }else if(n<38){
        p('M-9 4L-83 -7 -63 -20 -121 -41 -76 -44 -116 -85 -75 -67 -92 -126 -42 -82Z',ice,ink,3.5);
        line('M-82 -104L-47 -50 -94 -73 -60 -40',white,4)
      }else if(n<40){
        p('M-20 1L-101 -15 -73 -25 -123 -53 -86 -55 -110 -105 -56 -83 -70 -132 -33 -91Z',brass,ink,3.5);
        line('M-99 -90L-60 -44 -84 -51 -38 -13','#fff7cd',6)
      }else{
        p('M-3 -8Q-72 -2 -132 -46L-93 -44 -137 -84 -95 -71 -105 -143Q-13 -103 -3 -8Z',gradient(-110,-10,white,'#ffecb6','#cd9040'),ink,3.5);
        line('M-93 -122L-32 -40 -102 -68 -53 -30 -96 -39',f.horn,4)
      }
      },1-.54*fold)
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
    at(-13,-44,(.65+f.age*.62)*sprout(f,2),-.14,()=>{
      p('M-15 -9L0 -17 15 -9Q17 10 0 17Q-17 10 -15 -9Z',gradient(-17,15,'#fff0ae','#b38448','#6c4632'),ink,3);
      p('M-11 -6L0 -12 11 -6Q11 7 0 12Q-11 7 -11 -6Z',f.shade,ink,1.6);
      line(glyphs[i>>1],f.bone,2.2)
    })
  }
  function drawTail(f,t,g){
    at(-22,-34,1+.7*f.age,.105*Math.sin(t*5)+.22*f.age,()=>{
      const fill=gradient(-20,15,f.skin,f.mid,f.shade);
      p('M3 16Q-36 19 -54 -14Q-58 -23 -49 -18Q-32 -6 -18 -11L5 -19',fill,ink,2.6);
      p('M-47 -12Q-33 1 -8 3Q-34 7 -47 -12',f.bone);
      if(g>0&&f.n<=20){
        at(-51,-15,(.68+.23*g)*sprout(f,3)*(1-sprout(f,21)),.15,()=>{
          if(f.n<18){
          p('M8 -5L-6 -18 -7 -11 -24 -23 -16 -3 -21 1 3 6Z',f.horn,ink,2.8);
          p('M-20 -18L-6 -8 3 1 -13 -3Z',f.bone);
          if(f.n>=14){
            p('M-8 0L-25 13 -19 0 -35 -10 -10 -8Z',f.bone,ink,2.3);
            oval(-9,-5,6,6,f.shade,ink,1.8);
          }
          }else{
            for(let j=0;j<5;j++)spike(-11,-7,22,j*1.25,8,f);
            oval(-11,-7,14,14,f.horn,ink,2.3);oval(-11,-7,8,8,f.bone,ink);
          }
        })
      }
    });
  }
  // One silhouette per head slot. Pieces either sit behind the skull or end
  // on the brow line. The pupil and smile always stay unobstructed.
  function crest(f,n,t){
    const metal=gradient(-144,-82,'#fff0c1','#ca9654','#885431');
    const steel=gradient(-145,-83,'#e1f4ec','#7eafb7','#416379');
    const red=gradient(-135,-90,'#e68146','#aa462b','#702e30');
    const antler='M-10 -81Q-42 -86 -53 -125Q-33 -104 -7 -103Z';
    if(n===1){
      for(let j=0;j<3;j++)spike(-18+j*10,-81-13*Math.sin(.62+j*.72),12,-.74,9,f);
    }else if(n<=8){
      if(n>=3){
        pivot(-10,-94,sprout(f,3),()=>{
          p(antler,metal,ink,3);
          line('M-42 -111Q-34 -99 -18 -95',f.bone,2.4)
        })
      }
      p(n<4?'M-14 -88Q-29 -115 -22 -121L-10 -114Q-5 -130 3 -122L20 -98 13 -85Z':
        'M-12 -90L-26 -131 -6 -115 -3 -133Q15 -119 20 -95Z',red,ink,3);
    }else if(n<=10){
      p('M-8 -44L-49 -43 -39 -93Q-30 -117 5 -113Q29 -109 32 -92L-3 -86Z',f.shade,ink,3);
      line('M-36 -91L-19 -88M-39 -79L-17 -76M-41 -67L-13 -64M-43 -55L-11 -52',f.bone,4.7);
      if(n===10){
        pivot(3,-106,sprout(f,10),()=>{
          oval(3,-118,20,20,metal,ink,3);
          oval(3,-118,13,13,'#c96936',ink,2.3);shine(3,-118,8,f.bone)
        })
      }
    }else if(n<=12){
      p('M15 -87Q-6 -121 -43 -124L-34 -106 -55 -103 -36 -86 -52 -78 -18 -61Z',
        gradient(-119,-56,f.bone,f.skin,f.mid),ink,3);
      line('M-31 -113L-13 -95M-43 -99L-20 -89M-40 -79L-20 -78',f.shade,2.3);
      if(n===12){spike(45,-80,32*sprout(f,12),.35,9,f);spike(32,-83,18*sprout(f,12),.05,6,f)}
    }else if(n<=14){
      for(let j=0;j<4;j++)at(-14+8*j,-89,1,-1.25+j*.36,()=>{
        p('M-1 5Q-16 -23 -6 -41L0 -54Q16 -39 7 -21Q5 -8 -1 5Z',j===1?metal:f.mid,ink,2.2);
        line('M0 -9L0 -41',f.bone,2)
      });
    }else if(n<=16){
      p('M-25 -78L-45 -117 -28 -110 -24 -143 -7 -119 11 -140 20 -96Z',steel,ink,3);
      p('M-24 -137L-21 -106 -11 -117ZM10 -133L0 -109 13 -113Z',white)
    }else if(n<=18){
      p('M-16 -88Q-42 -80 -52 -116Q-30 -101 -17 -104Z',metal,ink,2.6);
      p('M-19 -98Q-25 -126 -11 -121Q-1 -114 11 -121Q23 -124 26 -97Z',
        gradient(-124,-96,'#cc8c54','#673e34'),ink,3);
      line('M-17 -104L23 -105','#3d3031',6)
    }else if(n<=22){
      if(n>=20)pivot(0,-108,sprout(f,20),()=>p('M6 -110Q5 -147 -43 -144L-60 -122 -42 -127 -45 -117Q-20 -131 -8 -105Z',red,ink,3));
    }else if(n<=24){
      p('M-17 -89Q-23 -131 6 -125Q27 -122 28 -90Z',metal,ink,3);
      line('M-18 -109L28 -113',f.shade,7)
    }else if(n<=26){
      p(antler,metal,ink,2.6)
    }else if(n<=28){
      p('M-17 -85Q-15 -131 18 -117L27 -91Z',f.mid,ink,2.6);
      line('M-11 -105Q-3 -114 6 -113',f.bone,2.4)
    }else if(n<=30){
      p('M-15 -78Q-48 -84 -54 -139Q-34 -112 -10 -108ZM7 -94Q-9 -115 2 -138L24 -95Z',metal,ink,3);
      spike(43,-81,24,.29,8,f)
    }else if(n<=32){
      p('M-18 -82L-43 -112 -31 -122 -19 -112 -20 -139 -6 -150 5 -125 16 -137 27 -128 16 -94Z',steel,ink,3);
      p('M-17 -137L-5 -143 -4 -115ZM6 -120L17 -132 13 -110ZM-38 -111L-32 -118 -22 -101Z',white)
    }else if(n<=34){
      p('M-16 -88L-49 -125 -31 -123 -17 -114 -29 -137 -4 -130 19 -94Z',steel,ink,3);
      line('M-35 -119L-9 -98M-16 -129L3 -106','#ffdf94',3);
    }else if(n<=36){
      p('M-16 -81Q-50 -86 -55 -137L-28 -117 -15 -137Q-12 -114 14 -107L18 -90Z',metal,ink,3);
      line('M-44 -120L-26 -105 -19 -112',f.bone,2.7);
    }else if(n<=38){
      p('M-16 -85L-54 -111 -34 -110 -56 -145 -13 -123 -25 -122 10 -95Z',metal,ink,3);
      line('M-38 -130L-25 -114 -35 -114 -14 -99','#fff2ab',3)
    }
  }
  function armor(f,n,t){
    const bronze=gradient(-129,-85,'#fff0bd','#d2a460','#815432');
    const steel=gradient(-119,-74,'#e6f4f4','#879aa5','#475967');
    if(n===5||n===6){
      p('M-18 -88L-6 -92 -12 -80 -4 -72 -17 -74 -7 -64 -14 -62Q-28 -72 -18 -88Z',f.bone);
    }else if(n===7||n===8){
      p('M-24 -78Q-15 -108 15 -102L29 -93 20 -89Q-1 -96 -20 -71Z',bronze,ink,2.7);
      if(n===7){
        p('M-22 -83Q-41 -76 -44 -54L-30 -62 -31 -52Q-16 -59 -13 -75Z','#a64127',ink,2);
        oval(-13,-87,9,9,f.horn,ink,2);shine(-14,-89,5)
      }else p('M-19 -94Q-35 -105 -24 -131Q-17 -102 1 -105Q22 -104 27 -128Q32 -100 0 -89Z',bronze,ink,2.8)
    }else if(n<=10&&n>=9){
      p('M-34 -87Q-21 -114 8 -109L31 -94 22 -91Q0 -102 -24 -75Z',bronze,ink,2.6);
      p('M-6 -100L2 -110 9 -100 2 -91Z',f.shade,ink,2)
    }else if(n===13||n===14){
      line('M-19 -86Q-4 -99 23 -94',ink,9);line('M-19 -86Q-4 -99 23 -94',f.bone,4);
      oval(-12,-88,7,7,f.horn,ink,2)
    }else if(n===16){
      p('M-25 -72L-23 -98 8 -109 24 -98 34 -86 7 -89 -9 -78Z',steel,ink,3);
      line('M-16 -94L7 -103 23 -94',f.bone,2.3)
    }else if(n===17||n===18){
      p('M-40 -104Q-22 -95 8 -99Q29 -102 40 -103Q33 -86 -8 -91Q-38 -88 -40 -104Z',bronze,ink,3);
      shine(4,-102,8)
    }else if(n>=19&&n<=22){
      p('M-28 -65Q-34 -115 -8 -118Q20 -124 32 -90L0 -92 -9 -72 -10 -59 -25 -54Z',steel,ink,3);
      line('M-24 -82L-12 -80M-24 -74L-12 -72M-23 -66L-12 -65',ink,2.5);
      p('M-13 -117L2 -121 24 -109 36 -87 25 -90 9 -104Z',bronze,ink,2)
    }else if(n===23||n===24){
      p('M-26 -76L-28 -104 30 -110 32 -93 -10 -84 -13 -70Z',f.horn,ink,2.8);
      for(const x of [-10,14]){
        oval(x,-99,12,12,bronze,ink,2.6);oval(x,-99,8,8,f.shade,ink,1.8);
        oval(x-2,-102,3,2,white)
      }
    }else if(n===25||n===26){
      p('M-26 -78L-38 -113Q-24 -102 -9 -118Q8 -137 24 -115L39 -109 31 -88Q5 -101 -26 -78Z',f.shade,ink,3);
      line('M-33 -108L-24 -85Q-5 -100 30 -92L36 -105',f.bone,2.8);
      oval(5,-111,9,8,f.bone,ink,2);oval(2,-112,2,2,ink);oval(8,-112,2,2,ink);
      line('M-2 -102L11 -105M-2 -105L11 -102',f.bone,2)
    }else if(n===27||n===28){
      p('M0 -92C-14 -133 -62 -119 -54 -83C-48 -54 -7 -61 -13 -88Q-19 -104 -35 -91Q-23 -90 -30 -80C-49 -74 -40 -119 -12 -90Z',bronze,ink,3);
      line('M-43 -109L-37 -101M-51 -90L-40 -90M-40 -70L-37 -79',f.horn,2.5)
    }else if(n===29||n===30){
      p('M-18 -72L-23 -96 -7 -113 12 -109 29 -85 6 -92 -5 -79Z',gradient(-110,-74,'#9b5b39','#4c3a36'),ink,3);
      line('M-14 -81L-10 -97 5 -102 16 -94','#ffac54',3.3)
    }else if(n===31||n===32){
      p('M-24 -81L-19 -100 3 -109 30 -91 8 -92 -12 -78Z',steel,ink,2.5);
      p('M-12 -99L-3 -110 7 -102 -5 -92Z','#fff2c7',ink,2)
    }else if(n===33||n===34){
      p('M-25 -86L32 -91 29 -83 3 -86 -4 -67 -22 -63Z',steel,ink,3);
      line('M-17 -74L-8 -78',f.bone,4);
      oval(14,-76,11,9,'#fece5b36','#141f30',2.4);
      if(n===34){
        p('M26 -80L53 -87 65 -81 66 -68 43 -65 29 -69Z',bronze,ink,2.6);
        line('M42 -72L46 -79M52 -72L56 -79',ink,2.7)
      }
    }else if(n===35||n===36){
      p('M-23 -74L-25 -98 3 -112 27 -93 10 -94 -2 -85Z',steel,ink,3);
      oval(-10,-94,8,8,f.shade,ink,2);shine(-10,-94,7,f.bone)
    }else if(n>=37){
      if(n>=39)oval(4,-132-17*sprout(f,39)-20*sprout(f,40)+2*Math.sin(t*5),39*sprout(f,39),6.2*sprout(f,39),null,'#fff2ad',4,-.055);
      p(n===40?'M-23 -86L-36 -135 -10 -119 1 -152 13 -121 36 -137 28 -91 4 -98Z':
        'M-19 -85L-28 -119 -9 -108 3 -131 17 -110 32 -117 28 -91 4 -98Z',bronze,ink,3);
      if(n===40){
        p('M-8 -114L1 -134 12 -115 1 -104Z',f.shade,ink,2);
        shine(0,-118,9);
      }else shine(3,-108,7+2*Math.cos(t*7))
    }
    if(n>=26&&n<=30)p('M13 -43L21 -32 23 -38 30 -25 44 -47Q25 -41 13 -43Z',steel,ink,2.4);
  }
  function head(f,lvl,t,leap,hurt){
    const a=f.age;
    // The brow lowers as the snout and jaw grow. The eye stays centred in the skull.
    at(0,0,1+.31*a,-.04*a,()=>{
      for(let j=0;j<4;j++)spike(-18+j*10,-81-13*Math.sin(.62+j*.72),12+f.grow(3+j*2)*15,-.74,9,f);
      joint(f,0,-94,[2,9,11,13,15,17,19,23,25,27,29,31,33,35,37,39],n=>crest(f,n,t));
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
          if(lvl>=13)pivot(0,0,1,()=>p('M-5 -1L4 22 9 1ZM28 0L33 17 36 -1Z',white,ink,1.8),sprout(f,14));
          line('M-4 2Q-4 -2 1 -3',ink,2.4);
        },1+.15*a)
      }
      if(a>.26 && lvl<18)line('M-14 -65L-5 -62M-16 -71L-7 -67',f.bone,1.7);
      joint(f,0,-92,[5,7,8,9,11,13,15,16,17,19,23,25,27,29,31,33,35,37],n=>armor(f,n,t))
    });
  }
  function dino(x,y,size,stage,t,phase,air=0,state='run',elite=false,ageLevel=2*stage+Number(elite)){
    const from=Math.floor(ageLevel),mix=ageLevel-from;
    const lvl=mix?from+1:from,f=mix?anatomy(ageLevel):growth[lvl],a=f.age;
    if(mix){
      f.n=lvl+1;f.motion={from:from+1,mix};
      if([18,28,30,32,38,40].includes(f.n)&&mix<.5)f.n--;
    }
    const running=state==='run', leap=air>0, hurt=state==='hit';
    const z=leap?air/Nyd.JUMP:0;
    const breath=Math.sin(t*3.1), sway=running?Math.sin(phase):0;
    const bob=leap?0:running?Math.abs(sway)*3:breath*1.6;
    const tilt=hurt?-.36:leap?(z-.5)*.49:running?.045:0;
    at(x,y,size,0,()=>{
      if(lvl>=34&&lvl<38){
        glow(-13,-96,96,'#ffde8d88');
        oval(-13,-92,94,77,'#fff99421','#ffea95',4,.13);
        if(lvl>=35)for(let j=0;j<4;j++)shine(-13+98*Math.cos(t+j*1.57),-92+78*Math.sin(t+j*1.57),8,gold)
      }
      if(!leap&&!hurt)foot(f,11+a*6-sway*13,-2-Math.max(0,-Math.cos(phase))*Number(running)*9,.26*sway,true);
      c.save();c.translate(0,-42-bob-a*12);c.rotate(tilt);c.translate(0,42);
      if(leap||hurt)foot(f,8,-7,-.55,true);
      drawTail(f,t,f.grow(3,23));
      const sail=sprout(f,6)*(1-sprout(f,21));
      if(sail>.001){
        at(-31,-47,sail,0,()=>{
          p('M4 0L-20 -4 -46 -38 -25 -32 -32 -56 -12 -41 -8 -55 8 -24Z',
            gradient(-60,0,lvl>=14?'#dcebf0':f.bone,f.mid,f.shade),ink,3);
          line('M-24 -42L-14 -22',f.bone,2.5)
        });
      }
      const torso=gradient(-60,-14,f.skin,f.mid,f.shade);
      at(-4,-36,1+.52*a,0,()=>{
        p('M-33 -9Q-24 -29 -2 -25Q25 -26 28 -6C33 25 -6 28 -25 14Q-33 9 -34 3',torso,ink,3);
        p('M9 -16Q4 11 -15 16C0 22 23 18 26 3Q27 -6 22 -17Z',f.bone);
        oval(-19,-5,5,4,f.shade);oval(-28,0,3,2.8,f.shade);
      },1+.23*a);
      if(ageLevel<20)at(-14,-56,1-sprout(f,21),-.07+Math.sin(t*7)*.09,()=>{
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
