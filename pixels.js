/* Small, local sprite buffers. Only a sprite's own pixels are sampled, never the scene. */
const Pixels=(()=>{
  const ink='#30405a',paper='#fffdf6';
  const layers=new Map(),frames=new Map();
  function surface(w,h){
    const bitmap=document.createElement('canvas');
    bitmap.width=w;bitmap.height=h;
    return bitmap
  }
  // Keep the outline dark. The dragon ages from mint to periwinkle, with
  // a separate warm ramp for horns, underbelly and crest.
  const outline=[40,54,77],light=[255,252,226];
  const mint=[[56,101,110],[75,148,143],[121,204,177],[169,232,189]];
  const lilac=[[76,82,130],[107,126,180],[149,175,219],[184,208,239]];
  const gold=[[147,93,91],[211,126,110],[250,175,123],[255,219,161]];
  function tile(w,h,step,paint,key,flash=0,level=-1){
    if(key&&frames.has(key))return frames.get(key);
    const id=w+'x'+h;
    let sprite=layers.get(id);
    if(!sprite){sprite=surface(w,h);layers.set(id,sprite)}
    const g=sprite.getContext('2d',{willReadFrequently:true});
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
    g.setTransform(1/step,0,0,1/step,0,0);Art.set(g);
    paint();
    const pixels=g.getImageData(0,0,w,h),a=pixels.data;
    const stride=w*4;
    for(let i=0;i<a.length;i+=4){
      if(a[i+3]<102){a[i+3]=0;continue}
      const v=(a[i]*3+a[i+1]*6+a[i+2])/10;
      const edge=!a[i-1]||a[i+7]<102||!a[i-stride+3]||a[i+stride+3]<102;
      const line=edge||v<53;
      let rgb;
      if(line)rgb=outline;
      else if(v>=225)rgb=light;
      else if(level>=0){
        const index=v<86?0:v<131?1:v<176?2:3;
        const warm=a[i]>a[i+1]+4&&a[i]>a[i+2]+24;
        if(warm)rgb=gold[index];
        else{
          const age=level/39;
          for(let k=0;k<3;k++)a[i+k]=mint[index][k]*(1-age)+lilac[index][k]*age
        }
      }else{
        // Reuse the hazard's own hues in stepped pastel shades.
        const tone=v<90?88:v<127?136:v<165?166:v<194?189:213;
        for(let k=0;k<3;k++)a[i+k]=Math.min(255,Math.max(58,tone+(a[i+k]-v)*.54))
      }
      if(rgb){a[i]=rgb[0];a[i+1]=rgb[1];a[i+2]=rgb[2]}
      if(flash&&!line)for(let k=0;k<3;k++)a[i+k]+=(255-a[i+k])*flash;
      a[i+3]=255
    }
    g.putImageData(pixels,0,0);
    if(key){
      if(frames.size>=112)frames.delete(frames.keys().next().value);
      frames.set(key,sprite);layers.delete(id)
    }
    return sprite
  }
  function stamp(c,sprite,x,y,k){
    Art.set(c);c.imageSmoothingEnabled=false;
    c.drawImage(sprite,x,y,sprite.width*k,sprite.height*k)
  }
  function dragon(c,x,y,size,level,t,phase=0,air=0,state='idle',flash=0){
    const step=3;
    const moving=state==='run',morph=state==='evolving';
    const cycle=moving?(air?Math.round(air/Nyd.JUMP*16):Math.floor(phase*12/Math.PI)%24):Math.floor(t*10)%34;
    const key=morph?null:[level,state,air?'leap':'feet',cycle].join('/');
    // During the close-up the feet stay planted, while the idle breathing,
    // eyes and joints follow the animation clock instead of running strides.
    const time=morph?t:cycle/(moving?14:10);
    const sprite=tile(112,104,step,()=>Art.dino(198,267,1,Math.floor(level/2),time,
      moving?cycle*Math.PI/12:0,air?Math.max(.001,cycle*Nyd.JUMP/16):0,
      morph?'idle':state,!!(Math.floor(level)%2),morph?level:undefined),key,flash,level);
    stamp(c,sprite,x-198*size,y-267*size,size*step)
  }
  function enemy(c,ob,x,y,size,t,speed,form,dx,hill){
    if(ob.group){
      for(const part of ob.group){
        enemy(c,part,x+part.offset*size,y,size,t+part.offset*.013,speed,form,dx+part.offset,hill)
      }
      return
    }
    if(hill)y-=hill(x);
    const bridge=ob.type==='bridge';
    const step=2.7;
    const art=tile(80,bridge?300:66,step,()=>WorldArt.obstacle(ob,108,135,1,t,speed,form,dx));
    stamp(c,art,x-108*size,y-135*size,step*size)
  }
  function encounter(c,ob,px,floor,dx,left,t,width){
    const shot=ob.type==='fireball'||ob.type==='broadside';
    const x=shot?px-288:Math.min(px+Nyd.pose(ob,dx,left).x,width-40)-156;
    const h=ob.type==='moonfall'?504:330;
    if((shot&&left>1.12)||x< -860)return;
    const sprite=tile(shot?280:110,(h+330)/3,3,()=>Hazards.draw(ob,px-x,h,dx,left,t,width-x));
    stamp(c,sprite,x,floor-h,3)
  }
  function portrait(c,w,h,level){
    c.clearRect(0,0,w,h);
    const k=Math.min(w/(157+level*4),h/(level===39?266:level<1?118:155+level*2));
    dragon(c,w*(.53+.068*level/39),h-6*k,k,level,.2)
  }
  // Original block lettering with a stepped outline and recessed lower edge.
  const alphabet={
    N:['1100011','1110011','1111011','1111011','1101111','1101111','1100111','1100011','1100011'],
    Y:['1100011','1100011','1100011','0110110','0111110','0011100','0011100','0011100','0011100'],
    D:['1111100','1111110','1100111','1100011','1100011','1100011','1100111','1111110','1111100'],
    O:['0111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
    S:['0111111','1111111','1100000','1111100','0111110','0000111','0000011','1111111','1111110'],
    A:['0011100','0111110','1110111','1100011','1100011','1111111','1111111','1100011','1100011'],
    U:['1100011','1100011','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
    R:['1111110','1111111','1100011','1100011','1111110','1111100','1101110','1100111','1100011']
  };
  function title(box){
    box.width=148;box.height=25;
    const g=box.getContext('2d');
    for(const [dy,col] of [[4,'#91bfc9'],[2,'#263450'],[0,'#445778']]){
      g.fillStyle=col;
      [...'NYDOSAURO'].forEach((ch,i)=>{
        alphabet[ch].forEach((row,j)=>{
          for(let k=0;k<7;k++)if(row[k]==='1')g.fillRect(3+i*16+k*2,1+j*2+dy,2,2)
        })
      })
    }
  }
  function clear(){frames.clear();layers.clear()}
  return {ink,paper,dragon,enemy,encounter,portrait,title,clear}
})();
