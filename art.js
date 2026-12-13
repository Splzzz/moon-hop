'use strict';
const screenEl=document.getElementById('screen'),ctx=screenEl.getContext('2d',{alpha:false});
let g=ctx,W,H,C,T,B,V,sky,night,scenery,stars,layoutScale;
const R=Math.round,F=Math.floor,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),sin=Math.sin,cos=Math.cos,ink='#151234',light='#fff9dc';
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function cache(w,h,draw){
 const a=document.createElement('canvas'),prev=g;
 a.width=w;a.height=h;g=a.getContext('2d');g.imageSmoothingEnabled=false;draw();g=prev;return a;
}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
function dot(x,y,c){box(x,y,1,1,c)}
function draw(a,x,y,w=a.width,h=a.height){g.drawImage(a,R(x),R(y),R(w),R(h))}
function ellipse(x,y,rx,ry,c){
 for(let i=-F(ry);i<=ry;i++){const dx=R(rx*Math.sqrt(1-i*i/(ry+.32)**2));box(x-dx,y+i,2*dx+1,1,c)}
}
function glow(x,y,r,c){
 let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,grad)
}
function cut(x,y,w,h,k,c){
 box(x+k,y,w-k*2,h,c);box(x,y+k,w,h-2*k,c);
 for(let i=1;i<k;i++){box(x+k-i,y+i,w-2*(k-i),1,c);box(x+k-i,y+h-1-i,w-2*(k-i),1,c)}
}
function sprite(lines,pal,x,y,s=1){
 for(let j=0;j<lines.length;j++)for(let i=0;i<lines[j].length;i++){
 const c=pal[lines[j][i]];if(c)box(x+i*s,y+j*s,s,s,c)}
}
const glyphs={
 'А':'0e11111f111111','Б':'1f10101e11111e','В':'1e11111e11111e','Г':'1f101010101010','Д':'0e0a0a0a0a1f11','Е':'1f10101e10101f','Ё':'0a001f101e101f','Ж':'1515150e151515','З':'1e01010e01011e','И':'11111315191111','Й':'0a041113151911','К':'11121418141211','Л':'0f090909091911','М':'111b1515111111','Н':'1111111f111111','О':'0e11111111110e','П':'1f111111111111','Р':'1e11111e101010','С':'0f10101010100f','Т':'1f040404040404','У':'1111110f01010e','Ф':'041f15151f0404','Х':'11110a040a1111','Ц':'12121212121f01','Ч':'1111110f010101','Ш':'1515151515151f','Щ':'15151515151f01','Ъ':'1810101e11111e','Ы':'1111111d15151d','Ь':'1010101e11111e','Э':'1e01010f01011e','Ю':'1215151d151512','Я':'0f11110f050911',
 '0':'0e11111319110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e','?':'0e110102040004','!':'04040404040004','+':'0004041f040400','/':'01010204081010','-':'0000001f000000',':':'00040000000400','·':'00000004000000','×':'00110a040a1100','↑':'040e1504040404'
};
const textWidth=(s,k=1)=>((s+'').length*6-1)*k;
function label(str,x,y,c=light,k=1,align='center',shadow=0){
 str=String(str);if(shadow)label(str,x,y+shadow,ink,k,align);
 x=R(x-(align==='center'?textWidth(str,k)/2:align==='right'?textWidth(str,k):0));
 for(const letter of str){let code=glyphs[letter];if(code)for(let j=0;j<7;j++){
 let bits=parseInt(code.slice(j*2,j*2+2),16);for(let i=0;i<5;i++)if(bits&(16>>i))box(x+i*k,y+j*k,k,k,c)
 }x+=6*k}
}
const logoFont={
 M:['1100011','1110111','1111111','1111111','1101011','1100011','1100011','1100011'],
 O:['0111110','1111111','1100011','1100011','1100011','1100011','1111111','0111110'],
 N:['1100011','1110011','1111011','1111011','1101111','1101111','1100111','1100011'],
 H:['1100011','1100011','1100011','1111111','1111111','1100011','1100011','1100011'],
 P:['1111110','1111111','1100011','1100011','1111111','1111110','1100000','1100000']
};
const logo=cache(186,40,()=>{
 const pixels=[];let x=4;
 for(const a of 'MOON HOP'){if(a===' '){x+=10;continue}
 logoFont[a].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')pixels.push([x+i*3,4+j*3,j,x>100])}));x+=24}
 for(let [x,y] of pixels)box(x-3,y-3,9,16,'#180f42');
 for(let [x,y,j,o] of pixels)box(x-1,y,5,9,o?'#9c354e':'#6547ae');
 for(let [x,y,j,o] of pixels)box(x,y,3,7,o?'#eb6634':'#9e7ce1');
 for(let [x,y,j,o] of pixels){
 box(x,y,3,3,(o?['#fff6a9','#ffe678','#ffdf55','#ffd94b','#ffca40','#ffbd3e','#ffad36','#ff9938']:['#ffffff','#fffef9','#fffef9','#fffdf8','#f4f4ff','#eceaff','#e2ddff','#d0c3ff'])[j]);
 if(j===0)box(x,y,3,1,'#ffffff')
 }
});
function sparkle(x,y,r,c){box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);if(r>=3)box(x-1,y-1,3,3,c);dot(x,y,'#ffffff')}
function star(x,y,s=1){
 const p={a:'#833d57',b:'#ff972e',c:'#ffd43e',d:'#fff799',e:'#fffde6'};
 sprite(['.....a.....','....ada....','....ada....','aaadddcdaaa','adedddcccba','.abccccbba.','..accccca..','..accbcca..','.adcbabcca.','.aba...aba.','.aa.....aa.'],p,x-5*s,y-5*s,s)
}
function createSky(){
 const rand=rng(1829);
 stars=Array.from({length:Math.ceil(W*H/390)},()=>[rand()*W,rand()*H,rand()*6.29,rand()]);
 function gradient(colors){
 let grad=g.createLinearGradient(0,0,0,H);
 colors.forEach(([p,c])=>grad.addColorStop(p,c));box(0,0,W,H,grad)
 }
 sky=cache(W,H,()=>{gradient([[0,'#100e37'],[.19,'#262067'],[.42,'#5141ac'],[.64,'#a265c9'],[.78,'#f689ac'],[.9,'#ffb16e'],[1,'#dd699f']]);
 glow(C,H*.49,Math.min(186,H*.53),'#9775ff96')});
 night=cache(W,H,()=>{gradient([[0,'#090d2c'],[.28,'#191850'],[.63,'#3b3392'],[1,'#8452b5']])});
 scenery=cache(W,H,()=>{
 // Cloud banks built from pixel ellipses with backlit edges
 function cloud(x,y,w,h,colors){
 const p=[];
 for(let i=0;i<18;i++){
 let t=rand()*2-1,r=(.12+rand()*.32)*h;
 p.push([R(x+t*w*.85),R(y-h*(1-t*t)*(.32+rand()*.34)),R(r*1.65),R(r)])}
 p.push([x,y-2,w,R(h*.32)]);
 colors.forEach((c,j)=>{for(let [a,b,rx,ry] of p)ellipse(a,b+j*R(h*.14),rx,ry,c)});
 for(let i=0;i<26;i++)box(x+(rand()*2-1)*w,y+rand()*.52*h,rand()*w*.36+2,1,colors[rand()<.35?0:1])
 }
 for(let i=0;i<14*W/216;i++){
 let y=H*(.4+rand()*.39),x=rand()*W;if(Math.abs(x-C)<68&&y<H*.62)continue;
 cloud(x,y,12+rand()*22,3+rand()*5,['#f9b9f06b','#b89ce97f'])
 }
 for(let sign of [-1,1]){
 cloud(C+sign*114,H*.49,49,18,['#efb1f5','#c491ed','#9876d9','#7758c2']);
 cloud(C+sign*94,H*.61,52,15,['#ffc9df','#f4a8d7','#d185cf','#bc74c9'])
 }
 for(let x=-15;x<W+45;x+=48)cloud(x,H*(.73+rand()*.035),43,14+rand()*18,['#ffe0bd','#ffb3bb','#f68eaf','#ea80ac']);
 function pine(x,y,h,col){box(x,y-h,1,h,col);for(let z=2;z<h;z++){let w=F(z*.235*(1-(z% (h/4))/h*2));box(x-w,y-h+z,w*2+1,1,col)}}
 function mountains(level,col,lit,roughness,trees){
 const heights=[];let n=0;let phase=rand()*5;
 for(let x=0;x<W;x++){
 n=n*.9+(rand()-.5)*roughness;
 let y=R(H*level+8*cos((x-C)/32)+10*sin(x/21+phase)+5*sin(x/8+phase)+n-Math.min(1,Math.abs(x-C)/106)**2*H*.105);
 heights.push(y);box(x,y,1,H-y,col);
 if(x>1&&heights[x-1]<y)box(x,y,1,2+rand()*6,lit);
 if(trees&&rand()<.25)pine(x,y+3,4+rand()*trees,col)
 }
 return heights}
 mountains(.86,'#a65aab','#e388ae',2,0);
 mountains(.9,'#6b4398','#9357a3',3,5);
 const hill=mountains(.956,'#392c75','#493680',2,11);
 // Lanterns and roofs
 for(let x=4;x<W-5;x+=R(7+rand()*21)){
 let y=hill[x]-R(rand()*6);if(y>H-8)continue;
 box(x-4,y,9,12,'#34225e');box(x-6,y-2,13,2,'#241951');
 for(let k=1;k<=4;k++)box(x-5+k,y-2-k,11-2*k,1,'#302259');
 for(let k=-2;k<=2;k+=2)box(x+k,y+1,1,2,rand()<.75?'#ffb25d':'#e47792')
 }
 mountains(1.02,'#211948','#211948',2,24);
 for(let x=0;x<W;x++){
 let h=F(5+35*Math.pow(Math.min(1,Math.abs(x-C)/110),3)+rand()*3);
 box(x,H-h,1,h,'#120f32');if(rand()<.15)pine(x,H-h+3,h*(.18+rand()*.8),'#120f32')
 }
 });
}
function background(t,climb=0){
 draw(sky,0,0);const a=clamp(climb/600,0,1);
 if(a){g.globalAlpha=a;draw(night,0,0);g.globalAlpha=1}
 for(let [x,y,f,m] of stars){
 let py=(y+.042*climb)%H;
 g.globalAlpha=(.62+.36*sin(t*2+f))*(1-(1-a)*.77*py/H);
 if(m>.94)sparkle(x,py,1+F(f/4),'#ffffef');else box(x,py,m>.89?2:1,1,m<.62?'#d7caff':'#fff4bf')
 }
 g.globalAlpha=1;
 for(let i=0;i<2;i++){
 let p=(t*0.25+.54*i)%1;if(p>.29)continue;
 let x=C+(i===0?94:-10)-380*p,y=T+V*(i===0?.04:.28)+170*p;
 for(let n=0;n<26;n++){g.globalAlpha=(1-n/26)*Math.min(1,p*22,(.29-p)*15);box(x+n,y-n*.45,2,1,'#bbdeff')}
 g.globalAlpha=1;sparkle(x,y,1,light)
 }
 if(climb<580){g.globalAlpha=clamp((580-climb)/200,0,1);draw(scenery,0,climb*.41);g.globalAlpha=1}
}
const lunar=cache(97,97,()=>{
 const rand=rng(731);
 ellipse(48,48,48,48,'#ffe898');ellipse(48,47,47,47,'#fffae0');
 ellipse(48,48,45,45,'#fff5b9');
 for(let i=0;i<80;i++){
 let x=rand()*84-42,y=rand()*84-42;if(x*x+y*y>38**2)continue;
 let r=rand()**3*5+1;
 ellipse(48+x,48+y,r,r*.75,rand()>.42?'#ffe9a4':'#fffad1')
 }
 for(const [x,y,r] of [[15,35,5],[21,26,3],[75,30,7],[66,21,3],[28,14,4],[12,47,2],[75,65,6],[24,67,9]]){
 ellipse(x,y+1,r,r*.8,'#fffde5');ellipse(x,y,r,r*.8,'#ffe399');ellipse(x,y+1,r-1,r*.6,'#ffeaa6')
 }
});
const fur={k:'#100e2b',d:'#1d1b40',b:'#333063',l:'#665ba0',h:'#a79ce4',p:'#ff8d97',r:'#bd537b',w:'#fffde8',y:'#ffdb65',a:'#ffb33a',s:'#ff6946',t:'#d6354c',u:'#9c2348'};
const head=[
'..kkk...............kkk..',
'..khbkk...........kkbhk..',
'..klbbbk.........kbbblk..',
'..klppbbkkkkkkkkkbbpplk..',
'..klprbblhhhhhhhlbbrplk..',
'..klprllllbbbbbblllrplk..',
'..kbrlbbbbbbybbbdbblr bk..'.replace(' ',''),
'..klbbdddddydddddddbblk..',
'.khbbddddddyydydddddbbhk.',
'.klbddddddddyydddddddb lk.'.replace(' ',''),
'klbbdddkkkdddddkkkdddbblk',
'klbdddkwwwkdddkwwwkdddbbk',
'kbdddkwwyyykdkyyywwkdddbk',
'kbdddkwwykykdkykywwkdddbk',
'kbdddkyyykykdkykyyykdddbk',
'kbdddkaaaaykdkyaaaakdddbk',
'kdddddkkkkkdpdkkkkkdddddk',
'.kddpppdddkdkdkdddpppddk.',
'.kbddddd dddkkkddddddddbk.'.replace(' ',''),
'..kbdddddddddddddddddbk..',
'...kkbdddddddddddddbkk...',
'.....kkkkkkkkkkkkkkk.....'];
const torso=[
'.....kkkkkkkkkkkkkkk.....',
'....kssyyyysssssssssk....',
'....kts sssssssssaastk....'.replace(' ',''),
'.....kuuttttttttttuk.....',
'.....kbbdddddddddbbk.....',
'....klbddbbbbbbdddbbk....',
'....kbbddblhhlbdddbbk....',
'....kbddkblhlbbdkddbk....',
'....kdddkdbbbdddkdddk....',
'....klbbkdddkdddkbblk....',
'....khllkdddkdddkllhk....',
'....kkkkkkkkkkkkkkkkk....'];
const catPixels=cache(40,36,()=>{});
const catG=catPixels.getContext('2d');
function cat(x,y,s,t,vy=0,face=1,hero=false){
 const prev=g;g=catG;g.clearRect(0,0,40,36);g.save();g.translate(25,35);
 const bob=hero?R(sin(t*3)*.65):0;

 // Curled tail
 for(let j=0;j<2;j++)for(let i=0;i<19;i++){
 let a=i/18*3.48-1.6,x=-11-6*cos(a),yy=-9-6*sin(a)-sin(t*3)*i/14;
 cut(R(x)-2+j,R(yy)-2+j,5-2*j,5-2*j,1,j===0?fur.k:i>15?fur.l:fur.b)
 }
 // Scarf
 for(let j=0;j<2;j++)for(let i=15;i>=0;i--){
 let yy=-10+bob+R(sin(i*.44-t*6)*1.45-i*.12),h=5-(i>13?i-13:0);
 box(-8-i,yy-1+j,2,h+2-2*j,j===0?fur.k:i>11&&i<14?fur.a:fur.s);
 if(j===1)dot(-8-i,yy+h-1,fur.t)
 }
 sprite(torso,fur,-12,-12);
 if(!hero&&Math.abs(vy)>65){
 cut(-10,-8,5,7,1,fur.k);box(-9,-7,3,4,fur.b);cut(6,-8,5,7,1,fur.k);box(7,-7,3,4,fur.b)
 }
 sprite(head,fur,-12,-32+bob);
 if((t%4.5>4.33&&hero)){
 for(let i of [-7,1]){box(i,-21+bob,7,5,fur.d);box(i+1,-18+bob,5,1,fur.y)}
 }
 g.restore();g=prev;g.save();g.translate(R(x),R(y));g.scale(face,1);
 draw(catPixels,-25*s,-35*s,40*s,36*s);g.restore()
}
const islands=new Map();
function island(w,h,kind=0){
 let id=w+'-'+h+'-'+kind;if(islands.has(id))return islands.get(id);
 const rand=rng(157+w*13+h),big=h>22;
 const palette=[['#c9ffb7','#69ec9d','#29c795','#147b83','#195269'],['#dcffff','#77eaff','#529cf8','#4b54a4','#43367f'],['#fff1c1','#ffb278','#ff765f','#b6445a','#702e58']][kind];
 const a=cache(w+4,h+5,()=>{
 const [lime,grass,mid,dark,deep]=palette;
 let depths=Array.from({length:Math.ceil(w/4)},(_,i)=>R((1-Math.abs(i*4-w/2)/w)*h*(.57+rand()*.45)));
 for(let j=0;j<2;j++)for(let i=0;i<w;i++){
 let d=depths[F(i/4)],edge=Math.min(i,w-1-i),height=Math.min(d,6+edge*.99);
 box(i+1+j,3,3-2*j,height-j*2,j?'#38245f':ink);
 if(j){
 box(i+2,3,1,height*.64,rand()<.3?'#5c3778':'#51316f');
 if(i%4<2)box(i+2,5,1,height*.4,'#774584')
 }
 }
 for(let i=0;i<w*.37;i++){
 let x=R(rand()*(w-8)+4),d=depths[F(x/4)],y=R(5+rand()*(d-7));
 if(y>4+Math.min(x,w-x))continue;
 box(x+1,y,rand()*3+1,2,rand()>.34?'#39245a':'#995b8e')
 }
 cut(0,0,w+4,big?11:7,3,ink);
 cut(1,1,w+2,big?9:5,2,dark);
 for(let i=0;i<w;i+=3){
 let d=F(rand()*(big?7:3)),x=i+2;
 box(x,3,3,3+d,deep);box(x,3,3,2+d,dark);box(x,3,3,1+F(d*.65),mid);
 if(big&&rand()<.28){
 let l=R(3+rand()*12);
 box(x+1,4,1,l,deep);for(let n=5;n<l+4;n+=3)box(x+rand()*2,n,2,2,n>l?dark:mid)
 }
 }
 cut(2,1,w,big?6:3,1,grass);box(4,1,w-4,1,lime);
 for(let i=0;i<w*.35;i++)box(3+rand()*(w-6),2+rand()*(big?3:1),rand()*3+1,1,rand()<.55?mid:lime);
 if(kind===1){for(let x of [7,w-4]){box(x,2,1,3,light);dot(x+(x<8?1:-1),3,light)}}
 if(kind===2){box(F(w*.56),1,2,2,'#733567');box(F(w*.56)-2,3,3,2,ink);box(F(w*.56),5,1,4,ink)}
 });
 islands.set(id,a);return a
}
function platform(x,y,w,h,kind=0){draw(island(w,h,kind),x-w/2-2,y-1)}
function garden(x,y,s){
 g.save();g.translate(R(x),R(y));g.scale(s,s);
 let rand=rng(182);
 for(let i=-43;i<=43;i++){
 if(Math.abs(i)<12)continue;
 let z=R(rand()*5)+1;box(i,-z,1,z,'#1c8780');box(i,-z,1,R(z*.72),'#6dec98');
 if(rand()<.18){box(i,-z-2,1,3,'#fff8c4');box(i-1,-z-1,3,1,rand()<.5?'#ff8b89':'#ffce67')}
 }
 platform(0,0,96,34);g.restore()
}
function badge(x,y,w,h){
 cut(x,y+1,w,h,4,'#130e35');cut(x,y,w,h-1,4,'#8676c7');cut(x+1,y+1,w-2,h-3,3,'#282052');box(x+4,y+1,w-8,1,'#494080')
}
function trophy(x,y){
 sprite(['...aaaaaaa...','abbcccccccbba','acbddcccdbbca','acbdddccdbbca','.abddddcdbba.','..abddddcba..','....bbbbb....','.....aba.....','.....aca.....','....abcca....','...abbbbb a...'.replace(' ','')],{a:'#ed8936',b:'#ffba36',c:'#ffdc4c',d:'#fff9b4'},x-6,y-5)
}
function speaker(x,y,mute){
 sprite(['.....ww.....','....www.....','...wwww..w..','wwwwwww...w.','wwwwwww.w.w.','wwwwwww.w.w.','wwwwwww.w.w.','wwwwwww...w.','...wwww..w..','....www.....','.....ww.....'].map(a=>mute?a.slice(0,7):a),{w:light},x-5,y-5);
 if(mute)for(let i=0;i<=4;i++){dot(x+3+i,y+i-2,'#ff907a');dot(x+3+i,y+2-i,'#ff907a')}
}
const worlds=[
 ['#e1abfc','#aa74eb','#9661de','#7655be','#503e9b'],
 ['#95f2f7','#5cbded','#549bdf','#4076c7','#4249a6'],
 ['#ffc9a9','#fd968c','#d56a9d','#bb569a','#834497']
].map((pal,j)=>cache(142,104,()=>{
 const rand=rng(731+j),r=32+j*4;
 glow(70,50,r+19,pal[1]+'85');
 function ring(sign){
 for(let i=0;i<180;i++){
 let x=cos(i*Math.PI/180)*66,y=sign*sin(i*Math.PI/180)*10-x*.29;
 box(70+x,50+y,2,4,pal[2]);box(70+x,50+y,2,2,pal[0])
 }}
 if(j!==1)ring(-1);
 for(let y=-r;y<=r;y++){
 let dx=F(Math.sqrt(r*r-y*y)),s=sin(y*.45)*.55+sin(y*.7)*.53;
 let color=clamp(R(2+s+1.5*y/r+rand()*.45),0,4);
 box(70-dx,50+y,2*dx+1,1,pal[color]);box(70-dx,50+y,Math.min(dx+1,2),1,pal[0]);
 box(71+R(dx*.6),50+y,dx-R(dx*.6),1,'#392c8657')
 }
 if(j!==1)ring(1)
}));
function space(climb){
 if(climb<250)return;
 let index=F((climb-250)/1900);
 let y=(climb-250-index*1900)*((H+132)/1900)-66;
 g.globalAlpha=.48;
 draw(worlds[index%3],C+(index%2?-1:1)*Math.min(135,W*.34)-71,y-52);
 g.globalAlpha=1
}
