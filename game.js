'use strict';
const $=id=>document.getElementById(id);
let state='menu',time=0,last=0,modeTime=0,buttons={},heroPress='',safeSide;
let best=0,mute=false,sound;
try{best=Number(localStorage.getItem('moonhop-high'))||0;mute=localStorage.getItem('moonhop-silent')==='1'}catch{}
function save(){try{localStorage.setItem('moonhop-high',String(best));localStorage.setItem('moonhop-silent',mute?'1':'0')}catch{}}
function audioOn(){
 if(mute)return;
 try{if(!sound)sound=new (window.AudioContext||window.webkitAudioContext)();if(sound.state==='suspended')sound.resume()}catch{}
}
function note(freq,duration=.08,delay=0,dest=freq,vol=.035,type='sine'){
 if(!sound||mute)return;
 const o=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime+delay;
 o.type=type;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(dest,t+duration);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(v);v.connect(sound.destination);o.start(t);o.stop(t+duration+.01)
}
function tune(arr,d=.085){arr.forEach((f,i)=>note(f,.23,i*d,f,.061,'triangle'))}
function resize(){
 let rect=screenEl.getBoundingClientRect(),width=rect.width,height=rect.height;
 if(!width||!height)return;
 layoutScale=Math.min(width/216,height/330,Math.max(height/468,Math.min(width/216,height/416)));
 if(width>height*2.15)layoutScale=height/330;
 W=R(width/layoutScale);H=R(height/layoutScale);C=F(W/2);
 screenEl.width=W;screenEl.height=H;ctx.imageSmoothingEnabled=false;
 const safe=getComputedStyle($('insets'));T=R(parseFloat(safe.paddingTop)/layoutScale);
 B=H-R(parseFloat(safe.paddingBottom)/layoutScale);
 V=B-T;safeSide=R(Math.max(parseFloat(safe.paddingRight),parseFloat(safe.paddingLeft))/layoutScale);
 if(V<315&&H<400){T=0;B=H;V=H}
 createSky();buttons={};sync()
}
function place(id,x,y,w,h,aria){
 let el=$(id);let sig=[x,y,w,h,aria,W,H].join('|');
 if(buttons[id]===sig)return;buttons[id]=sig;
 el.style.cssText='left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%';
 el.setAttribute('aria-label',aria);el.hidden=false
}
function sync(){
 buttons={};for(let id of ['music','audio','extra','play','home'])$(id).hidden=true;
 if(state==='menu'||state==='playing'){
 let margin=Math.max(10+safeSide,R((W-530)/2)),y=T+10;
 place('music',W-margin-81,y-2,26,27,musicEnabled?'Выключить музыку':'Включить музыку');
 place('audio',W-margin-53,y-2,26,27,mute?'Включить звук':'Выключить звук');
 place('extra',W-margin-25,y-2,27,27,state==='menu'?'Как играть':'Пауза')
 }
}
function topBar(){
 const menu=state==='menu'||state==='help',margin=Math.max(10+safeSide,R((W-530)/2)),y=T+10;
 if(menu){
 let s=best+' М',w=35+textWidth(s);badge(margin,y,w,23);
 trophy(margin+12,y+10);label(s,margin+24,y+7,light,1,'left',1)
 }else{
 let s=score+' М',w=Math.max(38,textWidth(s)+9);
 badge(margin,y,w,23);label(s,margin+w/2,y+7,light,1,'center',1);
 let off=margin+w+8;
 if(off+65>W-margin-81){
 badge(off-4,y,45,23);star(off+5,y+10);label((boost>0?5:charge)+'/5',off+15,y+7,light,1,'left')
 }else{
 badge(off-4,y,68,23);
 for(let i=0;i<5;i++){
 let x=off+6+i*12;
 if(i<charge||boost>0)star(x,y+10);else{
 sprite(['....a....','...aaa...','...aba...','aaabbbaaa','.abbbbba.','..abbba..','.abbabba.','.aa...aa.'],{a:'#b8a5ee',b:'#372d68'},x-4,y+6)
 }
 }
 }
 }
 const x=W-margin-51;
 badge(x-28,y,23,23);
 sprite(['...wwwwwwww','...wwwwwwww','...w......w','...w......w','...w......w','...w......w','...w...wwww','.www..wwwww','wwww...www.','www........'],{w:mute?'#998fb9':light},x-22,y+6);
 if(!musicEnabled||mute)for(let i=0;i<13;i++)box(x-23+i,y+16-i,2,2,'#ff836d');
 badge(x,y,23,23);speaker(x+11,y+10,mute);
 badge(x+28,y,23,23);
 if(menu){label('?',x+39,y+5,light,1.5)}else{box(x+35,y+6,3,10,light);box(x+41,y+6,3,10,light)}
}
function mainButton(y,txt,aria,icon=true){
 const w=txt.length>8?158:132,x=C-w/2,h=39,dy=heroPress==='play'?2:0;
 place('play',x-3,y-3,w+6,h+7,aria);
 cut(x-2,y+2,w+4,h+1,7,'#22123f');cut(x-2,y-2+dy,w+4,h+3-dy,7,'#231337');
 cut(x,y+dy,w,h-1-dy,5,'#c5563a');cut(x,y+dy,w,h-4-dy,5,'#ff912e');
 cut(x+1,y+dy,w-2,h-7,4,'#ffcf45');cut(x+2,y+1+dy,w-4,15,3,'#ffdf59');
 box(x+5,y+1+dy,w-10,2,'#fff6a1');box(x+3,y+3+dy,3,2,'#fff6a1');box(x+2,y+5+dy,2,6,'#fff6a1');
 const start=C-R((textWidth(txt,2)+(icon?19:0))/2);
 if(icon)for(let i=0;i<7;i++)box(start+i*2,y+9+i+dy,2,15-i*2,'#372040');
 label(txt,start+(icon?19:0),y+11+dy,'#ffef87',2,'left');label(txt,start+(icon?19:0),y+10+dy,'#361c40',2,'left')
}
function isTouch(){return navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches}
function menuScene(t){
 background(t);
 const cy=R(T+V*.467),z=V<358?.86:1,ay=cy+R(40*z+sin(t*1.95)*2);
 glow(C,cy,95,'#ffd7af92');glow(C,cy,66,'#ffdf9cb2');
 const size=R(99*z);draw(lunar,C-F(size/2),cy-F(size/2),size,size);
 // Satellites
 for(const sign of [-1,1]){
 let x=C+sign*R(Math.min(157,W*.435)),y=cy+R(sign*-V*.067+sin(t*1.75+sign)*3);
 platform(x,y,sign===1?41:46,16,0);
 glow(x,y-17,16,'#ffe05c89');star(x,y-17+sin(t*2+sign)*2);
 if(W>350){
 platform(C+sign*Math.min(300,W*.39),cy+sign*57+sin(t+sign)*2,66,23);
 sparkle(C+sign*135,cy+sign*59,3,'#ffdf7b')
 }
 }
 for(let [i,j,k] of [[-60,-17,2],[57,8,3],[-45,-40,2],[52,-35,1],[-54,21,3],[38,-42,2]]){
 sparkle(C+i,cy+j,R(k+.6*sin(t*3+i)),'#fff9a3')
 }
 garden(C,ay,z);ellipse(C,ay-1,24*z,2,'#227574');
 cat(C,ay-1,z*2.5,t,0,1,true);
 topBar();
 let ly=R(T+V*.158+sin(t*1.5)*1.5);
 draw(logo,C-93,ly);
 sparkle(C-86,ly+3,R(3+sin(t*3)),light);sparkle(C+76,ly+26,R(2+sin(t*3+1)),light);
 const btnY=R(T+V*.757);if(state==='menu')mainButton(btnY,'ИГРАТЬ','Играть');
 const hint='ВЕДИ ПАЛЬЦЕМ ПО ЭКРАНУ',touch=isTouch();
 const sy=R((B+btnY+39)/2)-4;
 const msg=touch?hint:'МЫШЬ ИЛИ СТРЕЛКИ';
 label(msg,C,sy,'#fff5ed',1,'center',1)
}
let player,platforms,particles,scroll,peak,score,charge,boost,count,oldBest,newBest,topY,topX,gameTime,streak;
let pointer=null,target=0,keys=new Set(),guide=false;
const gravity=410,velocity=247;
function setMode(m){
 state=m;modeTime=0;heroPress='';pointer=null;keys.clear();sync();syncMusic()
}
function start(){
 oldBest=best;newBest=false;player={x:0,y:0,vy:velocity,vx:0,face:1};
 target=0;scroll=peak=score=charge=boost=count=topY=topX=gameTime=streak=0;guide=true;
 particles=[];platforms=[{x:0,y:0,w:64,k:0,base:0,phase:0,star:false}];
 fill();setMode('playing');tune([392,523,659])
}
function fill(){
 while(topY<scroll+V+100){
 let diff=clamp(topY/2150,0,1),n=platforms.length;
 let gap=topY===0?36:R(37+diff*15+Math.random()*9);
 let delta=(34+Math.random()*(30+diff*7))*(Math.random()<.5?1:-1);
 if(topY===0)delta=39;
 if(Math.abs(topX+delta)>83)delta=-delta;
 topX=clamp(R(topX+delta),-83,83);topY+=gap;
 let k=topY<240?0:Math.random()<.13+.21*diff?1:0;
 if(topY>430&&Math.random()<.2&&platforms[n-1]?.k!==2)k=2;
 let w=R(46-13*diff+Math.random()*5),phase=Math.random()*6.28;
 platforms.push({base:topX,x:topX,y:topY,w,k,phase,star:topY===36||Math.random()<.49,hit:0});
 }
}
function burst(x,y,c,n=8){
 for(let i=0;i<n;i++)particles.push({x,y,vx:Math.random()*85-42,vy:Math.random()*64-8,age:0,life:.27+Math.random()*.32,c})
}
function finish(){
 if(state!=='playing')return;
 newBest=score>oldBest;best=Math.max(score,best);save();setMode('end');
 if(newBest)tune([523,659,784,1047]);else tune([392,330,247],.12)
}
function update(dt){
 gameTime+=dt;
 let p=player;
 const dx=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
 if(dx){target=clamp(p.x+dx*50,-100,100);guide=false}
 const speed=boost>0?285:240;
 let wanted=clamp((target-p.x)*17,-speed,speed);
 p.vx+=(wanted-p.vx)*Math.min(1,dt*24);
 if(Math.abs(p.vx)>6)p.face=Math.sign(p.vx);
 p.x=clamp(p.x+p.vx*dt,-100,100);if(dx)target=p.x;
 let prev=p.y;
 if(boost>0){
 boost=Math.max(0,boost-dt);p.vy=boost>0?345:velocity*.7;
 if(Math.random()<.5)burst(p.x,p.y,'#ffdd56',2)
 if(boost===0){
 // A stable island under the end of the boost gives time to pick a route.
 const landing=platforms.reduce((a,b)=>Math.abs(a.y-p.y)<Math.abs(b.y-p.y)?a:b);
 landing.k=0;landing.w=Math.max(48,landing.w);
 landing.x=landing.base=clamp(R(p.x),-83,83);
 landing.star=false
 }
 }else p.vy-=gravity*dt;
 p.y+=p.vy*dt;
 for(let a of platforms){
 if(a.dead)continue;
 if(a.k===1)a.x=clamp(a.base+sin(gameTime*1.7+a.phase)*15,-87,87);
 if(a.star&&Math.abs(p.x-a.x)<(boost?34:15)&&Math.abs(p.y+10-a.y-16)<16){
 a.star=false;burst(a.x,a.y+16,'#fff18b',13);count++;
 if(boost<=0){
 charge++;tune([587+charge*65,784+charge*65],.055);
 if(charge===5){charge=0;boost=1.03;streak=.95;note(260,.83,0,1500,.075,'triangle');tune([659,784,988,1318],.12)}
 }
 }
 if(!boost&&p.vy<=0&&prev>=a.y&&p.y<=a.y&&Math.abs(p.x-a.x)<=a.w/2+5){
 p.y=a.y;p.vy=velocity;a.hit=gameTime;
 if(a.k===2){a.dead=true;burst(a.x,a.y,'#ff965b',23);note(210,.17,0,58,.04,'triangle')}
 else{burst(p.x,p.y,'#9bffe3',6);note(280+R(a.y/43)%5*19,.13,0,534,.039,'triangle')}
 break
 }
 }
 peak=Math.max(peak,p.y);scroll=Math.max(scroll,peak-V*.34);
 score=F(peak/5);
 if(score>best){best=score;if(score%10===0)save()}
 if(p.y<scroll-V*.22-20){finish();return}
 platforms=platforms.filter(a=>a.y>=scroll-V*.22-26);fill();
 for(let a of particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy-=110*dt;a.age+=dt}
 particles=particles.filter(a=>a.age<a.life);streak=Math.max(0,streak-dt)
}
function gameScene(){
 let p=player,base=B-V*.22+scroll,t=gameTime;
 background(t,scroll);space(scroll);
 if(W>240){
 let grad=g.createLinearGradient(0,0,W,0);
 for(let [x,col] of [[0,'#0c0c2ba8'],[C-128,'#0c0c2b85'],[C-101,'#0c0c2b00'],[C+101,'#0c0c2b00'],[C+128,'#0c0c2b85'],[W,'#0c0c2ba8']])grad.addColorStop(clamp(x/W,0,1),col);
 box(0,0,W,H,grad)
 }
 for(let a of platforms){
 if(a.dead)continue;
 let x=R(C+a.x),y=R(base-a.y);
 if(y<-27||y>H+20)continue;
 if(a.hit&&t-a.hit<.19)y+=R(sin((t-a.hit)/.19*Math.PI)*3);
 platform(x,y,a.w,a.y===0?17:12,a.k);
 if(a.star){
 let y1=y-16+R(1.6*sin(t*3+a.phase));
 glow(x,y1,13,'#fff18575');star(x,y1);
 if(sin(t*4+a.y)>.48)sparkle(x+6,y1-5,1,light)
 }
 }
 for(let a of particles){g.globalAlpha=1-a.age/a.life;box(C+a.x,base-a.y,2,2,a.c)}
 g.globalAlpha=1;
 let x=R(C+p.x),y=R(base-p.y);
 if(boost>0){
 glow(x,y,38,'#ffb838a3');
 for(let i=0;i<6;i++)box(x-7+i*3,y-4,3,R(18+Math.random()*18),i===2||i===3?'#fffbd2':'#ffb942');
 for(let i=0;i<15;i++)box(C+sin(i*17)*100,(t*440+i*37)%H,1,12,'#ffedab9e')
 }
 cat(x,y,.86,t,p.vy,p.face);
 if(guide&&state==='playing'){
 let touch=isTouch();
 let msg=touch?'ВЕДИ ПАЛЬЦЕМ':'МЫШЬ ИЛИ СТРЕЛКИ',yy=R(B-V*.083);
 let d=R(textWidth(msg)/2+11+sin(t*4)*2);
 badge(C-d-8,yy-7,d*2+16,22);label(msg,C,yy,light);
 for(let i=0;i<4;i++)for(let s of [-1,1]){box(C+s*(d-i),yy+3+i,2,1,'#ffcf50');box(C+s*(d-i),yy+3-i,2,1,'#ffcf50')}
 }
 if(streak>.15){label('ВЗЛЁТ!',C,T+50,'#ffea76',2,'center',2)}
 if(state==='playing')topBar()
}
function modal(){
 const help=state==='help',paused=state==='pause',h=help?246:203,y=R(T+(V-h)/2);
 box(0,0,W,H,'#0e0a32a6');
 cut(C-94,y-2,188,h+6,10,ink);cut(C-92,y,184,h,9,'#8273d4');cut(C-90,y+2,180,h-5,8,'#2a225b');
 cut(C-87,y+5,174,h-10,7,'#231d50');
 const heading=help?'КАК ИГРАТЬ':paused?'ПАУЗА':newBest?'РЕКОРД!':'ИТОГ';
 label(heading,C,y+17,'#ffe184',2,'center',2);
 if(help){
 let touch=isTouch();
 cat(C-60,y+70,.85,time,0,1,true);
 label(touch?'ВЕДИ ПАЛЬЦЕМ':'МЫШЬ ИЛИ СТРЕЛКИ',C-37,y+46,light,1,'left');
 label('МУН ПРЫГАЕТ САМ',C-37,y+59,'#beb6ff',1,'left');
 star(C-61,y+92,2);
 label('СОБЕРИ 5 ЗВЁЗД',C-37,y+83,light,1,'left');label('ДЛЯ УСКОРЕНИЯ',C-37,y+96,'#beb6ff',1,'left');
 platform(C-60,y+120,32,11,1);label('ОСТРОВ ДВИЖЕТСЯ',C-37,y+121,light,1,'left');
 platform(C-60,y+147,32,11,2);label('ОСТРОВ РУШИТСЯ',C-37,y+148,light,1,'left');
 mainButton(y+181,'ПОНЯТНО','Вернуться в меню',false)
 }else{
 label(score+' М',C,y+47,light,2,'center',2);
 let line=String(count),rec=String(best)+' М',length=42+textWidth(line)+textWidth(rec),left=C-R(length/2);
 star(left+5,y+84);label(line,left+16,y+81,light,1,'left');
 trophy(left+textWidth(line)+32,y+84);label(rec,left+textWidth(line)+43,y+81,light,1,'left');
 mainButton(y+110,paused?'ПРОДОЛЖИТЬ':'ЕЩЁ РАЗ',paused?'Продолжить':'Ещё раз',!paused);
 place('home',C-47,y+159,94,32,'В меню');label('В МЕНЮ',C,y+170,'#e1d9ff',1,'center',1)
 }
}
function render(){
 if(state==='menu'||state==='help')menuScene(time);
 else gameScene();
 if(state==='help'||state==='pause'||state==='end')modal()
}
function frame(now){
 let dt=Math.min(.06,(now-last)/1000);last=now;time+=dt;modeTime+=dt;
 if(state==='playing'){while(dt>0&&state==='playing'){let step=Math.min(dt,1/120);update(step);dt-=step}}
 render();requestAnimationFrame(frame)
}
function pause(){if(state==='playing'){save();setMode('pause')}}
function action(id){
 audioOn();
 if(id==='music'){toggleMusic();sync();return}
 if(id==='audio'){mute=!mute;audioOn();save();syncMusic();if(!mute)tune([523,784]);sync();return}
 if(id==='extra'){if(state==='playing')pause();else if(state==='menu')setMode('help');note(580);return}
 if(id==='home'||state==='help'){setMode('menu');note(440);return}
 if(id==='play'){
 if(state==='pause'){setMode('playing');target=player.x;note(587)}
 else if(state==='menu'||state==='end'&&modeTime>.23)start()
 }
}
for(const id of ['music','audio','play','extra','home']){
 $(id).addEventListener('pointerdown',()=>{heroPress=id;audioOn()});
 $(id).addEventListener('click',()=>{action(id);$(id).blur()})
}
function steer(e){
 if(!pointer||e.pointerId!==pointer.id||state!=='playing')return;
 let dx=(e.clientX-pointer.start)/layoutScale;
 if(!pointer.moved&&Math.abs(dx)>2)pointer.moved=true;
 if(pointer.moved){
 target=clamp(pointer.from+dx*1.35,-100,100);
 if(Math.abs(target)===100){pointer.from=target;pointer.start=e.clientX}
 }
}
screenEl.addEventListener('pointerdown',e=>{
 if(state!=='playing'||pointer)return;
 e.preventDefault();audioOn();screenEl.setPointerCapture(e.pointerId);
 pointer={id:e.pointerId,start:e.clientX,from:player.x,moved:false};guide=false;
 target=player.x
});
screenEl.addEventListener('pointermove',e=>{
 if(state!=='playing')return;
 if(pointer)steer(e);
 else if(e.pointerType==='mouse'&&e.movementX&&e.clientY/layoutScale>T+40){target=clamp(e.clientX/layoutScale-C,-100,100);guide=false}
});
function release(e){
 heroPress='';
 if(pointer&&e.pointerId===pointer.id){
 if(!pointer.moved&&e.type==='pointerup')target=clamp(e.clientX/layoutScale-C,-100,100);
 pointer=null
 }
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
window.addEventListener('keydown',e=>{
 if(['Space','Escape','KeyP','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){if(state==='playing')pause();else if(state==='pause'||state==='help')action('play')}
 if(e.code==='Space'){if(state==='playing')pause();else action('play')}
 keys.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',()=>{pause();save()});
window.addEventListener('resize',resize);
document.addEventListener('contextmenu',e=>e.preventDefault());
resize();requestAnimationFrame(frame)
