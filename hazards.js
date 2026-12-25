/* Each encounter is drawn from its live collision pose and time to contact. */
const Hazards=(()=>{
  const {p,at,line,gradient,oval,shadow,glow,shine,ink,white,gold}=Art;
  const tau=Math.PI*2;
  const unit=x=>Math.max(0,Math.min(1,x));
  const steel=()=>gradient(-58,0,'#e9fffc','#7ca2c8','#424d6c');
  const lava=()=>gradient(-80,0,'#fff78a','#ff8734','#e83624');
  function gear(x,y,s,angle,color){
    at(x,y,s,angle,()=>{
      for(let j=0;j<8;j++)at(0,0,1,j*tau/8,()=>p('M-6 -19L-5 -28H5L7 -18Z',color,ink,2));
      oval(0,0,21,21,color,ink,2.5);
      oval(0,0,13,13,'#3e4966',ink,2);
      oval(0,0,6,6,gold,ink,2);
      line('M-11 -12L-7 -16',white,2)
    })
  }
  function warning(x,y,left){
    const s=unit((1.09-left)*8)*unit((left-.35)*7);
    if(!s)return;
    at(x,y+5*Math.sin(16*left),s,0,()=>{
      line('M-14 -14L0 -5 14 -14M-14 0L0 10 14 0',ink,10);
      line('M-14 -14L0 -5 14 -14M-14 0L0 10 14 0',white,7);
      line('M-14 -14L0 -5 14 -14M-14 0L0 10 14 0','#ff4732',4)
    })
  }
  function projectile(ob,q,px,floor,left,t){
    if(left>1.12)return;
    const fire=ob.type==='fireball',elapsed=q.flight-left;
    const sy=floor-(fire?152:88);
    const scale=unit((1.12-left)*6)*unit((left-.25)*5);
    if(scale)at(px+423,sy-120*(1-scale),scale,0,()=>{
      if(fire){
        p('M-21 -10L-31 -37 -5 -26 11 -52 20 -29 56 -37 39 -5 48 15 13 38 -18 31 -32 15Z',
          gradient(-44,32,'#de6940','#673c5c','#291f3f'),ink,4);
        p('M-17 -25L8 -14 30 -22 14 -5 -10 -10Z',gold,ink,2);
        p('M-20 1L11 7 28 4 15 20 -9 23 -24 14Z','#ff542b',ink,2);
        line('M-13 9L12 14','#fff18e',5)
      }else{
        p('M-32 -19H-13Q35 -38 40 -1Q36 32 -14 19H-32Z',steel(),ink,4);
        p('M-37 -24H-23V24H-37ZM5 -22H14V22H5Z',gold,ink,3);
        oval(12,21,17,17,'#9b5335',ink,3);oval(12,21,7,7,gold,ink,3);
        line('M28 -17Q42 -42 50 -30',ink,5);shine(50,-30,10,gold);
        p('M-45 33L-33 45H37L54 33Z','#934834',ink,3)
      }
      if(elapsed<0)glow(-36,0,46+10*Math.cos(t*22),'#ffe554ef');
      else if(elapsed<.23){
        for(let i=0;i<6;i++)oval(-35-elapsed*115,-24+i*10,(.24-elapsed)*64,(.24-elapsed)*55,fire?'#ffcd52':white)
      }
    });
    if(elapsed<0)return;
    shadow(px+q.x,floor,30);
    at(px+q.x,floor-q.y-q.h/2,1,0,()=>{
      if(fire){
        p('M-1 -22L45 -26 33 -13 71 -5 38 3 55 18 2 22Z','#ff4221',ink,2.7);
        p('M-7 -13L35 -17 23 -5 54 -4 33 8 7 14Z',gold);
        oval(0,0,23,23,gradient(-19,22,'#fff894','#ff9d02','#fd2620'),ink,3);
        p('M-14 8Q-26 -13 14 -15Q2 -9 8 4L-1 0Q-2 14 -14 8Z',white)
      }else{
        oval(0,0,24,24,gradient(-24,17,'#abc8ea','#3c4166','#211b34'),ink,3);
        oval(-9,-12,7,4,white,null,0,-.55);
        at(0,0,1,t*9,()=>{line('M-4 -1L10 11M-4 11L10 -1',gold,4)})
      }
    })
  }
  // Real interruptions in the ground. The terrain is clipped to the two lips.
  function gap(ob,q,left,t){
    const fall=unit((.76-left)/(q.strong?.39:.49)+.018*((ob.variant||0)%5-2));
    const w=ob.w;
    const ice=ob.type==='floe',sand=ob.type==='quicksand',candy=ob.type==='toffee';
    if(ice||sand||candy){
      const light=ice?'#d8fffe':sand?'#fff5a8':'#fff1c8';
      const mid=ice?'#74e8ff':sand?'#ffcb55':'#f99948';
      const dark=ice?'#3385cd':sand?'#b46c37':'#a94144';
      at(0,0,w/75,0,()=>{
        p('M-75 42Q-43 28 -12 43T75 39V190H-75Z',gradient(36,187,mid,dark,'#112543'));
        if(sand){
          for(let j=0;j<4;j++){
            const phase=(j/4+t*1.3)%1;
            oval(0,48+52*phase,65*(1-phase)+4,10*(1-phase),null,light,2.7)
          }
        }
        if(candy){
          for(let j=-2;j<=2;j++){
            const drop=fall*fall*(111+20*Math.sin(j));
            at(j*28,0,1,0,()=>{
              line('M-11 0Q0 68 11 0','#f68237',8+3*Math.sin(t*9+j));
              oval(-6,13+drop*.39,4,7,'#fff08c')
            },.24+drop/96)
          }
        }
        for(const d of [-1,1])at(d*75,0,-d,0,()=>{
          if(ice){
            p('M0 0L18 11 10 42 5 29 0 46Z',light,ink,2);
            for(let j=0;j<4;j++)at(21+j*12,32+fall*(20+j*17),.7,fall*j,()=>p('M-7 -3L5 -12 2 9Z',light,ink,2))
          }
          if(candy){
            line('M0 20V-27',ink,13);line('M0 20V-27',white,9);
            line('M-3 -19L3 -22M-3 -7L3 -10M-3 5L3 2','#ec3263',5)
          }
        },1);
        const count=ice?4:sand?3:5;
        for(let j=0;j<count;j++){
          const midX=150*((j+.5)/count-.5),k=Math.max(0,fall-.12*Math.abs(midX)/30);
          const drop=ice?245*k*k:sand?106*k:145*k*k;
          at(midX,drop,150/(count*40),k*Math.sin(j*4+1)*(sand?.4:1.55),()=>{
            p('M-20 0L-17 -6H17L20 0 19 13 8 20 -16 16Z',ice?mid:candy?'#ec5d89':dark,ink,2.7);
            line('M-16 -2H16',light,6);
            if(ice)line('M-9 -5L-2 5 -9 7 1 17','#226698',2);
            if(candy)line('M-9 -2L-3 -2M9 -2L14 -2','#ff5379',5)
          },1)
        }
      });
      return
    }
    if(ob.type==='trapdoor'){
      for(const d of [-1,1]){
        gear(d*34,75,1.3,d*t*4,'#ed9236');
        at(d*w,0,-d,0,()=>{
          at(0,0,1,fall*1.52,()=>{
            p('M0 -6H75V13H0Z',steel(),ink,3);
            for(let j=0;j<4;j++)at(15+j*16,0,1,0,()=>line('M0 0L-7 12',gold,5))
          });
          gear(0,3,.54,fall*3,'#ffb438')
        },1)
      }
      return
    }
    oval(0,53,80,54,'#23134b','#4ffbff',5);
    for(let i=0;i<4;i++){
      const s=(t*.9+i/4)%1;
      oval(0,53,78*s,48*s,null,i%2?'#b473ff':'#76ffef',3,Math.sin(t*4)*.23)
    }
    for(let j=-3;j<=3;j++){
      const angle=fall*2.5;
      at(j*23*(1-fall)*Math.cos(angle),52*fall+j*21*Math.sin(angle)*(1-fall),1-.91*fall,angle+j*fall,()=>{
        p('M-11 0L-5 -5H11L9 16 -9 21Z','#6e4adb','#abffff',2.5)
      })
    }
    for(const d of [-1,1])at(d*w,0,d,0,()=>{
      p('M-6 28L-9 -32 2 -49 13 17Z','#793af4',ink,3);
      line('M-4 9L-4 -26 2 -40','#9effff',4);shine(2,-39,8,white)
    },1)
  }

  function rock(moon,t){
    const dark=moon?'#57468f':'#884335',edge=moon?'#bbadff':'#ffb567';
    p('M-34 -11L-15 -34 12 -36 32 -17 36 7 11 34 -17 30 -35 11Z',
      gradient(-32,26,edge,dark,'#37294c'),ink,3.8);
    p('M-29 -12L-14 -30 11 -32 23 -18 -3 -20 -10 -10Z',edge);
    if(moon){
      p('M12 -19C-28 -29 -31 25 12 19Q-10 5 12 -19Z','#ffffa8',ink,2.4);
      shine(19,1,7+2*Math.cos(t*9))
    }else{
      line('M-18 29L-9 10 5 0 0 -19M5 0L23 4','#492945',4);
      line('M8 -24L18 -20',white,3)
    }
  }
  function hazard(ob,q,left,t){
    const {open:a,strong:hard}=q;
    const pulse=Math.sin(t*9+ob.seed);
    const lift=.21+.79*a;
    shadow(0,0,q.w+7);
    switch(ob.type){
      case 'jaws':
        oval(0,0,54,10,'#19b8d7',ink,2);
        for(const d of [-1,1])at(d*44,1,d*(.7+.26*a),0,()=>{
          p('M0 0Q-16 -33 8 -52L5 -25 22 -35 12 -3Z','#88effc','#0774a0',2)
        },a);
        at(0,0,1,0,()=>{
          p('M-46 0Q-42 -53 -25 -60L-15 -69 12 -68 25 -57 46 -1Z',
            gradient(-68,0,'#acf74a','#189577','#1a6d78'),ink,3.4);
          for(const d of [-1,1]){
            oval(17*d,-62,12,13,'#fff09a',ink,3);
            oval(16*d,-61,4,8,ink)
          }
          p('M-37 -36Q0 -53 37 -36L30 -5H-30Z','#661c43',ink,3);
          p('M-33 -36L-25 -18 -15 -40 -5 -24 6 -40 16 -18 31 -36Q0 -49 -33 -36Z',white,ink,2);
          at(0,-5-8*a*(1+Math.sin(left*17)),1,0,()=>{
            p('M-31 0L-16 -16 -12 0 4 -14 12 0 24 -14 29 0Z',white,ink,2);
            oval(0,3,33,7,'#9bde36',ink,2.5)
          })
        },lift);break;
      case 'moonfall':
        oval(0,0,49,10,'#683aaa88','#fff7ae',3);
        if(q.y>5)at(0,-q.y-48,1,0,()=>p('M-25 5L-18 -81 -3 -59 9 -118 24 11Z','#8885ff','#fff8c4',3));
        at(0,-q.y-34,1,-left*2,()=>rock(true,t));break;
      case 'warfan':
        for(let j=-3;j<=3;j++)at(0,-3,.97,j*(.07+.24*a),()=>{
          p('M0 0L-14 -65 0 -78 14 -65Z',j%2?'#e83b5c':'#fff3d4',ink,2);
          line('M0 -3V-51','#954438',4);line('M-9 -58H9',gold,5)
        },lift);
        oval(0,-4,12,10,gold,ink,3);
        for(let j=0;j<5;j++)oval(52*Math.sin(j+left*4),-72*a-15+12*Math.sin(j*25+t),6,3,'#ffb6d2','#bc5274',1,j+t);break;
      case 'wave':
        at(0,0,1,0,()=>{
          p('M-53 0Q-23 -20 -20 -50Q-41 -66 -52 -36Q-56 -97 -3 -85Q36 -81 34 -32L56 1Z',
            gradient(-86,0,white,'#00cee5','#1957bc'),ink,3.4);
          p('M-49 -48Q-39 -87 3 -74L19 -60 3 -64 9 -50Q-20 -71 -21 -24Q-24 -66 -49 -48Z',white);
          line('M-6 -41Q7 -19 -15 -8','#5effff',5);
          for(let j=0;j<4;j++)oval(-46+j*17,-80+7*Math.cos(j+t*8),6,6,white,'#1984c0',1.8)
        },q.h/84);break;
      case 'vine':
        for(const d of [-1,1])at(0,0,d,.12*pulse,()=>{
          line('M4 0Q-10 -25 20 -38T23 -78',ink,16);
          line('M4 0Q-10 -25 20 -38T23 -78','#3cb15b',10);
          p('M27 -41L54 -64 35 -31ZM8 -26L20 -17 -2 -12Z','#cefb40',ink,2);
          p('M14 -72L18 -93 32 -75 27 -61Z','#fb4850',ink,2.4)
        },lift);
        oval(0,-8,22,10,'#75b72a',ink,2);break;
      case 'boulder':
        at(0,-q.y-34,1,-q.x/35,()=>rock(false,t));
        if(q.y<12)for(const d of [-1,1])at(d*39,-5,d,.3,()=>p('M0 0L3 -17 12 -10Z','#dd924a',ink,2),1);
        break;
      case 'portcullis':
        at(0,0,1,0,()=>{
          for(let j=-2;j<=2;j++)at(j*19,0,1,0,()=>{
            p('M-6 0V-66L-10 -67 0 -90 10 -67 6 -66V0Z',steel(),ink,2.8)
          });
          for(const y of [-54,-23])at(0,y,1,0,()=>{
            p('M-48 -6H48V6H-48Z','#aa542d',ink,2.7);
            for(let j=-2;j<=2;j++)oval(j*19,0,3,3,gold)
          })
        },lift);break;
      case 'puff':
        at(0,0,(.72+.28*a)*(1+.05*pulse),0,()=>{
          p('M-19 0L-12 -43 13 -41 22 0Z','#f8c784',ink,3);
          p('M-44 -29C-55 -76 -2 -94 27 -70Q50 -55 45 -33Q0 -17 -44 -29Z',
            gradient(-76,-20,'#fc7dac','#a448ea','#572481'),ink,3);
          for(const d of [-1,1])oval(d*25,-48,8,7,'#ffd9fc');
          oval(-4,-63,10,7,white);
          line('M-10 -14L-5 -18M8 -14L4 -17',ink,4)
        },lift);
        for(let j=0;j<7;j++){
          const f=unit((.46-left)*2.1);
          const r=7*Math.sin(f*Math.PI);
          oval((j-3)*20*f,-60-51*Math.sin(f*Math.PI)+11*Math.cos(j*11),r,r,'#efaaff','#813588',1.5)
        }
        break;
      case 'flame':{
        const head=unit((1.05-left)*7)*unit((left-.27)*6);
        if(head)at(0,-154-95*(1-head),head,0,()=>{
          for(const d of [-1,1])at(0,0,d,0,()=>{
            p('M11 -16L86 -57 62 -26 81 -18 40 -10 32 9Z','#953957',ink,3);
            p('M15 -24L48 -61 37 -15Z',gold,ink,3)
          },1);
          p('M-39 -24L0 -47 39 -24 28 20 0 36 -28 20Z','#e85b33',ink,4);
          p('M-30 -19L-5 -10 -11 0 -24 -2ZM30 -19L5 -10 11 0 24 -2Z',gold,ink,3);
          p('M-14 19Q0 3 14 19L23 62 8 56 0 92 -18 61Z',lava(),ink,2.3)
        });
        for(let j=-2;j<=2;j++)at(j*q.w*.39,0,1,0,()=>{
          p('M-15 0Q-27 -20 -5 -44L-2 -31Q8 -61 2 -82Q35 -43 14 0Z',lava(),ink,2.5);
          p('M-6 -1Q-11 -17 4 -36L10 -1Z','#fff68c')
        },(.29+.71*a)*(1-.12*Math.abs(j)+.09*Math.sin(t*17+j)));
        break
      }
      case 'shards':
        for(let j=-2;j<=2;j++)at(j*20,0,.91,j*.19,()=>{
          p('M-15 0L-11 -61 0 -92 14 -57 15 0Z',gradient(-77,0,'#99fcff','#5951ee','#971ea7'),ink,3);
          p('M-9 -57L0 -84 3 -38 -2 -5Z',white);
          shine(0,-86,5+pulse*3)
        },(.15+.85*unit(a*1.6-.13*(j+2)))*(1-.13*Math.abs(j)));
        break;
      case 'beam':
        for(const d of [-1,1])at(q.w*d*.81,0,d,0,()=>{
          p('M-10 0L-14 -53 -7 -66 8 -66 13 0Z',steel(),ink,3);
          line('M-10 -26H9M-12 -33H9','#193350',3);
          oval(-4,-49,7,7,'#ff1852',ink,2)
        },1);
        if(a>0)at(0,-49,q.w*.81,0,()=>{
          for(const [color,h] of [['#ef104f',12],['#ff5db4',8],[white,3]])oval(0,0,1,h*a,color)
        },1);
        break;
      case 'satellites':{
        const angle=left*(hard?11:7)+ob.seed;
        const x=34*Math.cos(angle),y=31*Math.sin(angle);
        oval(0,-41,34,31,null,'#81ffff',2.4);
        for(const d of [-1,1])at(d*x,d*y-41,1,angle,()=>{
          oval(0,0,21,21,gradient(-21,21,white,d>0?'#874bed':'#df3470','#2b1d64'),ink,3);
          oval(-5,-6,9,5,white);
          line('M-22 0Q0 21 22 0',gold,4)
        });
        break
      }
      case 'strike':{
        const size=unit((1-left)*5)*unit((left+.12)*7);
        if(size)at(0,-181,size,0,()=>{
          for(let i=-1;i<=1;i++)oval(29*i,Math.abs(i)*10,32,25,'#535692',ink,3);
          oval(0,9,42,19,'#535692');
          line('M-29 1L-7 10M29 1L7 10',gold,5)
        });
        if(left<.57&&left>.28)at(0,0,1,.045*pulse,()=>{
          line('M0 -161L-17 -126 13 -112 -10 -72 8 -52 0 0','#55359f',18);
          line('M0 -161L-17 -126 13 -112 -10 -72 8 -52 0 0','#fff970',10)
        });
        for(const d of [-1,1])at(0,0,d,.06*pulse,()=>{
          p('M0 0L-3 -83 18 -48 44 -62 35 -22 55 -14 31 0Z',gold,ink,3);
          line('M5 -57L12 -28 30 -39 24 -10',white,5)
        },lift);
        break
      }
    }
  }
  function draw(ob,px,floor,dx,left,t,width){
    const q=Nyd.pose(ob,dx,left),x=px+q.x;
    const shot=ob.type==='fireball'||ob.type==='broadside';
    if(shot)projectile(ob,q,px,floor,left,t);
    else if(x> -145&&x<width+145){
      at(x,floor,q.scale,0,()=>ob.h?hazard(ob,q,left,t):gap(ob,q,left,t))
    }
    const offset=shot?245:ob.type==='strike'||ob.type==='flame'?257:ob.h?132:68;
    warning(Math.min(width-45,x),floor-offset,left)
  }
  return {draw}
})();
