/* Lightweight pixel landscapes. Three scrolling planes drawn without image downloads. */
const Landscape=(()=>{
  const W=720,H=156;
  const paper='#fffefa',snow='#fffef9';
  // Sky, distant haze, ridges, rock, midground, shade, detail, sun, soil and turf.
  // Keep the landscape lighter than the sprites even in the nocturnal worlds.
  const themes=[
    '57caff 99e7ff 79dcea 5dcfb4 48bd92 2dae85 19866e ffe24d ffc264 68df35',
    'ff9a54 ffc579 f99d67 ef7354 d65254 bb465d 973554 ffe34b f79c49 ff612e',
    '6370ed 9896ff 9082ee 8272e0 6554c2 524ab2 433897 fff07e b39af8 54e4e6',
    'ffabcd ffd1e8 ff9acc f970ad ed5694 b84484 953873 ffe153 ffb779 ff669e',
    '5bd7ff a4ecf1 ffd669 ffc14b f3a13e d97b37 b05933 fff055 ffc953 f39d2a',
    '33cff1 8aedf9 52daf0 37bada 289ecd 1e83ba 17679d fff268 f9bd69 1ed3b2',
    '67dcfa 9debcc 72d798 50c975 2db666 199a63 13805e ffd435 eda85d 70dc32',
    '55bdff b3f4ff 8ce0ff 61c9f9 4dabee 418add 296abb ffe07b a7e7ff 39c3fa',
    'ffa35d ffcc84 ffa253 f48544 dc633b be4836 9c3538 ffe435 ffaa52 e95e2e',
    '55b4ff acddff 93cbfc 88b5f7 7898dc 647acd 4c5caa ffe04d b9c6ed 69d849',
    '459ccc 78ddcc 5ac99b 31b98e 24a477 167c6c 115c5b fff59b f3ac61 5bd844',
    'ffc66c ffd890 ffb95e f29449 d2703a b15a39 8d4130 fff473 f7b463 ff8025',
    '39c1ff 82ebff 67d9f9 51bceb 349ede 248ac4 1b70ac ffdd3a ffcd68 24d2a9',
    'ff89ce ffc6ec ff9cd7 f67abe e250a8 ca3990 ac207e ffe744 ffc1c9 59deee',
    'e65f76 ff9c71 f58163 e35354 c03956 9e2950 80204d ffd042 e9864b f84428',
    '7065dc c496ff ad7df1 975ddd 8243c9 6835b8 55299a 72fff6 ce8eef 49dff1',
    'a879fd d694ff bc73fd 915cf3 6f4bd3 5a3ebc 49339e ff8cb9 a892ee 06e1f3',
    '465edd 827cf9 726ce9 6553d2 5544c3 4233a7 372890 ffe562 9286e7 84eeff',
    '5998eb 92caff 78b8f5 6599e3 517acc 4261b4 304594 ffea44 8dc0f9 ffe951',
    '8c67ea d592ff c56cef a750df 8541ce 6c28af 511c96 fff067 f396e8 51e2f5'
  ].map(row=>{
    const [sky,fog,far,stone,mid,dark,line,sun,soil,turf]=row.split(' ').map(s=>'#'+s);
    return {sky,fog,far,stone,mid,dark,line,sun,soil,turf}
  });
  const cache=new Map();
  function surface(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c
  }
  function build(stage){
    const {fog,far,stone,mid,dark,line}=themes[stage];
    const mountains=surface(W,H),scene=surface(W,H);
    let g=mountains.getContext('2d'),seed=139+stage*937;
    const random=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
    const r=(x,y,w,h,tone)=>{g.fillStyle=tone;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    const dot=(x,y,c)=>r(x,y,1,1,c);
    function path(c,...points){
      let [x,y]=points;
      for(let j=2;j<points.length;j+=2){
        const dx=points[j]-x,dy=points[j+1]-y,n=Math.max(1,Math.abs(dx),Math.abs(dy));
        for(let i=0;i<=n;i++)dot(x+i*dx/n,y+i*dy/n,c);
        x+=dx;y+=dy
      }
    }
    function disk(x,y,a,b,c){
      for(let j=-b;j<=b;j++){
        const span=Math.round(a*Math.sqrt(1-j*j/(b*b)));
        r(x-span,y+j,span*2+1,1,c)
      }
    }
    const sea=[0,1,2,3,4,5,7,12,15,17].includes(stage);
    const space=[2,17,19].includes(stage);
    const winter=[3,7,18].includes(stage);
    // A continuous horizon with stepped ridges, plus a separate plane of landmarks.
    for(let i=0;i<2;i++){
      const color=i?far:fog;
      for(let x=0;x<W;x+=2){
        const u=x/W*Math.PI*2;
        const h=space?14:stage===4?20:i?27:47;
        const top=129-h*(.65+.37*Math.sin(5*u+stage+i)+.17*Math.sin(11*u+3*i)+.09*Math.sin(u*29))-random(3);
        r(x,top,2,Math.ceil(135-top),color)
      }
    }
    for(let k=0;k<6;k++){
      const x=57+k*121,y=117,h=(winter?53:29)+random(20);
      for(let j=0;j<h;j++){
        const w=Math.round(j*.82);
        r(x-w,y-h+j,w*2+1,1,far);r(x-w,y-h+j,Math.round(w*.85),1,stone);
        if(winter&&j<h*.31)r(x-w,y-h+j,w*2+1,1,snow)
      }
    }
    if(space){
      for(let j=0;j<90;j++){
        const x=random(W),y=random(90);dot(x,y,mid);
        if(j%8===1){r(x-1,y,3,1,mid);r(x,y-2,1,5,mid)}
      }
    }
    g=scene.getContext('2d');
    const horizon=130;
    r(0,horizon,W,1,mid);
    if(sea){
      r(0,131,W,12,stage===1?'#ff8141':stage===3?'#5ad6fa':'#27c3f6');
      for(let j=0;j<200;j++)r(random(W),131+random(15),random(17)+2,1,j%3?paper:stone)
    }else{
      for(let j=0;j<210;j++){
        const x=random(W),h=random(6)+1;
        r(x,131-h,random(11)+2,h,stone);
        if(j%3===0)r(x,131,random(16)+2,1,mid)
      }
    }
    function pine(x,y,s,c){
      r(x-1,y-s*2,2,s*2,c);
      for(let j=0;j<s*3;j+=2){
        const w=1+Math.floor(j*.32)-j%6*.4;
        r(x-w,y-s*3+j,2*w+1,2,c)
      }
    }
    function palm(x,y,s,d=1){
      let a;
      for(let j=0;j<s;j++){
        a=x+Math.round(d*j*j/s*.26);r(a,y-j,j<s*.45?3:2,1,j%6<2?line:dark)
      }
      for(const m of [-1,1]){
        for(let k=0;k<3;k++){
          for(let j=0;j<13-k*2;j++){
            const l=j/(13-k*2),off=4*Math.sin(l*Math.PI)-l*(k*6-4);
            r(a+j*m,y-s-off,2,2+((j+k)%3===1?2:0),k===2?'#8be551':'#36b553')
          }
        }
      }
      r(a-1,y-s+1,4,3,dark)
    }
    function tree(x,y,s,sakura){
      const a=sakura?24:16;
      r(x-2,y-s,4,s,dark);
      for(const d of [-1,1])path(dark,x,y-s*.28,x+10*d,y-s*.55,x+12*d,y-s*.85);
      for(let k=0;k<8;k++){
        const u=random(2*a)-a,v=Math.round(Math.abs(u)*.4)+random(7);
        disk(x+u,y-s+v,11,7,sakura?mid:dark);
        disk(x+u-2,y-s+v-3,10,6,sakura?'#ff93c2':mid)
      }
      for(let k=0;k<29;k++)r(x+random(a*2)-a,y-s+random(14)-4,2,1,k%2?stone:snow)
    }
    function cliff(x,y,w,h){
      for(let j=0;j<w;j+=3){
        const k=Math.round(h*(.5+.45*Math.sin(j/w*Math.PI)))+random(5);
        r(x+j,y-k,3,k,stone);r(x+j,y-k+5,2,k-5,j%2?mid:dark);
        r(x+j,y-k-3,4,7,mid);r(x+j,y-k-4,4,2,far)
      }
    }
    function waterfall(x,y,h){
      r(x-8,y-h,17,h,paper);r(x+4,y-h+1,4,h-1,far);
      for(let i=0;i<10;i++)r(x-7+random(14),y-h+random(h/2),1,random(h/3)+1,stone);
      for(let i=0;i<6;i++)disk(x+random(22)-11,y-random(4),4,2,paper);
      r(x-16,y+1,32,1,snow)
    }
    function flag(x,y){
      r(x,y-12,1,14,dark);r(x+1,y-12,10,4,dark);r(x+10,y-11,4,4,mid)
    }
    function tower(x,y,h,roof){
      r(x-9,y-h,18,h,mid);r(x+2,y-h,7,h,dark);
      for(let j=1;j<h-9;j+=12){
        r(x-5,y-h+j+4,3,6,paper);r(x-4,y-h+j+3,1,1,paper);
        r(x-10,y-h+j,20,2,dark)
      }
      if(roof){
        for(let j=0;j<14;j++)r(x-j+1,y-h-13+j,j*2+1,1,line);
        flag(x,y-h-14)
      }else for(let j=-10;j<=8;j+=6)r(x+j,y-h-4,4,6,dark)
    }
    function gem(x,y,h,d){
      for(let j=0;j<h;j++){
        const w=Math.min(9,Math.ceil(j*.65)),u=x+Math.round(d*(h-j));
        r(u-w,y-h+j,w*2+1,1,dark);r(u-w+1,y-h+j,w,1,fog);
        if(w>3)r(u+1,y-h+j,2,1,stone)
      }
    }
    function gear(x,y,a){
      for(let i=0;i<12;i++){
        const t=Math.PI*i/6;
        r(x+Math.cos(t)*a-3,y+Math.sin(t)*a-3,6,6,dark)
      }
      disk(x,y,a,a,dark);disk(x,y,a-5,a-5,paper);
      for(let i=0;i<6;i++)path(dark,x,y,x+Math.round(Math.cos(Math.PI*i/3)*a),y+Math.round(Math.sin(Math.PI*i/3)*a));
      disk(x,y,4,4,dark)
    }
    for(let n=0;n<3;n++){
      const x=116+n*238,y=horizon,shift=(n*31+stage*11)%16;
      switch(stage){
        case 0:{
          const u=x+(n===0?38:n===1?-33:10),h=40+shift;
          cliff(u-41,y,76,h);waterfall(u-6,y,h-2);
          palm(u+20,y-h+7,17,1);
          const z=x+(n===1?52:-66);
          disk(z,y,28,5,mid);palm(z,y-2,30+shift,-1);palm(z+8,y,21,1);
          for(let j=0;j<5;j++)r(z-24+random(40),y+2+random(5),11,1,paper);
          break
        }
        case 1:{
          const h=62+shift;
          for(let j=0;j<h;j++){
            const w=10+Math.floor(j*1.1+3*Math.sin(j/9))+random(2);
            r(x-w,y-h+j,w*2,1,mid);r(x-w,y-h+j,w+9,1,stone);
            if(j<.74*h)r(x-4+Math.floor(Math.sin(j*.28)*2)-Math.floor(j/3),y-h+j,5,1,'#ffea41');
            if(j>15)r(x+6+Math.floor(j*.64),y-h+j,3,1,dark)
          }
          r(x-12,y-h-1,24,3,dark);
          for(let j=0;j<9;j++)disk(x+j*3+random(4),y-h-8-j*4,4+j,4+j,j%3?stone:far);
          cliff(x+63,y,32,15);palm(x-74,y,23,-1);break
        }
        case 2:
          for(let j=-1;j<2;j++){
            const u=x+j*70,v=y-66+Math.abs(j)*30-shift;
            for(let k=0;k<23;k++)r(u-24+k,v+k,48-2*k,1,k%7<2?dark:mid);
            r(u-26,v-3,52,4,dark);pine(u+7,v,6,mid);pine(u,v,8,dark);
            r(u-10,v,3,42,snow);r(u-5,v,1,36,snow)
          }break;
        case 3:
          tree(x-58,y,35,true);tree(x+67,y,42,true);
          for(let j=0;j<4;j++){
            const w=24-3*j,v=y-j*14;
            r(x-w+8,v-10,2*w-16,11,mid);
            r(x-w,v-12,w*2,3,dark);
            for(let k=0;k<6;k++)r(x-w+4*k,v-12-k,w*2-8*k,1,dark);
            r(x-5,v-9,3,7,paper);r(x+3,v-9,3,7,paper)
          }
          r(x-1,y-67,2,15,line);break;
        case 4:
          for(const d of [-1,1]){
            const u=x+35*d,h=d>0?61+shift:37;
            for(let j=0;j<h;j++){
              r(u-j,y-h+j,j*2+1,1,stone);r(u,y-h+j,j+1,1,j%6===0?dark:mid)
            }
          }
          palm(x-74,y,28);palm(x-85,y,21,-1);break;
        case 5:
          for(let k=-2;k<=2;k++){
            const h=52+9*Math.round(Math.cos(k)),u=x+k*18;
            r(u-5,y-h,11,h,mid);r(u-3,y-h,2,h,far);r(u-8,y-h,17,5,dark);r(u-8,y-6,17,6,dark)
          }
          for(let j=0;j<19;j++)r(x-48+2*j,y-62-j,96-4*j,1,stone);
          disk(x,y-68,7,7,dark);disk(x,y-68,4,4,paper);
          for(let j=0;j<13;j++){const v=2+random(3),bx=x-57-random(26),by=y-random(100);disk(bx,by,v,v,mid);disk(bx,by,v-1,v-1,paper)}
          break;
        case 6:
          for(let j=0;j<7;j++){
            const w=61-j*7;r(x-w,y-8*(j+1),2*w,8,mid);r(x-w-2,y-8*(j+1),2*w+4,2,dark);
            r(x-8,y-8*(j+1),16,7,far)
          }
          r(x-14,y-70,28,14,dark);r(x-5,y-67,10,12,stone);
          tree(x-72,y,31,false);palm(x+69,y,37);break;
        case 7:
          for(let j=-4;j<=4;j++)gem(x+j*17,y,20+random(37)+(4-Math.abs(j))*7,j*.08);
          for(let j=0;j<5;j++)r(x+random(120)-60,131+random(7),23,2,mid);break;
        case 8:
          for(let j=-2;j<=2;j++){
            const w=10+random(10),h=26+random(56),u=x+42*j;
            for(let k=0;k<h;k++){
              const s=w+(k<.7*h?0:Math.floor(k*.8-h*.56));
              r(u-s,y-h+k,s*2,1,k%15===2?mid:stone);r(u+4,y-h+k,s-4,1,mid)
            }
            r(u-w-3,y-h,2*w+6,5,dark)
          }
          r(x-105,y-16,210,3,dark);
          for(let j=-3;j<=3;j++)path(dark,x+30*j-7,y,x+30*j,y-14,x+30*j+7,y);
          break;
        case 9:
          tower(x,y,70+shift,true);tower(x-23,y,49,true);tower(x+23,y,50,true);
          for(let j=-2;j<=2;j++)tower(x+j*16,y,26,false);
          disk(x,y-10,7,10,paper);r(x-7,y-10,15,10,paper);
          for(let j=0;j<7;j++)disk(x+random(135)-68,y,21,6,far);
          break;
        case 10:
          tree(x-50,y,69,false);tree(x+66,y,45,false);
          for(let k=0;k<3;k++){
            const u=x+k*36-16,h=k===1?25:44;
            r(u-4,y-h,9,h,mid);disk(u,y-h,20,12,dark);r(u-21,y-h,43,4,far);
            disk(u-7,y-h-6,3,3,paper);disk(u+7,y-h-7,3,3,paper)
          }break;
        case 11:
          tower(x,y,80,true);
          r(x-19,y-61,38,61,mid);disk(x,y-54,20,20,line);disk(x,y-54,17,17,paper);
          path(line,x-9,y-61,x,y-54,x+11,y-63);
          gear(x-42,y-23,20);gear(x+38,y-17,14);gear(x+62,y-37,17);break;
        case 12:
          for(let j=0;j<15;j++)r(x-56+j,y-15+j,112-2*j,1,j%6===0?mid:dark);
          for(let j=-1;j<=1;j++){
            const u=x+j*30,h=87-Math.abs(j)*20;
            r(u,y-h,2,h-15,line);flag(u,y-h);
            for(let k=0;k<2;k++){
              const v=y-h+k*23+4;r(u-15,v,33,2,line);
              for(let a=1;a<21;a++)r(u-14+Math.round(Math.sin(a/6)*3),v+1+a,27,1,j?mid:stone)
            }
          }
          path(line,x-56,y-15,x,y-87,x+55,y-15);break;
        case 13:
          for(let j=-1;j<=1;j++){
            const h=46+random(43),u=x+j*53;
            r(u-2,y-h,5,h,mid);
            disk(u,y-h,22,22,dark);
            for(let a=0;a<15;a+=.08){
              const d=a*1.35;
              r(u+Math.cos(a)*d-1,y-h+Math.sin(a)*d-1,3,3,paper)
            }
          }
          for(let j=0;j<12;j++)disk(x-70+13*j,y-2,10,8+random(12),j%2?stone:mid);
          break;
        case 14:
          cliff(x-78,y,156,22);tower(x-47,y-14,32,false);tower(x+47,y-14,32,false);
          for(const d of [-1,1]){
            for(let j=0;j<57;j++){
              const top=Math.round(j*.82+20*Math.sin(j/20));
              const bottom=j<31?Math.round(j*.85):Math.round(18+10*Math.sin((j-20)/12));
              r(x+d*j,y-56-top,2,Math.max(1,top-bottom),mid)
            }
            path(line,x,y-54,x+29*d,y-98,x+68*d,y-104)
          }
          disk(x,y-48,14,20,dark);gem(x-8,y-57,26,-.3);gem(x+8,y-57,26,.3);
          r(x-7,y-50,4,3,snow);r(x+3,y-50,4,3,snow);
          for(let k=0;k<4;k++)r(x-7+k*4,y-32,3,29+random(9),far);
          break;
        case 15:
          for(let j=-3;j<=3;j++)gem(x+j*13,y,92-15*Math.abs(j)-random(18),j*.17);
          for(let k=0;k<12;k++)disk(x+random(112)-56,y-1,10,random(7)+3,stone);break;
        case 16:
          for(let j=-5;j<=5;j++){
            const u=x+j*18,h=25+random(64);
            r(u-9,y-h,18,h,j%2?dark:mid);r(u-1,y-h-11,1,11,mid);
            for(let a=0;a<3;a++)for(let b=5;b<h-3;b+=6)
              if(random(5)>1)r(u-7+a*5,y-h+b,3,2,paper)
          }
          r(x-95,y-24,190,4,line);r(x-95,y-23,190,1,paper);
          break;
        case 17:
          disk(x,y-70,33,33,stone);
          for(let k=-13;k<=13;k++){
            const span=Math.round(Math.sqrt(1-k*k/169)*56);
            for(let j=-span;j<=span;j++){
              if(k>0||j*j+(k-j*.26)**2>1100)dot(x+j,y-70+k-j*.26,k%5===0?paper:dark)
            }
          }
          for(let j=0;j<7;j++)disk(x+random(120)-60,126,15,5+random(6),mid);
          r(x+77,y-29,3,29,line);
          for(let j=0;j<13;j++)r(x+73-j,y-32+j,2*j+1,1,dark);
          break;
        case 18:
          for(let j=-2;j<3;j++){
            const u=x+j*28;
            disk(u,y-80+random(14),23,18,mid);disk(u-6,y-86,20,12,stone)
          }
          for(let j=-1;j<=1;j++){
            const u=x+j*49;
            for(let k=0;k<4;k++)path(j?mid:dark,u+k,y-68,u-15+k,y-44,u+2+k,y-48,u-20+k,y-16)
          }
          for(let j=-3;j<4;j++)tower(x+j*17,y,10+random(14),false);
          break;
        case 19:
          for(let i=0;i<4;i++){
            const a=51-i*10;
            disk(x,y-52,a,a,i===0?dark:mid);disk(x,y-52,a-3,a-3,paper)
          }
          for(let j=0;j<10;j++)disk(x+Math.round(46*Math.sin(j*.628)),y-52+Math.round(46*Math.cos(j*.628)),4,4,line);
          for(let j=0;j<7;j++)r(x-46+5*j,y-j*4,92-10*j,3,dark);
          gem(x-61,y,55,0);gem(x+61,y,55,0);
          path(line,x-10,y-52,x,y-71,x+10,y-52,x,y-33,x-10,y-52);
          break
      }
    }
    // A few pixels of shoreline keep all scenery behind the collision plane.
    for(let i=0;i<51;i++)r(random(W),146+random(7),2+random(12),1,far);
    return {scene,mountains}
  }
  function get(i){
    if(!cache.has(i)){
      if(cache.size>=3)cache.delete(cache.keys().next().value);
      cache.set(i,build(i))
    }
    return cache.get(i)
  }
  function repeat(c,tile,shift,y,unit,w){
    const len=tile.width*unit;
    for(let x=-((shift%len+len)%len);x<w;x+=len)c.drawImage(tile,x,y,len,tile.height*unit)
  }
  const nights=new Set([2,10,14,15,17,18,19]);
  function sky(c,i,w,floor,pos,t,pad=0){
    const {mountains,scene}=get(i);
    const {sky:skyColor,far,stone,line,sun}=themes[i];
    const unit=Math.min(w/202,floor/154,4);
    const view=w/unit;
    const night=nights.has(i);
    const y=floor-H*unit;
    c.save();c.imageSmoothingEnabled=false;
    c.fillStyle=skyColor;c.fillRect(0,-pad,w,floor+92+pad);
    for(let j=0;j<7;j++){
      c.globalAlpha=night?.037:.07;c.fillStyle=paper;
      c.fillRect(0,Math.floor(floor*(.145+.11*j)),w,floor)
    }
    c.globalAlpha=1;
    const center=view*.5;
    const anchor=(116-center)*unit;
    // The sun and clouds use their own speeds and do not tile with the mountains.
    c.save();c.scale(unit,unit);
    function r(x,v,a,b,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(v),a,b)}
    const base=floor/unit;
    const sunX=(((view*.68-pos*.018/unit)%(view+54)+view+81)%(view+54))-27;
    const sunY=base-Math.min(base*.53,130);
    const radius=night?20:17;
    for(let j=-radius;j<=radius;j++){
      const half=Math.floor(Math.sqrt(radius*radius-j*j));
      r(sunX-half,sunY+j,2*half+1,1,night?sun:j>5&&j%4===0?paper:sun)
    }
    if(i===2)for(let j=-16;j<=16;j++){
      const half=Math.round(Math.sqrt(256-j*j));
      r(sunX-half+9,sunY+j-6,half*2+1,1,skyColor)
    }
    c.globalAlpha=1;
    for(let j=0;j<Math.ceil(view/79)+1;j++){
      const span=view+72;
      const x=((j*89+14-pos*.046/unit-t*.92)%span+span)%span-30;
      const cy=base*(.16+(j*37%47)/100);
      for(const [off,h,a] of [[0,2,44],[5,4,33],[11,7,21],[14,9,10],[28,6,6]]){
        r(x+off,cy-h,a,h,night?stone:far)
      }
      for(const [off,h,a] of [[1,1,42],[6,3,31],[12,6,19],[15,8,8],[29,5,4]])r(x+off,cy-h,a,h,paper);
      r(x,cy,32,1,night?stone:far);r(x-7,cy+3,12,1,far)
    }
    if(i!==5){
      const bx=((view*.4-pos*.046/unit-t*2.35)%(view+68)+view+68)%(view+68)-27;
      for(let j=0;j<3;j++){
        const v=base*.58+Math.sin(t*1.6+j)*2-j%2*6;
        const f=Math.sin(4*t+j)>.15?1:-1;
        r(bx+11*j,v,3,1,line);r(bx+11*j-2,v-f,2,1,line);r(bx+11*j+3,v-f,2,1,line)
      }
    }
    c.restore();
    c.globalAlpha=.71;
    repeat(c,mountains,anchor+pos*.043,y,unit,w);
    c.globalAlpha=.78;
    repeat(c,scene,anchor+pos*.122,y,unit,w);
    c.restore()
  }
  function ground(c,stage,w,h,floor,pos,holes,at=()=>0){
    const {soil,turf,mid,dark,far}=themes[stage];
    c.save();c.imageSmoothingEnabled=false;
    if(holes.length){
      for(const hole of holes){
        const x=hole.x-hole.w;
        c.fillStyle=soil;c.fillRect(x,floor,hole.w*2,h-floor+1);
        c.fillStyle=dark;c.fillRect(x,floor,hole.w*2,182);
        for(let i=0;i<8;i++){
          c.fillStyle=i%2?far:soil;c.fillRect(x,floor+145+5*i,hole.w*2,3+i)
        }
      }
      c.beginPath();let last=0;
      for(const hole of holes){
        const next=Math.max(0,Math.min(w,hole.x-hole.w));
        if(next>last)c.rect(last,0,next-last,h);
        last=Math.max(last,Math.min(w,hole.x+hole.w))
      }
      if(last<w)c.rect(last,0,w-last,h);
      c.clip()
    }
    // A single stepped path, reused for the turf, rim and soil. Anchor samples
    // in the world so the steps stay attached to the terrain while scrolling.
    const edge=new Path2D();
    edge.moveTo(-2,h+2);
    let y;
    for(let x=-(pos%12)-1;x<w+12;x+=12){
      const next=floor-2*Math.round(at(x+6)/2);
      if(next!==y){
        if(y!==undefined)edge.lineTo(x,y);
        edge.lineTo(x,next);y=next
      }
    }
    edge.lineTo(w+2,y);edge.lineTo(w+2,h+2);edge.closePath();
    // Cutaway at the running edge. The upper lip belongs to the interactive
    // terrain. Darker strata carry the counters away from the silhouettes.
    const deep=nights.has(stage)?'#181b47':'#172b58';
    const side=nights.has(stage)?'#392d70':'#264374';
    const layers=[[0,'#1c3553'],[5,turf],[17,dark],[27,soil],[45,'#ad6245'],[53,side],[85,deep]];
    for(const [dy,col] of layers){
      c.save();c.translate(0,dy);c.fillStyle=col;c.fill(edge);c.restore()
    }
    const start=Math.floor(pos/45)-1;
    for(let j=start,x=j*45-pos;x<w+10;j++,x+=45){
      const k=Math.abs((j*31+stage*19)%53),top=floor-at(x+19);
      c.fillStyle=k%2?'#fff9aa':'#d0ff93';c.fillRect(x+4,top+6,10+k%15,4);
      c.fillStyle=dark;c.fillRect(x,top+21,13+k%13,9+k%12);
      c.fillStyle=turf;c.fillRect(x+3,top+13,7+k%9,8+k%12);
      c.fillStyle='#ffeca0';c.fillRect(x+29,top+31,8,5);
      c.fillStyle='#ad6245';c.fillRect(x+2,top+44,k%23+12,14+k%15);
      c.fillStyle=soil;c.fillRect(x+6,top+37,k%19+6,12+k%12);
      c.fillStyle=side;c.fillRect(x,top+71,28,18+k%31);
      if(k%3===0){
        c.fillStyle='#162b56';c.fillRect(x+10,top+64,13,9);
        c.fillStyle='#456096';c.fillRect(x+32,top+72,7,5)
      }
    }
    // Small mineral clusters within the rock use a quieter parallax plane.
    const startX=Math.floor(pos*.24/146);
    for(let j=startX,x=j*146-pos*.24;x<w;j++,x+=146){
      const k=Math.abs((j*31+stage*43)%109);
      const y=floor+128+(k*43)%Math.max(1,h-floor-125);
      c.fillStyle='#243a68';c.fillRect(x,y,36,13);c.fillRect(x+7,y-7,16,24);
      c.fillRect(x+91,y-34,12,8);c.fillStyle='#324a76';c.fillRect(x+10,y-4,9,5)
    }
    c.restore()
  }
  return {sky,ground,clear:()=>cache.clear()}
})();
