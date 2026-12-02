/* Continuous water ribbons and a small spring; existing rock and artwork behavior retained. */
(function(root){
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const HEIGHT=420;
 const WATER_OPACITY=.10;
 const ORDER=[0,1,2,3,4,5,6,7,8],LEVELS=[0,.012,.024,.045,.075,.115,.18,.28,.45,.68];
 // Three staggered rings enclose a triangulated sphere. Share its topology across questions.
 function sphereMesh(){
  const sides=7, vertices=[[0,-1,0]], faces=[];
  for(let ring=0;ring<3;ring++){
   const latitude=(ring-1)*Math.PI/4;
   for(let i=0;i<sides;i++){
    const angle=(i+(ring%2)*.5)*2*Math.PI/sides;
    vertices.push([Math.cos(angle)*Math.cos(latitude),Math.sin(latitude),Math.sin(angle)*Math.cos(latitude)]);
   }
  }
  const bottom=vertices.push([0,1,0])-1;
  const at=(ring,i)=>1+ring*sides+(i+sides)%sides;
  for(let i=0;i<sides;i++){
   faces.push([0,at(0,i),at(0,i+1)],[bottom,at(2,i+1),at(2,i)]);
   for(let ring=0;ring<2;ring++){
    const a=at(ring,i),b=at(ring,i+1),c=at(ring+1,i),d=at(ring+1,i+1);
    if(ring===0)faces.push([a,b,c],[b,d,c]);else faces.push([a,b,d],[a,d,c]);
   }
  }
  const edges=new Map();
  for(const face of faces)for(let i=0;i<3;i++){
   const a=face[i],b=face[(i+1)%3];
   edges.set(Math.min(a,b)*vertices.length+Math.max(a,b),[a,b]);
  }
  return {vertices,faces,edges:[...edges.values()]};
 }
 const mesh=sphereMesh();
 class WishLandscape{
  constructor(canvas){
   this.canvas=canvas;const scale=Math.min(2,window.devicePixelRatio||1);canvas.width=720*scale;canvas.height=HEIGHT*scale;canvas.style.aspectRatio='12 / 7';canvas.style.width='100%';canvas.style.height='auto';canvas.style.imageRendering='auto';this.ctx=canvas.getContext('2d');this.ctx.setTransform(scale,0,0,scale,0,0);this.ctx.imageSmoothingEnabled=false;
   this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.removed=new Map();this.releaseAt=null;this.releasePlan=[];this.releaseWaterDelay=0;this.releaseDuration=2800;this.lastTime=null;this.flow=0;this.waterTravel=0;this.flowStartedAt=null;
   this.upstream=0;this.downstream=0;this.wetFront=350;this.answersGiven=0;this.fill=0;this.swellAge=10;this.waterWords=[];this.edgeGlints=[];this.surfaceEffects={rings:[],spray:[]};this.words=[];this.spheres=[];this.stage=0;
   let seed=79;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   this.stars=Array.from({length:105},()=>({x:rand()*720,y:12+rand()*159,s:rand()>.94?2:1,p:rand()*6.28}));
   this.pebbles=Array.from({length:100},()=>({x:rand()*720,y:381+rand()*33,s:1+Math.floor(rand()*3),c:rand()}));
   this.rocks=[{x:359,y:120,w:25,h:15},{x:342,y:136,w:42,h:16},{x:378,y:143,w:24,h:20},{x:328,y:154,w:52,h:24},{x:375,y:166,w:36,h:26},{x:317,y:177,w:63,h:22},{x:377,y:193,w:45,h:25},{x:307,y:201,w:61,h:28},{x:354,y:222,w:71,h:25}];
   this.inView=true;
   new IntersectionObserver(([entry])=>{this.inView=entry.isIntersecting;}).observe(canvas);
   this.tick=this.tick.bind(this);requestAnimationFrame(this.tick);
  }
  remove(index){const id=ORDER[index];if(id===undefined||this.removed.has(id))return false;this.removed.set(id,performance.now());if(this.flowStartedAt===null&&LEVELS[index+1]>0)this.flowStartedAt=performance.now();return true;}
  release(){if(this.releaseAt!==null)return [];this.releaseAt=performance.now();this.releasePlan=ORDER.filter(id=>!this.removed.has(id)).map((id,i)=>({id,delay:(i+1)*500}));const wet=this.releasePlan.find(r=>r.id===5);this.releaseWaterDelay=wet?wet.delay+150:0;this.releaseDuration=this.releasePlan.length?this.releasePlan.at(-1).delay+1400:2800;if(this.flowStartedAt===null)this.flowStartedAt=this.releaseAt+this.releaseWaterDelay;return this.releasePlan.map(r=>r.delay);}
  restore(count,complete){this.upstream=complete?1:clamp(count/3);this.downstream=complete?1:clamp((count-2)/7);this.wetFront=complete||count>=3?720:350;this.answersGiven=count;this.fill=complete?1:clamp(count/9);for(let i=0;i<Math.min(count,9);i++)this.removed.set(ORDER[i],-10000);this.flow=LEVELS[Math.min(count,9)];if(LEVELS[Math.min(count,9)]>0)this.flowStartedAt=-10000;if(complete){this.releaseAt=-10000;this.flow=1;}}
  targetFlow(time){
   let value=0;
   for(let step=0;step<9;step++){const start=this.removed.get(ORDER[step]);if(start!==undefined)value+=(LEVELS[step+1]-LEVELS[step])*(this.reduced?1:smooth((time-start-100)/950));}
   if(this.releaseAt!==null)value=mix(value,1,this.reduced?1:smooth((time-this.releaseAt-this.releaseWaterDelay)/Math.max(900,this.releaseDuration-this.releaseWaterDelay)));return clamp(value);
  }
  answerPulse(word){
   this.answersGiven++;this.swellAge=0;
   if(word)this.waterWords.push({text:word,x:80+(this.answersGiven*83)%205,age:0});
   this.waterWords=this.waterWords.slice(-3);
  }
  advanceWater(dt){
   const released=this.releaseAt!==null;
   const count=this.removed.size;
   const leftTarget=released?1:clamp(count/3);
   this.upstream=mix(this.upstream,leftTarget,1-Math.exp(-dt*3.5));
   if((count<3&&!released)||this.upstream<.965)return;
   const rightTarget=released?1:clamp((count-2)/7);
   this.wetFront=Math.min(720,this.wetFront+dt*(24+55*rightTarget));
   this.downstream=mix(this.downstream,rightTarget,1-Math.exp(-dt*(released?.55:.22)));
  }
  surface(x,q,time=0){
   const slosh=this.reduced?0:3*Math.exp(-2*this.swellAge)*Math.sin(6*this.swellAge);
   const left=mix(361,192,this.upstream)+slosh;
   const right=mix(375,224,this.downstream)+slosh*this.downstream*.4;
   const lip=350,landing=525;
   if(x<=lip)return left;
   if(x>=landing)return right;
   const u=(x-lip)/(landing-lip);
   return mix(left,right,u*u);

  }
  fullSurface(x,q,time=0){
   const bend=smooth((x-330)/112),wave=(Math.sin(x*.057-time*(1.2+q*3))*.65+Math.sin(x*.147+time*.75)*.32)*(1-bend*.55);
   return mix(184+q*8,250-q*16-10*smooth((q-.82)/.18)+116*smooth((x-420)/105)*(1-Math.sqrt(q)),bend)+wave;
  }
  bed(x){const shelf=smooth((x-248)/87),pool=smooth((x-420)/105);return Math.max(this.fullSurface(x,0)+3,mix(368,237,shelf)+138*pool)+Math.sin(x*.037)*.65;}
  bottom(x,q,t){if(x<=324)return this.bed(x);const neck=smooth((x-322)/46)*(1-smooth((x-420)/70));return mix(this.bed(x),Math.min(this.bed(x),this.surface(x,q,t)+2+q*12),neck);}
  rect(x,y,w,h,color,a=1){const g=this.ctx;g.globalAlpha=clamp(a);g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));g.globalAlpha=1;}
  waterPath(q,t,head){const g=this.ctx;g.beginPath();g.moveTo(0,this.surface(0,q,t));for(let x=0;x<=head;x+=2)g.lineTo(x,Math.min(this.surface(x,q,t),this.bottom(x,q,t)));g.lineTo(head,this.bottom(head,q,t));for(let x=head;x>=0;x-=2)g.lineTo(x,this.bottom(x,q,t));g.closePath();}
  drawWater(q,t,time){
   const g=this.ctx,head=this.wetFront;
   g.save();
   this.waterPath(q,t,head);
   g.fillStyle='rgba(140,211,197,'+WATER_OPACITY+')';
   g.fill();
   if(q>.003 && head>351){
    const ex=Math.min(head,525),ey=this.surface(ex,q,t);
    for(let i=0;i<12;i++){
     const p=(t*(.8+q*.6)+i/12)%1,x=ex+(p-.25)*(7+q*15),y=ey-Math.sin(p*Math.PI)*(1+q*(3+i%4))+p*4;
     g.fillStyle=`rgba(205,238,226,${Math.sin(p*Math.PI)*(.12+q*.25)})`;g.beginPath();g.ellipse(x,y,.35+q*.45,.6+q*.8,-.3,0,Math.PI*2);g.fill();
    }
    for(let i=0;i<4;i++){const p=(t*.55+i/4)%1;g.strokeStyle=`rgba(164,214,199,${(1-p)*(.05+q*.22)})`;g.lineWidth=.55;g.beginPath();g.ellipse(ex+p*12,ey+4,3+p*(12+q*17),.8+p*2,0,0,Math.PI*2);g.stroke();}
   }
   g.restore();
  }
  rock(r,index,time){
   const start=this.removed.get(index);let progress=0;
   if(start!==undefined)progress=this.reduced?1:clamp((time-start)/1400);else if(this.releaseAt!==null)progress=this.reduced?1:clamp((time-this.releaseAt-(this.releasePlan.find(r=>r.id===index)?.delay||0))/1400);
   if(progress>=1)return;const {x,w,h}=r,y=r.y-progress*progress*(start!==undefined?64:123),g=this.ctx;g.save();g.globalAlpha=1-smooth((progress-.4)/.6);g.translate(Math.round(x),Math.round(y));
   g.fillStyle=progress>0?`hsl(${85+this.stage*((index*39+progress*540)%360-85)} 53% 62%)`:['#727668','#838877','#606c60'][index%3];g.beginPath();g.moveTo(8,0);g.lineTo(w-10,0);g.lineTo(w-10,3);g.lineTo(w-3,3);g.lineTo(w-3,7);g.lineTo(w,7);g.lineTo(w,h-7);g.lineTo(w-7,h-7);g.lineTo(w-7,h-2);g.lineTo(6,h-2);g.lineTo(6,h-5);g.lineTo(0,h-5);g.lineTo(0,6);g.lineTo(8,6);g.closePath();g.fill();
   g.fillStyle='#a7ad8a';g.fillRect(9,2,w-21,2);g.fillStyle='#344235';g.fillRect(7,h-6,w-18,3);
   for(let j=0;j<11;j++){g.fillStyle=progress>0?`hsl(${85+this.stage*((index*39+j*32+progress*540)%360-85)} 58% 75%)`:(j%3?'#4e5c48':'#95a37b');g.fillRect(5+(j*13+index*7)%(w-11),6+(j*7)%(h-11),2+j%3,1);}g.restore();
   if(progress>0&&!this.reduced)for(let j=0;j<26;j++){
    const age=progress*1.4-(j%3)*.075;if(age<0)continue;
    const vx=Math.sin(j*7.37+index)*54,vy=-22-(j%7)*7;
    const px=x+w/2+Math.sin(j*2.1)*w*.4+vx*age,py=r.y+h*.58+vy*age+74*age*age;
    this.rect(px,py,j%5===0?3:1+j%2,j%5===0?2:1,this.stage>.5?['#e2c3df','#b8dcdb','#ebd5ac','#b9dfbc'][j%4]:'#c2dba2',clamp(1-age/1.15)*.85);
   }
  }
  drawMoon(time){
   const g=this.ctx;
   const light=this.releaseAt===null?0:this.reduced?1:smooth((time-this.releaseAt)/3000);
   if(!this.moonPhase)return;
   const phase=this.moonPhase,r=29;
   g.save();g.globalAlpha=.62;g.translate(mix(125,588,phase),69-12*Math.sin(Math.PI*phase));
   g.beginPath();g.arc(0,0,r,Math.PI/2,Math.PI*1.5);
   for(let i=0;i<=48;i++){
    const a=-Math.PI/2+Math.PI*i/48;
    g.lineTo((2*phase-1)*r*Math.cos(a),r*Math.sin(a));
   }
   g.closePath();
   g.fillStyle='rgba(205,194,140,.25)';g.fill();
   g.strokeStyle='rgba(234,219,157,.45)';g.lineWidth=.8;g.stroke();g.clip();
   if(light>0){
    const halo=g.createRadialGradient(0,0,27,0,0,51);
    halo.addColorStop(0,'rgba(240,223,154,'+(.095*light)+')');halo.addColorStop(1,'rgba(240,223,154,0)');
    g.fillStyle=halo;g.fillRect(-51,-51,102,102);
   }
   g.beginPath();g.arc(0,0,29,0,Math.PI*2);
   g.fillStyle='rgba(192,181,130,'+(.045+.13*light)+')';g.fill();
   g.strokeStyle='rgba(234,219,157,'+(.36+.28*light)+')';g.lineWidth=.9;g.stroke();
   g.strokeStyle='rgba(214,199,146,'+(.22+.14*light)+')';g.lineWidth=.7;
   for(const [x,y,r] of [[-10,-8,6],[7,-16,3],[-15,7,3.3],[9,8,5.6],[15,-2,2],[-4,17,2.8]]){
    g.beginPath();g.ellipse(x,y,r,r*.76,-.45,.15,5.6);g.stroke();
   }
   g.restore();
  }
  setQuestions(mainCount,followups){
   // Server counters describe the question on screen, including restored follow-ups.
   const count=mainCount+followups;
   this.stage=smooth((mainCount-4)/5);
   while(this.spheres.length<count){
    const i=this.spheres.length,phase=i*2.39996;
    this.spheres.push(this.makeBody(i,52+(i*87)%234,phase));

   }
  }
  makeBody(index,pathX,phase){
   const r=17+(index*5)%9;
   return {pathX,x:pathX,r,size:r*2,phase,row:index*3%7,speed:1+.24*Math.sin(phase),born:performance.now(),
    tilt:phase,spin:.12*Math.cos(phase),dx:0,dy:0,vx:0,vy:0,twist:0,angular:0,cooldown:0,pick:Math.random()};
  }
  swim(b,q,t,dt,opening){
   const pace=1+.28*Math.sin(t*.44+b.phase);
   const pass=opening>=Math.max(6,b.r-16);
   const stop=303-b.r-12*b.row;
   if(!this.reduced)b.pathX+=dt*(7+q*12)*b.speed*pace;
   if(!pass && (b.rising===undefined || b.pathX<330))b.pathX=Math.min(b.pathX,stop);
   if(b.pathX>720+b.size){b.pathX=-b.size;b.atEdge=false;b.pick=Math.random();}
   const sway=b.phase+t*(.65+.18*b.speed);
   const pulse=(t+b.phase*2)%(5+b.speed);
   const stroke=this.reduced||pulse>=.72?0:Math.sin(Math.PI*pulse/.72)**2;
   const x=b.pathX+3*Math.sin(sway)-12*stroke;
   const water=this.surface(x,q,t);
   const depth=Math.max(0,this.bottom(x,q,t)-water-b.r);
   const y=water+depth*(.03+.10*b.row)+2*Math.sin(sway*.84)-stroke*(b.row===0?15:4);
   return {x,y,water,sway};
  }
  drawWireSphere(g,r,yaw,tilt,flatten){
   const cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
   const points=mesh.vertices.map(([x,y,z])=>{
    const side=x*cy+z*sy,depth=z*cy-x*sy;
    const h=y*ct-depth*st,d=y*st+depth*ct;
    const scale=r/(1-.19*d*flatten);
    return [side*scale,h*scale,d];
   });
   g.lineJoin='round';
   if(this.stage>0){
    for(const [i,j,k] of mesh.faces){
     const a=points[i],b=points[j],c=points[k],light=(a[2]+b[2]+c[2])/3;
     if(light<=0)continue;
     g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();
     g.fillStyle='hsla('+(90+this.stage*(65+100*light))+',48%,64%,'+(this.stage*(.055+.23*light))+')';g.fill();
    }
   }
   for(const [i,j] of mesh.edges){
    const a=points[i],b=points[j],light=clamp(.46+(a[2]+b[2])*.32);
    g.lineWidth=.52+.63*light;
    g.strokeStyle='hsla('+(82+16*this.stage)+',80%,'+(55+17*light)+'%,'+(.12+.83*light)+')';
    g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
   }
  }
  gateOpening(time){
   // The gap widens continuously while each visible stone lifts.
   let opening=0;
   for(const start of this.removed.values())opening+=this.reduced?1:smooth((time-start)/1400);
   if(this.releaseAt!==null){
    if(this.releaseAt<0)opening=9;
    else for(const stone of this.releasePlan)opening+=this.reduced?1:smooth((time-this.releaseAt-stone.delay)/1400);
   }
   return opening;
  }
  drawSpheres(q,t,time,dt){
   if(this.overflow)return;
   const g=this.ctx,opening=this.gateOpening(time);
   for(const b of this.spheres){
    const pose=this.swim(b,q,t,dt,opening);
    b.x=pose.x;b.y=pose.y;
    this.trackEdge(b,b.r);
    this.trackSurface(b,pose.water,dt);
    g.save();g.translate(b.x,b.y);g.globalAlpha=this.reduced?1:smooth((time-b.born)/570);
    const radius=b.r*(.29+.71*this.fill);
    this.drawWireSphere(g,radius,t*.74*b.speed+b.phase,.30+.22*Math.sin(t*.4+b.phase),1);
    if(this.swellAge<1 && !this.reduced){
     for(let i=0;i<10;i++){
      const angle=i*2.4+b.phase, reach=radius*(.7+this.swellAge*1.6);
      this.rect(Math.cos(angle)*reach,Math.sin(angle)*reach,2,2,i%2?'#d7e7ab':'#b7e9df',1-this.swellAge);
     }
    }
    g.restore();
   }
  }
  startOverflow(image){
   if(!image){
    // Keep the river playable when an answer has no scored motif, or its file fails.
    const tile=document.createElement('canvas');tile.width=tile.height=72;
    const ctx=tile.getContext('2d');ctx.translate(36,36);
    this.drawWireSphere(ctx,27,.6,.24,1);image=tile;
   }
   if(this.overflow)return;
   const cloud=this.overflow={started:performance.now(),sprites:[],visitors:[],sources:[],sourceIndex:0,arrivalIn:0,secondIn:0,bodies:this.spheres,keys:new Set(),
    swimmer:{x:340,depth:.4,vx:0,vy:0,facing:1},pointer:null,touchId:null,splashClock:0,soil:[],digClock:0};
   this.addVariant(image);
   const mono=document.createElement('canvas'),sprite=cloud.sprites[0];
   mono.width=sprite.width;mono.height=sprite.height;
   const ctx=mono.getContext('2d');ctx.drawImage(sprite,0,0);
   ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#93a778';ctx.fillRect(0,0,mono.width,mono.height);
   cloud.sprite=sprite;cloud.mono=mono;
   if(!cloud.bodies.length)this.setQuestions(1,0);
   cloud.capacity=Math.max(42,Math.min(88,Math.round((this.canvas.clientWidth||720)/8)));
   cloud.nextBirth=cloud.started+1600;
   const c=this.canvas,clear=()=>{cloud.keys.clear();cloud.pointer=null;cloud.touchId=null;};
   c.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==="ArrowUp"&&!e.repeat)this.leap();cloud.keys.add(e.key);}});
   c.addEventListener('keyup',e=>{if(cloud.keys.delete(e.key))e.preventDefault();});
   c.addEventListener('blur',clear);window.addEventListener('blur',clear);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
   const target=e=>{
    const rect=c.getBoundingClientRect();
    const x=clamp((e.clientX-rect.left)*720/rect.width,10,710);
    const y=(e.clientY-rect.top)*HEIGHT/rect.height,surface=this.surface(x,this.flow);
    const depth=clamp((y-surface)/Math.max(10,this.bed(x)-surface),0,1+10/Math.max(10,this.bed(x)-surface));
    if(y<surface-12 && !cloud.pointer?.above)this.leap();cloud.pointer={x,depth,above:y<surface-12};
   };
   c.addEventListener('pointerdown',e=>{
    if(cloud.touchId!==null||e.button!==0)return;
    c.focus({preventScroll:true});c.setPointerCapture(e.pointerId);cloud.touchId=e.pointerId;target(e);
    this.splash(cloud.pointer.x,this.surface(cloud.pointer.x,this.flow),0,.65);
   });
   c.addEventListener('pointermove',e=>{if(e.pointerId===cloud.touchId)target(e);});
   c.addEventListener('lostpointercapture',()=>{cloud.pointer=null;cloud.touchId=null;});
  }
  makeSprite(image){
   const sprite=document.createElement('canvas'),scale=100/Math.max(image.width,image.height);
   sprite.width=Math.max(1,Math.round(image.width*scale));sprite.height=Math.max(1,Math.round(image.height*scale));
   sprite.getContext('2d').drawImage(image,0,0,sprite.width,sprite.height);
   const tinted=document.createElement('canvas');tinted.width=sprite.width;tinted.height=sprite.height;
   const ink=tinted.getContext('2d');ink.drawImage(sprite,0,0);
   ink.globalCompositeOperation='source-atop';ink.fillStyle='#1c403a';ink.fillRect(0,0,tinted.width,tinted.height);
   sprite.underwater=tinted;
   return sprite;
  }
  addVariant(image){
   this.overflow.sprites.push(this.makeSprite(image));
  }
  setVisitorSources(sources){
   const cloud=this.overflow;
   if(cloud.sources[0]?.tag!==sources[0]?.tag)cloud.sourceIndex=0;
   cloud.sources=sources;
   if(!sources.length){cloud.arrivalIn=0;cloud.secondIn=0;}
  }
  advanceVisitors(dt){
   const cloud=this.overflow;
   if(!cloud.sources.length || dt<=0)return;
   cloud.arrivalIn-=dt;
   if(cloud.arrivalIn<=0){
    this.spawnVisitor();
    cloud.arrivalIn+=5;
    cloud.secondIn=Math.random()<.5?1.4:0;
   }else if(cloud.secondIn>0){
    cloud.secondIn-=dt;
    if(cloud.secondIn<=0)this.spawnVisitor();
   }
  }
  spawnVisitor(){
   const cloud=this.overflow;
   const source=cloud.sources[cloud.sourceIndex++%cloud.sources.length];
   if(cloud.visitors.length>=12){
    const oldest=cloud.visitors.shift();
    cloud.bodies.splice(cloud.bodies.indexOf(oldest),1);
   }
   const last=cloud.visitors.at(-1);
   let x=455+Math.random()*145;
   if(last && Math.abs(x-last.pathX)<48)x=x<528?x+76:x-76;
   const body=this.makeBody(4,x,Math.random()*Math.PI*2);
   body.row=3+Math.floor(Math.random()*3);
   body.group={sprites:[source.sprite]};
   body.word=Math.random()<.10?source.word:null;
   body.labelAge=0;
   body.rising=this.reduced?1:0;
   cloud.visitors.push(body);
   cloud.bodies.push(body);
  }
  trackSurface(body,water,dt){
   const depth=body.y-water;
   const last=body.surfaceDepth;
   body.surfaceDepth=depth;
   body.rippleRest=Math.max(0,(body.rippleRest||0)-dt);
   if(last===undefined || dt<=0 || Math.abs(body.x-(body.surfaceX??body.x))>60){
    body.surfaceX=body.x;return;
   }
   body.surfaceX=body.x;
   const speed=Math.abs(depth-last)/dt;
   if((depth<0)!==(last<0) && speed>16 && !body.rippleRest && body.x>0 && body.x<720){
    this.splash(body.x,water,body.vx||0,clamp(speed/100,.35,1.15),false);
    body.rippleRest=.15;
   }
  }
  splash(x,y,vx,force,audible=true){
   const cloud=this.surfaceEffects;
   if(audible)this.onSplash?.(force);
   if(cloud.rings.length>=15)cloud.rings.shift();
   cloud.rings.push({x,y,t:0,force});
   const count=this.reduced?2:Math.round(4+6*force);
   for(let i=0;i<count&&cloud.spray.length<95;i++){
    const direction=Math.random()*2-1;
    cloud.spray.push({x,y,base:y,vx:direction*(23+Math.random()*55)*force+vx*.15,
     vy:-(24+Math.random()*52)*force,life:0,size:.65+Math.random()*1.2});
   }
  }
  leap(){
   const p=this.overflow.swimmer;
   if(p.air>0)return;
   p.air=.01;p.lift=this.reduced?120:315;
   this.splash(p.x,this.surface(p.x,this.flow),p.vx,1.4);
  }
  moveShadow(q,t,dt){
   const cloud=this.overflow,p=cloud.swimmer,keys=cloud.keys,goal=cloud.pointer;
   let x=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
   let y=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
   if(goal){x=clamp((goal.x-p.x)/35,-1,1);y=clamp((goal.depth-p.depth)*4,-1,1);}
   const response=1-Math.exp(-dt*11);
   p.vx=mix(p.vx,x*200,response);p.vy=mix(p.vy,y*2.35,response);
   p.x=clamp(p.x+p.vx*dt,11,709);const depthRange=Math.max(6,this.bed(p.x)-this.surface(p.x,q,t)-5);
   p.depth=clamp(p.depth+p.vy*dt,0,1+10/depthRange);
   if(Math.abs(p.vx)>5)p.facing=Math.sign(p.vx);
   const water=this.surface(p.x,q,t),deep=Math.max(6,this.bed(p.x)-water-5);
   p.y=water+3+p.depth*deep;p.drive=clamp((Math.abs(p.vx)+Math.abs(p.vy)*37)/170);
   if(p.air>0){
    p.lift-=610*dt;p.air+=p.lift*dt;p.y-=Math.max(0,p.air);p.drive=1;
    if(p.air<=0){p.air=0;this.splash(p.x,water,p.vx,1.9);}
   }
   cloud.splashClock=Math.max(0,cloud.splashClock-dt);
   const digging=p.air<=0 && p.y>=this.bed(p.x)-3;
   cloud.digClock=Math.max(0,cloud.digClock-dt);
   if(digging && (Math.abs(x)+Math.abs(y)>.04) && cloud.digClock===0 && cloud.soil.length<30){
    cloud.soil.push({x:p.x+p.facing*10,y:this.bed(p.x),vx:-p.facing*(6+Math.random()*17),vy:-15-Math.random()*23,age:0,r:1.5+Math.random()*2});
    cloud.digClock=this.reduced?.22:.08;
   }
   if(!digging && p.drive>.2&&cloud.splashClock<=0){
    this.splash(p.x+p.facing*8,water+1,p.vx,.45+.55*p.drive);
    cloud.splashClock=.16+.18*p.depth;
   }
   this.paintFish(p,dt,1,digging);
   if(!cloud.school){
    cloud.school=[p,...[.47,.37,.31].map((scale,i)=>({x:p.x-(i+1)*14,y:p.y+8,
     sizeScale:scale,facing:p.facing,vx:0,vy:0,drive:0,stroke:i*1.6}))];
   }
   for(let i=1;i<cloud.school.length;i++){
    const f=cloud.school[i],lead=cloud.school[i-1];
    const targetX=clamp(lead.x-lead.facing*(i===1?32:19),10,710);
    const nextX=mix(f.x,targetX,1-Math.exp(-dt*(2.8-i*.28)));
    const top=this.surface(nextX,q,t),floor=this.bed(nextX);
    const targetY=clamp(lead.y+(i===2?-13:9)+Math.sin(t*1.4+i)*3,top+3,Math.max(top+3,floor-3));
    const nextY=mix(f.y,targetY,1-Math.exp(-dt*2.4));
    f.vx=dt?(nextX-f.x)/dt:0;f.vy=dt?(nextY-f.y)/(dt*60):0;
    f.x=nextX;f.y=nextY;f.drive=clamp(Math.hypot(f.vx,f.vy*60)/110);
    if(Math.abs(f.vx)>4)f.facing=Math.sign(f.vx);
    this.paintFish(f,dt,f.sizeScale,false);
   }
  }
  paintFish(p,dt,scale,digging){
   const g=this.ctx;
   g.save();g.translate(p.x,p.y);g.scale(p.facing*scale,scale);
   if(digging)g.globalAlpha=.57;
   p.stroke=(p.stroke||0)+(this.reduced?0:dt*(3.6+10*p.drive));
   const waist=Math.sin(p.stroke)*(1.8+2.8*p.drive);
   const beat=Math.sin(p.stroke-.95)*(4.5+7*p.drive);
   g.fillStyle='rgba(3,13,14,.83)';g.beginPath();
   g.moveTo(20,0);g.bezierCurveTo(14,-7,3,-8,-7,-4+waist);
   g.quadraticCurveTo(-16,-2+waist,-23,-6+beat);g.quadraticCurveTo(-20,beat*.7,-25,6+beat);
   g.quadraticCurveTo(-17,4+beat*.5,-9,3+waist);g.bezierCurveTo(0,8,14,5,20,0);g.fill();
   g.strokeStyle='rgba(156,195,174,.35)';g.lineWidth=.8;g.beginPath();g.moveTo(-5,-4+waist);g.quadraticCurveTo(6,-7,13,-3);g.stroke();g.restore();
  }
  drawSoil(dt){
   const g=this.ctx,cloud=this.overflow;g.save();
   for(const grain of cloud.soil){
    grain.age+=dt;grain.x+=grain.vx*dt;grain.y+=grain.vy*dt;grain.vy+=65*dt;
    g.globalAlpha=Math.max(0,1-grain.age/.85);g.fillStyle='#998365';
    g.fillRect(grain.x,grain.y,grain.r*1.4,grain.r);
   }
   cloud.soil=cloud.soil.filter(grain=>grain.age<.85);g.restore();
  }
  wishGlyphs(text){
   const initial='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
   const medial='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
   const final=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
   const chars=[],normalized=text.normalize('NFC');
   const parts=typeof Intl.Segmenter==='function'
    ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(normalized),part=>part.segment)
    : Array.from(normalized);
   for(const part of parts){
    const code=part.codePointAt(0)-0xac00;
    if(part.length===1 && code>=0 && code<11172){
     chars.push(initial[Math.floor(code/588)],medial[Math.floor(code/28)%21]);
     if(code%28)chars.push(final[code%28]);
    }else if(part.trim())chars.push(part);
   }
   return chars;
  }
  setWishLetters(text){
   const cloud=this.overflow;
   if(!cloud || !text || cloud.letters?.text===text)return;
   cloud.letters={text,chars:this.wishGlyphs(text),index:0,wait:0,particles:[],peerWords:[],pending:[],credit:0};
  }
  setPeerWords(words){
   const stream=this.overflow?.letters;
   if(stream)stream.peerWords=[...new Set(words.filter(w=>typeof w==='string' && w.trim()))].map(w=>this.wishGlyphs(w));

  }
  drawWishLetters(q,t,dt){
   const cloud=this.overflow,stream=cloud.letters;
   if(!stream?.chars.length)return;
   const g=this.ctx;
   stream.wait-=dt;
   if(stream.wait<=0 && stream.particles.length<40){
    const depth=.13+Math.random()*.66;
    // Save one guest glyph of credit per five personal glyphs. Emit intact word bursts.
    if(!stream.pending.length && stream.peerWords.length && stream.credit>=1){
     const word=stream.peerWords[Math.floor(Math.random()*stream.peerWords.length)];
     if(stream.credit+1e-6>=word.length)stream.pending=word.slice();
    }
    let char;
    if(stream.pending.length){char=stream.pending.shift();stream.credit-=1;}
    else{
     char=stream.chars[stream.index];stream.index=(stream.index+1)%stream.chars.length;
     if(stream.peerWords.length)stream.credit=Math.min(60,stream.credit+.2);
    }
    stream.particles.push({char,alpha:.1+Math.random()*.7,x:2,depth,
     y:mix(this.surface(2,q,t),this.bottom(2,q,t),depth),vx:0,vy:0,
     speed:22+Math.random()*9,phase:Math.random()*6.28,cooldown:0,angle:0});
    stream.wait=.7+Math.random()*.28;
   }
   g.save();g.font='15px sans-serif';g.fillStyle='#dbedcb';g.textAlign='center';g.textBaseline='middle';
   for(const letter of stream.particles){
    letter.cooldown-=dt;
    for(const fish of cloud.school){
    const dx=letter.x-fish.x,dy=letter.y-fish.y,reach=26*(fish.sizeScale||1);
    if(letter.cooldown<=0 && dx*dx+dy*dy<reach*reach){
     const distance=Math.hypot(dx,dy)||1;
     letter.vx=dx/distance*52+fish.vx*.4;
     letter.vy=dy/distance*58+fish.vy*10;
     letter.angle=dx<0?-.55:.55;
     letter.cooldown=.65;break;
    }
    }
    letter.x=Math.max(0,letter.x+(letter.speed+letter.vx)*dt);
    const surface=this.surface(letter.x,q,t),bottom=Math.max(surface,this.bottom(letter.x,q,t));
    const target=mix(surface,bottom,letter.depth);
    letter.y+=((target-letter.y)*2+letter.vy+Math.sin(t+letter.phase)*3)*dt;
    letter.y=clamp(letter.y,surface,bottom);
    const decay=Math.exp(-dt*2.8);
    letter.vx*=decay;letter.vy*=decay;letter.angle*=decay;
    g.save();g.globalAlpha=letter.alpha;g.translate(letter.x,letter.y);
    g.rotate(letter.angle+.09*Math.sin(t+letter.phase));g.fillText(letter.char,0,0);g.restore();
   }
   g.restore();
   stream.particles=stream.particles.filter(letter=>letter.x<732);
  }
  drawOverflow(q,time,dt){
   const cloud=this.overflow,age=this.reduced?0:(time-cloud.started)/1000;
   const g=this.ctx,p=cloud.swimmer,t=this.reduced?0:time/1000;
   this.advanceVisitors(dt);
   this.moveShadow(q,t,dt);
   const bins=new Map(),opening=this.gateOpening(time);
   const ownCount=cloud.bodies.length-cloud.visitors.length;
   if(time>=cloud.nextBirth && ownCount<cloud.capacity){
    const i=ownCount;
    let parent=cloud.bodies[(i*17+3)%i];
    if(parent.rising!==undefined)parent=cloud.bodies[0];
    const child=this.makeBody(i,parent.pathX-3,Math.random()*Math.PI*2);
    child.born=time;child.bud=true;child.row=(parent.row+1+i%5)%7;
    cloud.assignGroup?.(child,i);cloud.bodies.push(child);cloud.nextBirth=time+390;
   }
   for(const b of cloud.bodies){
    const emerging=b.rising!==undefined && b.rising<1;
    if(emerging)b.rising=Math.min(1,b.rising+dt/5);
    const {x,y:anchorY,water,sway}=this.swim(b,q,t,emerging?dt*b.rising:dt,opening);
    const glide=Math.cos(sway*.64+b.phase);
    const morph=this.reduced?1:smooth((time-cloud.started)/1600);
    b.enter=b.bud?smooth((time-b.born)/550):1;
    // Each floating body's displaced position survives frames and is pulled back by buoyancy.
    b.vx=(b.vx-b.dx*2.4*dt)*Math.exp(-2.1*dt);b.vy=(b.vy-b.dy*9*dt)*Math.exp(-2.05*dt);
    b.dx=clamp(b.dx+b.vx*dt,-115,115);b.dy=clamp(b.dy+b.vy*dt,-78,26);
    b.angular*=Math.exp(-2.5*dt);b.twist+=b.angular*dt;
    b.x=x+b.dx;b.y=anchorY+b.dy;b.cooldown=Math.max(0,b.cooldown-dt);
    if(emerging){
     b.y=mix(this.bed(b.x)+b.size*.72,b.y,smooth(b.rising));
     if(b.rising>.2 && b.rising<.65 && cloud.soil.length<30 && Math.random()<dt*6){
      cloud.soil.push({x:b.x+(Math.random()-.5)*b.r,y:this.bed(b.x),vx:(Math.random()-.5)*14,vy:-10-Math.random()*14,age:0,r:1+Math.random()});
     }
    }
    this.trackSurface(b,water,dt);
    for(const p of cloud.school){
     if(b.cooldown>0)break;
     if(p.drive<=.13)continue;
     const scale=p.sizeScale||1;
     const dx=b.x-p.x,dy=b.y-p.y,distance=Math.hypot(dx,dy);
     const reach=(26+9*p.drive)*scale+b.size*.5;
     if(distance<reach){
      const impulse=((1-distance/reach)*115+32)*(p.air>0?2.2:1)*scale;
      b.vx=clamp(b.vx+dx/Math.max(1,distance)*impulse+p.vx*.42,-230,230);
      b.vy=clamp(b.vy-impulse*(.72+p.drive*.5),-225,150);
      b.angular+=clamp((dx+p.vx*.18)*.10,-4.6,4.6);b.cooldown=.36;
     }
    }
    if(b.x< -55||b.x>775)continue;
    // A spatial grid limits impulse propagation to neighboring, touching images.
    const bx=Math.floor(b.x/32),by=Math.floor(b.y/32);
    for(let yy=by-1;yy<=by+1;yy++)for(let xx=bx-1;xx<=bx+1;xx++){
     const nearby=bins.get(yy*64+xx);
     if(!nearby)continue;
     for(const other of nearby){
      const dx=b.x-other.x,dy=b.y-other.y,d=Math.hypot(dx,dy);
      if(d<.1||d>(b.size+other.size)*.29)continue;
      const nx=dx/d,ny=dy/d,relative=(other.vx-b.vx)*nx+(other.vy-b.vy)*ny;
      if(relative<18)continue;
      const impulse=Math.min(74,relative*.38);
      b.vx+=nx*impulse;b.vy+=ny*impulse;other.vx-=nx*impulse;other.vy-=ny*impulse;
     }
    }
    const key=by*64+bx;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(b);
    const pool=b.group?.sprites;const sprite=pool?.[Math.floor((b.pick||0)*pool.length)]||cloud.sprite;
    const size=b.size/Math.max(sprite.width,sprite.height),w=sprite.width*size,h=sprite.height*size;
    const heading=b.tilt+age*b.spin*.48+.13*Math.sin(sway)+.18*glide+b.twist;
    const reach=(Math.abs(Math.cos(heading))*w+Math.abs(Math.sin(heading))*h)/2;
    this.trackEdge(b,reach);
    if(emerging){
     g.save();g.beginPath();
     g.moveTo(b.x-b.size,0);g.lineTo(b.x+b.size,0);
     for(let edge=b.x+b.size;edge>=b.x-b.size;edge-=2)g.lineTo(edge,this.bed(edge));
     g.closePath();g.clip();
    }
    g.save();g.imageSmoothingEnabled=true;g.translate(b.x,b.y);
    if(morph<1){
     g.globalAlpha=1-morph;
     this.drawWireSphere(g,b.r,t*.74*b.speed+b.phase,.30+.22*Math.sin(t*.4+b.phase),1);
    }
    g.rotate(heading);g.globalAlpha=b.enter*morph*(1-b.row*.037);
    g.drawImage(sprite,-w/2,-h/2,w,h);g.restore();
    if(b.y+b.size*.7>water){
     // Tint only the submerged portion of the texture, preserving transparent margins.
     g.save();g.beginPath();g.rect(b.x-b.size,water,b.size*2,Math.max(0,this.bottom(b.x,q,t)-water));g.clip();
     g.translate(b.x,b.y);g.rotate(heading);
     g.globalAlpha=WATER_OPACITY*b.enter*morph;g.drawImage(sprite.underwater,-w/2,-h/2,w,h);g.restore();
    }
    if(emerging)g.restore();
   }
   this.drawWishLetters(q,t,dt);
   this.drawSoil(dt);
   g.save();g.font='500 12px sans-serif';g.textAlign='center';g.textBaseline='bottom';
   g.fillStyle='#e4f1be';g.shadowColor='#07100a';g.shadowBlur=3;
   for(const b of cloud.visitors){
    if(!b.word || b.rising<.26 || b.labelAge>=3.6)continue;
    b.labelAge+=dt;
    g.globalAlpha=1-smooth((b.labelAge-2.4)/1.2);
    g.fillText(b.word,clamp(b.x,22,698),b.y-b.r-4);
   }
   g.restore();
  }
  trackEdge(body,reach){
   const right=body.x+reach;
   if(right<716){body.atEdge=false;return;}
   if(right<720 || body.atEdge || body.x-reach>720)return;
   body.atEdge=true;
   const nearby=this.edgeGlints.some(glint=>Math.abs(glint.y-body.y)<12);
   if(!nearby && this.edgeGlints.length<6)this.edgeGlints.push({y:body.y,age:0});
  }
  drawEdgeGlints(dt){
   if(!this.edgeGlints.length)return;
   const g=this.ctx;
   g.save();g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=12;
   for(const glint of this.edgeGlints){
    glint.age+=dt;
    const fade=1-clamp(glint.age/.4);
    g.globalAlpha=fade*(this.reduced?.32:.68);
    for(let i=0;i<9;i++){
     const angle=(i-4)*.34,spread=(1-fade)*18+4;
     g.fillRect(718-Math.cos(angle)*spread*(.5+(i%3)*.28),glint.y+Math.sin(angle)*spread,1+(i%2),1+(i%2));
    }
    g.fillRect(715.5,glint.y-18*fade,4.5,36*fade);
    g.fillRect(720-12*fade,glint.y,12*fade,3);
   }
   g.restore();this.edgeGlints=this.edgeGlints.filter(glint=>glint.age<.4);
  }
  drawSplashes(dt){
   const cloud=this.surfaceEffects,g=this.ctx;
   // Rings and airborne drops cross the foreground even when the river is crowded.
   g.save();g.lineWidth=.85;
   for(const ring of cloud.rings){
    ring.t+=dt;g.strokeStyle='rgba(185,220,206,'+(1-ring.t)*.59+')';g.beginPath();
    g.ellipse(ring.x,ring.y,3+ring.t*(18+12*ring.force),1+ring.t*3.3,0,0,Math.PI*2);g.stroke();
   }
   cloud.rings=cloud.rings.filter(r=>r.t<1);
   for(const drop of cloud.spray){
    drop.life+=dt;drop.x+=drop.vx*dt;drop.y+=drop.vy*dt;drop.vy+=185*dt;
    g.fillStyle='rgba(208,231,221,.86)';g.beginPath();g.ellipse(drop.x,drop.y,drop.size*.68,drop.size,.22,0,Math.PI*2);g.fill();
   }
   cloud.spray=cloud.spray.filter(d=>d.y<=d.base+2&&d.life<1.2);g.restore();
  }
  addInterjection(text){
   if(!text)return;
   const sphere=this.spheres[this.spheres.length-1];
   this.words.push({text,x:sphere?.x??58,age:0});
   this.words=this.words.slice(-3);
  }
  drawWords(q,t,dt){
   const g=this.ctx;
   g.save();g.font='15px sans-serif';g.textAlign='center';g.textBaseline='bottom';
   g.shadowColor='#07100a';g.shadowBlur=3;
   for(const [i,word] of this.words.entries()){
    word.age+=dt;
    if(!this.reduced)word.x+=dt*(4+q*15);
    const x=clamp(word.x,25,695);
    const y=this.surface(x,q,t)-35-(i%2)*15-(this.reduced?0:word.age*1.6);
    g.globalAlpha=this.reduced?1:1-smooth((word.age-3.8)/1.2);
    g.fillStyle='#e8efdb';g.fillText(word.text,x,y,100);
   }
   g.restore();
   this.words=this.words.filter(word=>word.age<5);
  }
  tick(time){if(!document.hidden&&this.inView)this.draw(time);else this.lastTime=time;requestAnimationFrame(this.tick);}
  draw(time){
   const dt=this.lastTime===null?0:clamp((time-this.lastTime)/1000,0,.1);this.lastTime=time;this.advanceWater(dt);this.swellAge+=dt;this.fill=mix(this.fill,this.releaseAt!==null?1:clamp(this.answersGiven/9),this.reduced?1:1-Math.exp(-dt*2.6));const target=this.targetFlow(time);this.flow=this.reduced?target:mix(this.flow,target,1-Math.exp(-dt*3));
   const q=this.flow,t=this.reduced?0:time/1000;this.waterTravel+=dt*(2+q*10);const g=this.ctx;g.fillStyle='#060807';g.fillRect(0,0,720,HEIGHT);
   for(const s of this.stars){const a=.13+.5*(.5+.5*Math.sin(t*.7+s.p));this.rect(s.x,s.y,s.s,s.s,'#e0ece0',a);if(s.s===2){this.rect(s.x-2,s.y,5,1,'#d2efa2',a*.45);this.rect(s.x,s.y-2,1,5,'#d2efa2',a*.45);}}
   this.drawMoon(time);
   for(let x=0;x<720;x+=5){const y=this.bed(x);this.rect(x,y,5,HEIGHT-y,'#332f26');if(x>this.wetFront)this.rect(x,y,5,1,'#1e2c1b');}
   for(const p of this.pebbles)this.rect(p.x,p.y,p.s+1,p.s,p.c>.78?'#48543b':'#25331f',.65);
   this.drawWater(q,t,time);this.drawSpheres(q,t,time,dt);if(this.overflow)this.drawOverflow(q,time,dt);this.drawSplashes(dt);this.drawWords(q,t,dt);for(let i=8;i>=0;i--)this.rock(this.rocks[i],i,time);
   for(const w of this.waterWords){
    w.age+=dt;w.x+=this.reduced?0:dt*10;
    g.save();g.translate(w.x,this.surface(w.x,q,t)-2);g.transform(1,-.08,.32,.62,0,0);
    g.font='17px sans-serif';g.globalAlpha=.85*(1-smooth((w.age-2)/2));g.fillStyle='#416857';g.fillText(w.text,1,2);
    g.fillStyle='#d3efd2';g.fillText(w.text,0,0);g.restore();
   }
   this.waterWords=this.waterWords.filter(w=>w.age<4);
   this.drawEdgeGlints(dt);
  }
 }
 root.WishLandscape=WishLandscape;root.WishFlow={ORDER,LEVELS,smooth};
})(window);
